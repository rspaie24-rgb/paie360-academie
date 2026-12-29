import {Dashboard} from '../school'
import {requireMember} from '../auth'
import {Import} from '../account'
export default async function Page(){
 const me=await requireMember()
 return <><Import email={me.email}/><Dashboard/></>
}
