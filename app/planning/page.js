import {requireMember} from '../auth'
import Calendar from './calendar'

export default async function Page(){
  const member=await requireMember()
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris'}).format(new Date())
  return <Calendar role={member.role} today={today}/>
}
