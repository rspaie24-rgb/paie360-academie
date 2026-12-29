import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {requireMember} from '../../auth'
export async function GET(req,{params}){
 await requireMember()
 const {file}=await params
 if(!['ateliers.pdf','bulletins.pdf','manuel.pdf','cotisations.pdf'].includes(file))return new Response(null,{status:404})
 const content=await readFile(path.join(process.cwd(),'supports',file))
 return new Response(content,{headers:{'Content-Type':'application/pdf','Cache-Control':'private, no-store'}})
}
