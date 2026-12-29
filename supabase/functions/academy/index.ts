import {createClient} from 'npm:@supabase/supabase-js@2'
const url=Deno.env.get('SUPABASE_URL')!
const client=()=>createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
const hash=async(code:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code)))).map(x=>x.toString(16).padStart(2,'0')).join('')
Deno.serve(async req=>{
 try{
 if(req.method!=='POST')return json({},405)
 const db=client()
 const {action,email:input,code,password,token,role,id,active,activity,record}=await req.json()
 const email=String(input||'').trim().toLowerCase()
 if(action==='activate'){
   if(!code||typeof password!=='string'||password.length<12||password.length>72)return json({},400)
   const digest=await hash(String(code).trim())
   const {data:invite}=await db.from('access_codes').select('role').eq('email',email).eq('digest',digest).gt('expires',new Date().toISOString()).maybeSingle()
   if(!invite)return json({},403)
   const {data:{user},error}=await db.auth.admin.createUser({email,password,email_confirm:true})
   if(error||!user)return json({},409)
   const {data:claimed}=await db.from('access_codes').delete().eq('email',email).eq('digest',digest).select('role').single()
   if(!claimed||(await db.from('members').insert({id:user.id,email,role:claimed.role})).error){
     await db.auth.admin.deleteUser(user.id)
     return json({},409)
   }
   return json({ok:true})
 }
 if(!token)return json({},401)
 const {data:{user}}=await db.auth.getUser(token)
 if(!user)return json({},401)
 const {data:me}=await db.from('members').select().eq('id',user.id).eq('active',true).single()
 if(!me)return json({},403)
 if(action==='me')return json(me)
 if(action==='read'){
   const {data,error}=await db.from('progress').select('activity,record').eq('member',me.id).order('updated',{ascending:false})
   if(error)return json({},500)
   return json({last:data[0]?.activity,...Object.fromEntries(data.map(row=>[row.activity,row.record]))})
 }
 if(action==='save'&&typeof activity==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(activity)&&!['last','constructor','prototype'].includes(activity)){
   const {error}=await db.from('progress').upsert({member:me.id,activity,record,updated:new Date().toISOString()})
   return json({ok:!error},error?400:200)
 }
 if(!['admin','formateur'].includes(me.role))return json({},403)
 if(action==='roster'){
   let q=db.from('members').select('id,email,role,active,progress(activity,record)').order('email')
   if(me.role==='formateur')q=q.eq('role','eleve').eq('active',true)
   const {data,error}=await q
   if(error)return json({},500)
   return json(data.map(({progress,...person})=>({...person,progress:progress.map(({activity,record})=>({activity,done:record.done===true,score:typeof record.score==='number'?record.score:null}))})))
 }
 if(me.role!=='admin')return json({},403)
 if(action==='invite'&&['eleve','formateur'].includes(role)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
   if((await db.from('members').select('id').eq('email',email).maybeSingle()).data)return json({},409)
   const key=crypto.randomUUID()
   const {error}=await db.from('access_codes').upsert({email,role,digest:await hash(key),expires:new Date(Date.now()+604800000).toISOString()})
   return error?json({},400):json({code:key})
 }
 if(action==='toggle'&&typeof active==='boolean'){
   const {error}=await db.from('members').update({active}).eq('id',id).neq('role','admin').select('id').single()
   return json({ok:!error},error?400:200)
 }
 return json({},403)
 }catch{return json({},500)}
})
