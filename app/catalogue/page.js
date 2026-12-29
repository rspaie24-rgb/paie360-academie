import {identity} from '../auth'
import {Catalogue} from '../school'
export default async function Courses(){
 const me=await identity()
 return <Catalogue preview={!!me&&me.role!=='eleve'}/>
}
