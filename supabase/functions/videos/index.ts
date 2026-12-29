import {createClient} from 'npm:@supabase/supabase-js@2'

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(status:number)=>reply({},status)
const uuid=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s)
Deno.serve(async req=>{
 try{
  if(req.method!=='POST')return fail(405)
  const {token,op,id,slot,activity,title,mime,published}=await req.json()
  if(!token)return fail(401)
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
  const {data:{user}}=await db.auth.getUser(token)
  if(!user)return fail(401)
  const {data:me}=await db.from('members').select('role').eq('id',user.id).eq('active',true).single()
  if(!me)return fail(403)
  const admin=me.role==='admin', teacher=me.role==='formateur'
  let query=db.from('cohorts').select('id,name')
  if(!admin)query=teacher?query.eq('teacher',user.id):query.contains('students',[user.id])
  const {data:groups,error}=await query
  if(error)return fail(500)
  const names=new Map(groups.map(g=>[g.id,g.name]))
  const manage=(v:any)=>admin||(teacher&&!!v.cohort&&names.has(v.cohort)&&v.owner_id===user.id)
  const visible=(v:any)=>v.ready&&(manage(v)||(v.published&&(!v.cohort||names.has(v.cohort))))
  const bucket=db.storage.from('academy-videos')
  const videos=()=>db.from('academy_videos')
  if(op==='list'){
    let q=videos().select('id,title,activity,slot,cohort,created_at,published,owner_id,ready').eq('ready',true).order('created_at',{ascending:false})
    if(activity)q=q.eq('activity',activity)
    if(slot)q=q.eq('slot',slot)
    if(!admin){
      const ids=groups.map(g=>g.id)
      q=ids.length?q.or('cohort.is.null,cohort.in.('+ids.join(',')+')'):q.is('cohort',null)
      if(!teacher)q=q.eq('published',true)
    }
    const {data,error}=await q
    if(error)return fail(500)
    return reply(data.filter(visible).map(v=>({id:v.id,title:v.title,activity:v.activity,slot:v.slot,created:v.created_at,published:v.published,group:names.get(v.cohort),manage:manage(v)})))
  }
  if(op==='prepare'){
    if(!admin&&!(teacher&&uuid(slot)))return fail(403)
    if(!['video/mp4','video/webm'].includes(mime)||typeof title!=='string'||!title.trim()||title.length>120||typeof activity!=='string'||!/^[a-zA-Z0-9-]{1,60}$/.test(activity))return fail(400)
    let cohort=null
    if(slot){
      if(!uuid(slot))return fail(400)
      const {data:s}=await db.from('lessons_calendar').select('cohort,activity').eq('id',slot).eq('cancelled',false).single()
      if(!s||!names.has(s.cohort)||s.activity!==activity)return fail(403)
      cohort=s.cohort
    }
    const path=user.id+'/'+crypto.randomUUID()+'.'+mime.split('/')[1]
    const {data:upload,error}=await bucket.createSignedUploadUrl(path,{upsert:false})
    if(error)return fail(502)
    const {data:v,error:err}=await videos().insert({owner_id:user.id,activity,slot:slot||null,cohort,title:title.trim(),path}).select('id').single()
    if(err)return fail(500)
    return reply({id:v.id,url:upload.signedUrl})
  }
  if(!uuid(id))return fail(400)
  const {data:v}=await videos().select().eq('id',id).single()
  if(!v)return fail(404)
  if(op==='play'&&visible(v)){
    const {data,error}=await bucket.createSignedUrl(v.path,1800)
    return error?fail(502):reply({url:data.signedUrl})
  }
  if(!manage(v)||op!=='publish'||typeof published!=='boolean')return fail(403)
  if(!v.ready){
    const {data:info,error}=await bucket.info(v.path)
    if(error||!info||!Number(info.size??info.metadata?.size))return fail(409)
  }
  const {error:err}=await videos().update({ready:true,published}).eq('id',id)
  return err?fail(500):reply({ok:true})
 }catch{return fail(500)}
})
