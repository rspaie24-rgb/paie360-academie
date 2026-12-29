import {requireMember} from '../auth'
import {Team} from '../account'
import {redirect} from 'next/navigation'
export default async function Page(){
 const me=await requireMember()
 if(me.role==='eleve')redirect('/espace')
 return <Team admin={me.role==='admin'}/>
}
