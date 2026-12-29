import {redirect} from 'next/navigation'
import {identity} from '../auth'
import {Login} from '../account'
export default async function Page(){
 const me=await identity()
 if(me)redirect(me.role==='eleve'?'/espace':'/equipe')
 return <Login/>}
