import {redirect} from 'next/navigation'
import {identity} from '../auth'
import Overview from './overview'
import Application from './form'
export default async function Page(){
 const me=await identity()
 if(me)redirect(me.role==='eleve'?'/espace':'/equipe')
 
 return <div className="container enrol"><Overview/><Application/></div>
}
