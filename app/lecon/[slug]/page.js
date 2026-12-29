import {requireMember,identity} from '../../auth'
import pages from '../../../data/programme.json'
import {redirect} from 'next/navigation'
import {Lesson} from '../../school'
export default async function Page({params}){
 const {slug}=await params
 const me=slug==='veille'?await identity():await requireMember()
 const page=pages.find(p=>p.id===slug)
 if(!page)redirect('/catalogue')
 const preview=!!me&&me.role!=='eleve'
 return <>{preview&&<div className="container identity">Aperçu pédagogique · Les réponses et les notes ne sont pas enregistrées. <a href="/equipe">Retour à la gestion</a></div>}<Lesson preview={preview} key={slug} page={page}/></>
}
