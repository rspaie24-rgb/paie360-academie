import {NextResponse} from 'next/server'
import {post,session} from './app/backend'
export async function middleware(req){
 const refresh_token=req.cookies.get('academy_refresh')?.value
 if(!refresh_token||req.cookies.has('academy_access'))return NextResponse.next()
 const res=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token})
 if(!res.ok)return NextResponse.next()
 const s=await res.json()
 req.cookies.set('academy_access',s.access_token)
 const response=NextResponse.next({request:{headers:req.headers}})
 session(response.cookies,s)
 return response
}
export const config={matcher:['/lecon/:path*','/paie/:path*','/classe/:path*','/stripe-test','/api/stripe-test','/demandes','/documents','/videos','/planning','/espace','/equipe','/catalogue','/api/compte','/']}
