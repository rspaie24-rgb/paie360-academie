import {cookies} from 'next/headers'
import {cache} from 'react'
import {redirect} from 'next/navigation'
import {call} from './backend'
export const identity=cache(async()=>{
 const token=(await cookies()).get('academy_access')?.value
 if(!token)return null
 const r=await call('me',token)
 return r.ok?await r.json():null
})
export async function requireMember(){
 const user=await identity()
 if(!user)redirect('/connexion')
 return user
}
