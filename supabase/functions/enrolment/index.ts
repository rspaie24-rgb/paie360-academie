import {createClient} from 'npm:@supabase/supabase-js@2'

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(code:number)=>reply({},code)
const value=(v:unknown)=>typeof v==='string'?v.trim():''
Deno.serve(async req=>{
 try{
  if(req.method!=='POST')return fail(405)
  if(Number(req.headers.get('content-length'))>12000)return fail(413)
  const {token,op,id,status,...fields}=await req.json()
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
  const records=()=>db.from('academy_requests')
  if(op==='submit'){
    if(fields.website)return reply({ok:true})
    if(fields.contact!==true)return fail(400)
    const email=value(fields.email).toLowerCase()
    const fullname=value(fields.fullname),applicant=value(fields.applicant),level=value(fields.level)
    const organisation=applicant==='company'?value(fields.organisation):''
    const message=value(fields.message),preference=value(fields.preference)
    if(!['quote','once','monthly'].includes(preference))return fail(400)
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||fullname.length<2||fullname.length>100||message.length>800||organisation.length>100||
        (applicant==='company'&&!organisation)||!['individual','company'].includes(applicant)||!['beginner','medium','advanced','unknown'].includes(level))return fail(400)
    const {error}=await records().insert({email,fullname,applicant,level,organisation,message,preference})
    if(error&&error.code!=='23505')return fail(500)
    return reply({ok:true})
  }
  if(!token)return fail(401)
  const {data:{user}}=await db.auth.getUser(token)
  if(!user)return fail(401)
  const {data:me}=await db.from('members').select('role').eq('id',user.id).eq('active',true).maybeSingle()
  if(me?.role!=='admin')return fail(403)
  if(op==='list'){
    const {data,error}=await records().select().order('created_at',{ascending:false})
    return error?fail(500):reply(data)
  }
  if(op==='status'&&['new','contact','quote','accepted','closed'].includes(status)){
    const {error}=await records().update({status,updated_at:new Date().toISOString()}).eq('id',id).select('id').single()
    return error?fail(409):reply({ok:true})
  }
  return fail(400)
 }catch{return fail(400)}
})
