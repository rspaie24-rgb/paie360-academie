import {requireMember} from '../auth'
import Documents from './workspace'
export default async function Page({searchParams}){
 const me=await requireMember()
 const {seance}=await searchParams
 return <Documents role={me.role} initial={typeof seance==='string'?seance:''}/>
}
