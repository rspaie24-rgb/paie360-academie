import {requireMember} from '../../auth'
import pages from '../../../data/programme.json'
import {redirect} from 'next/navigation'
import {Lesson} from '../../school'
export default async function Page({params}){
 const {slug}=await params
 if(slug!=='veille')await requireMember()
 const page=pages.find(p=>p.id===slug)
 if(!page)redirect('/catalogue')
 return <Lesson key={slug} page={page}/>
}
