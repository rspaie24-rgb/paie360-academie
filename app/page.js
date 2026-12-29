import {Dashboard} from './school'
import {identity} from './auth'
export default async function Home(){
 const me=await identity()
 return <Dashboard home guest={!me}/>
}
