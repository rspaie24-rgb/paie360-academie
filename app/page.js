import {redirect} from 'next/navigation'
import {Dashboard} from './school'
import {identity} from './auth'
export default async function Home(){
 const me=await identity()
 if(me&&me.role!=='eleve')redirect('/equipe')
 return <Dashboard home guest={!me}/>
}
