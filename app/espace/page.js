import {redirect} from 'next/navigation'
import {Dashboard} from '../school'
import {requireMember} from '../auth'
import {Import} from '../account'
export default async function Page(){
 const me=await requireMember()
 if(me&&me.role!=='eleve')redirect('/equipe')
 return <><Import email={me.email}/><div className="container identity"><a href="/planning">Consulter mes séances →</a></div><Dashboard/></>
}
