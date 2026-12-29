import {cookies} from 'next/headers'
import {call,post,session,headers} from '../../backend'
import list from '../../../data/index.json'
export async function POST(req){
 const out=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
 const origin=req.headers.get('origin')
 if(!origin||new URL(origin).host!==req.headers.get('host')||req.headers.get('content-type')!=='application/json')return out({},403)
 try{
 const body=await req.json()
 const {action,email,password,code}=body
 const jar=await cookies()
 const token=jar.get('academy_access')?.value
 if(action==='logout'){
   jar.delete('academy_access')
   jar.delete('academy_refresh')
   if(token)await post('/auth/v1/logout?scope=local',{},token).catch(()=>{})
   return out({ok:true})
 }
 if(action==='login'||action==='activate'){
   if(action==='activate'){
     const res=await call(action,null,{email,password,code})
     if(!res.ok)return out({},res.status)
   }
   const r=await post('/auth/v1/token?grant_type=password',{email,password})
   if(!r.ok)return out({},401)
   const s=await r.json()
   const me=await call('me',s.access_token)
   if(!me.ok)return out({},403)
   session(jar,s)
   return out(await me.json())
 }
 if(action==='enrolment'&&(body.op==='submit'||token)){
   const r=await post('/functions/v1/enrolment',{...body,token})
   return out(await r.json(),r.status)
 }
 if(action==='documents'&&token){
   const r=await post('/functions/v1/documents',{...body,token})
   return out(await r.json(),r.status)
 }
 if(action==='videos'&&token){
   if(body.op==='prepare'&&!list.some(p=>p.id===body.activity&&p.id!=='veille'))return out({},400)
   const r=await post('/functions/v1/videos',{...body,token})
   const data=await r.json()
   if(r.ok&&body.op==='prepare')data.apikey=headers.apikey
   return out(data,r.status)
 }
 if(action==='classroom'&&token){
   const r=await post('/functions/v1/classroom',{...body,token})
   return out(await r.json(),r.status)
 }
 if(!token||!['invite','toggle','roster','read','save','calendar','cohort','slot','cancel'].includes(action))return out({},401)
 if(['save','slot'].includes(action)&&!list.some(p=>p.id===body.activity))return out({},400)
 const r=await call(action,token,body)
 return out(await r.json(),r.status)
 }catch{return out({},503)}
}
