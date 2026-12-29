import {cookies} from 'next/headers'
import {identity} from '../../auth'
import {post} from '../../backend'
export async function POST(req){
 const fail=status=>Response.json({},{status})
 if(process.env.STRIPE_SANDBOX_ENABLED!=='true'||!process.env.STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_'))return fail(404)
 if(req.headers.get('content-type')!=='application/json'||req.headers.get('origin')!==req.nextUrl.origin)return fail(403)
 if((await identity())?.role!=='admin')return fail(403)
 const token=(await cookies()).get('academy_access')?.value
 const {op,id,service,kind}=await req.json()
 const res=await post('/functions/v1/stripe-test',{op,id,service,kind,token})
 return Response.json(await res.json(),{status:res.status,headers:{'Cache-Control':'private, no-store'}})
}
