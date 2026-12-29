import {requireMember} from '../auth'
import {Library} from './library'
export default async function Page(){
 const me=await requireMember()
 return <div className="container"><Library admin={me.role==='admin'}/></div>
}
