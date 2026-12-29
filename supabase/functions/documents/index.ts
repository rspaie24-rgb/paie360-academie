import {createClient} from 'npm:@supabase/supabase-js@2'
import {timetable,overlap,sum,counted} from './time.mjs'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(status:number)=>reply({},status)
const clean=(v:unknown,n=1200)=>typeof v==='string'&&v.trim().length<=n?v.trim():''
async function read(q:any){
 const {data,error}=await q
 if(error)throw new Error('query')
 return data
}
Deno.serve(async req=>{
 try{
  if(req.method!=='POST')return fail(405)
  const input=await req.json()
  const {token,op,id,student}=input
  if(!token)return fail(401)
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data:{user}}=await db.auth.getUser(token)
  if(!user)return fail(401)
  const uid=user.id
  const me=await read(db.from('members').select('role').eq('id',uid).eq('active',true).maybeSingle())
  if(!me)return fail(403)
  const admin=me.role==='admin', learner=me.role==='eleve'
  const directory=()=>db.from('academy_directory')
  const certificates=()=>db.from('academy_attestations')
  const reviews=()=>db.from('academy_reviews')
  const actions=()=>db.from('academy_followup')
  if(op==='profile'){
    const fullname=clean(input.fullname,100)
    if(fullname.length<2)return fail(400)
    await read(directory().upsert({member:uid,fullname}))
    return reply({ok:true})
  }
  if(op==='index'){
    const name=await read(directory().select('fullname').eq('member',uid).maybeSingle())
    let q=db.from('cohorts').select('id,name,lessons_calendar(id,day,activity,first_min,cancelled)')
    if(!admin)q=learner?q.contains('students',[uid]):q.eq('teacher',uid)
    const groups=await read(q)
    const archive=learner?await read(certificates().select('id,issued_at,document').eq('student',uid).order('issued_at',{ascending:false})):[]
    return reply({fullname:name?.fullname||'',archive,slots:groups.flatMap((g:any)=>g.lessons_calendar.filter((s:any)=>!s.cancelled).map((s:any)=>({...s,group:g.name})))})
  }
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))return fail(400)
  const slot=await read(db.from('lessons_calendar').select('*,cohorts(*)').eq('id',id).eq('cancelled',false).maybeSingle())
  const group=slot?.cohorts
  if(!group||(!admin&&!(learner?group.students.includes(uid):group.teacher===uid)))return fail(403)
  const now=Date.now(),plan=timetable(slot,now)
  const reg=await read(db.from('class_register').select('state').eq('slot',id).maybeSingle())
  const state=reg?.state||{phase:'waiting',windows:[],people:{},roster:[]}
  const ended=state.phase==='ended'||now>=plan.end
  const live=counted(state,plan,now)
  const roster:string[]=Array.from(new Set<string>(state.phase==='waiting'?group.students:state.roster))
  const ids=learner?[uid]:roster
  const members=await read(db.from('members').select('id,email').in('id',[group.teacher,...ids]))
  const names=await read(directory().select().in('member',[group.teacher,...ids]))
  const nameOf=(key:string)=>names.find((p:any)=>p.member===key)?.fullname||''
  const emailOf=(key:string)=>members.find((p:any)=>p.id===key)?.email||''
  const info={slot:id,group:group.name,activity:slot.activity,day:slot.day,start:plan.start,end:plan.end,planned:plan.planned,actual:sum(live),breaks:slot.breaks,teacher:nameOf(group.teacher)||emailOf(group.teacher),ended}
  const participants=ids.map(key=>{
    const times=state.people[key]?.times||[]
    const intervals=overlap(times,live)
    return {id:key,name:nameOf(key),email:emailOf(key),times,intervals,ms:sum(intervals)}
  })
  if(op==='issue'){
    if(!admin)return fail(403)
    const person=participants.find(p=>p.id===student)
    const issuer=clean(input.issuer,100),name=clean(input.name,100)
    if(!ended||!person||person.ms<=0||input.confirmed!==true||issuer.length<2||name.length<2||input.ms!==person.ms)return fail(400)
    const document={...info,name,issuer,ms:person.ms,intervals:person.intervals}
    const {error}=await certificates().insert({slot:id,student,issued_by:uid,document})
    if(error)return fail(error.code==='23505'?409:500)
    return reply({ok:true})
  }
  if(op==='review'){
    if(!learner||!ended||!participants[0]?.ms)return fail(403)
    const {content,teaching,tools}=input
    if(![content,teaching,tools].every(v=>Number.isInteger(v)&&v>=1&&v<=5))return fail(400)
    await read(reviews().upsert({slot:id,student:uid,content,teaching,tools,comment:clean(input.comment),updated_at:new Date().toISOString()}))
    return reply({ok:true})
  }
  if(op==='followup'){
    if(learner||!ended)return fail(403)
    const action=clean(input.actionText)
    if(!action||!['planned','ongoing','done'].includes(input.status))return fail(400)
    await read(actions().upsert({slot:id,author:uid,action,status:input.status,updated_at:new Date().toISOString()}))
    return reply({ok:true})
  }
  if(op!=='detail')return fail(400)
  const survey=reviews().select('content,teaching,tools,comment').eq('slot',id)
  const cert=certificates().select('id,student,issued_at,document').eq('slot',id)
  const [results,issued,followup]=await Promise.all([
    read(learner?survey.eq('student',uid):survey),
    read(learner?cert.eq('student',uid):cert),
    learner?null:read(actions().select('action,status').eq('slot',id).maybeSingle())
  ])
  return reply({info,participants,results,issued,followup})
 }catch{return fail(500)}
})
