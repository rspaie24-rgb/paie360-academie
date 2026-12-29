import {requireMember} from '../../auth'
import Classroom from './room'
export default async function Page({params}){
 await requireMember()
 const {id}=await params
 return <Classroom id={id}/>
}
