import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {requireMember} from '../../auth'
export async function GET(req,{params}){
 await requireMember()
 const {file}=await params
 if(!['ateliers.pdf','bulletins.pdf','manuel.pdf','cotisations.pdf','brut-net.mp4','brut-net.vtt'].includes(file))return new Response(null,{status:404})
 const content=await readFile(path.join(process.cwd(),'supports',file))
 const mp4=file.endsWith('.mp4')
 const headers={'Content-Type':mp4?'video/mp4':file.endsWith('.vtt')?'text/vtt; charset=utf-8':'application/pdf','Cache-Control':'private, no-store'}
 if(mp4){
   headers['Accept-Ranges']='bytes'
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
   if(range){
     const first=Number(range[1]),last=Math.min(content.length-1,Number(range[2]||content.length-1))
     if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+content.length}})
     headers['Content-Range']='bytes '+first+'-'+last+'/'+content.length
     headers['Content-Length']=String(last-first+1)
     return new Response(content.subarray(first,last+1),{status:206,headers})
   }
 }
 return new Response(content,{headers})
}
