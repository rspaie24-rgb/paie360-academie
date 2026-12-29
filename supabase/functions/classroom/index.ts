import {createClient} from 'npm:@supabase/supabase-js@2'
import {timetable,online,tick,counted,sum,overlap} from './time.mjs'
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
const fail=(status:number)=>reply({},status)
const uuid=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s)
Deno.serve(async req=>{
 try{
 if(req.method!=='POST')return fail(405)
 const {id,op,token,tab,target,description}=await req.json()
 if(!token||!uuid(id)||!uuid(tab))return fail(401)
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
 const {data:{user}}=await db.auth.getUser(token)
 if(!user)return fail(401)
 const uid=user.id
 const [{data:me},{data:slot}]=await Promise.all([
   db.from('members').select('role').eq('id',uid).eq('active',true).single(),
   db.from('lessons_calendar').select('*,cohorts(*)').eq('id',id).eq('cancelled',false).single()
 ])
 if(!me||!slot)return fail(403)
 const group=slot.cohorts
 const host=me.role==='admin'||(me.role==='formateur'&&group.teacher===uid)
 if(!host&&!(me.role==='eleve'&&group.students.includes(uid)))return fail(403)
 if(!['view','join','pulse','leave','signal','start','pause','resume','finish'].includes(op))return fail(400)
 const control=['start','pause','resume','finish'].includes(op)
 if(control&&!host)return fail(403)
 for(let tries=0;tries<6;tries++){
   const {data:row,error}=await db.from('class_register').select().eq('slot',id).maybeSingle()
   if(error)return fail(500)
   const now=Date.now(),plan=timetable(slot,now)
   const state=row?.state??{phase:'waiting',windows:[],people:{},roster:[]}
   const closed=now>=plan.end||state.phase==='ended'
   const canJoin=!closed&&now>=plan.start-900000
   const allowed=(key:string)=>group.students.includes(key)||key===group.teacher||state.people[key]?.admin
   const current=state.people[uid]
   if(op==='signal'){
     if(!canJoin||!uuid(target)||target===uid||!allowed(target)||!online(current,now)||current.tab!==tab||!online(state.people[target],now))return fail(409)
     if(!['offer','answer'].includes(description?.type)||typeof description.sdp!=='string'||description.sdp.length>30000)return fail(400)
     const {error}=await db.from('class_handshake').upsert({slot:id,sender:uid,recipient:target,source_tab:tab,target_tab:state.people[target].tab,description:JSON.stringify({type:description.type,sdp:description.sdp})})
     return error?fail(400):reply({ok:true})
   }
   if(op!=='view'&&!closed){
     if(!canJoin)return fail(409)
     if(op!=='join'&&current?.tab!==tab)return fail(412)
     const person=state.people[uid]??={times:[],host,admin:me.role==='admin'}
     tick(person,op,tab,now)
     if(control){
       if(op==='start'&&state.phase==='waiting'){
         state.roster=group.students
         state.phase='live';state.windows.push([now,null])
       }else if(op==='resume'&&state.phase==='paused'){
         state.phase='live';state.windows.push([now,null])
       }else if(op==='pause'&&state.phase==='live'){
         state.windows.at(-1)[1]=now;state.phase='paused'
       }else if(op==='finish'&&['live','paused'].includes(state.phase)){
         if(state.phase==='live')state.windows.at(-1)[1]=now
         state.phase='ended'
       }else return fail(409)
     }
     if(!host&&state.phase!=='waiting'&&!state.roster.includes(uid))state.roster.push(uid)
     const table=db.from('class_register')
     const res=row?await table.update({revision:row.revision+1,state}).eq('slot',id).eq('revision',row.revision).select('revision'):await table.insert({slot:id,state}).select('revision')
     if(res.error?.code==='23505'||(!res.error&&!res.data?.length))continue
     if(res.error)return fail(500)
   }
   const ended=closed||state.phase==='ended'
   const joined=!ended&&online(state.people[uid],now)&&state.people[uid].tab===tab
   const live=counted(state,plan,now)
   const ids:string[]=host?[...new Set<string>(state.phase==='waiting'?group.students:state.roster)]:[uid]
   const names=new Map()
   if(host&&ids.length){
     const {data,error}=await db.from('members').select('id,email').in('id',ids)
     if(error)return fail(500)
     for(const m of data)names.set(m.id,m.email)
   }
   const report=ids.map(key=>{
     const p=state.people[key]
     const times=p?.times??[]
     return {name:names.get(key)||'Moi',online:!ended&&online(p,now),times,ms:sum(overlap(times,live))}
   })
   const peers=joined?Object.keys(state.people).filter(k=>allowed(k)&&online(state.people[k],now)).map(k=>({id:k,tab:state.people[k].tab,host:state.people[k].host,label:state.people[k].host?'Formateur':'Élève '+(group.students.indexOf(k)+1)})):[]
   const signals=[]
   if(joined&&peers.length>1){
     const {data}=await db.from('class_handshake').select('sender,source_tab,description').eq('slot',id).eq('recipient',uid).eq('target_tab',tab)
     for(const s of data||[])if(peers.some(p=>p.id===s.sender&&p.tab===s.source_tab))signals.push({sender:s.sender,description:JSON.parse(s.description)})
   }
   return reply({uid,host,joined,peers,signals,report,now,start:plan.start,end:plan.end,planned:plan.planned,actual:sum(live),canJoin:!ended&&canJoin,phase:ended?'ended':state.phase,scheduled:plan.scheduled,activity:slot.activity,name:group.name,breaks:slot.breaks})
 }
 return fail(409)
 }catch{return fail(500)}
})
