import {requireMember} from '../auth'
import {redirect} from 'next/navigation'
import Inbox from './inbox'
export default async function Page(){
 const me=await requireMember()
 if(me.role!=='admin')redirect('/espace')
 return <Inbox/>
}
