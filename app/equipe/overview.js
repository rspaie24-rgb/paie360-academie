import {useEffect,useState} from 'react'
import list from '../../data/index.json'

const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
const paris=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'})

export default function Overview({people,request}){
 const [items,setItems]=useState(null)
 const [groups,setGroups]=useState(null)
 const [now,tick]=useState('')
 useEffect(()=>{
   let live=true
   request('enrolment',{op:'list'}).then(data=>{
     if(live)setItems(data.filter(i=>i.status==='new').length)
   }).catch(()=>{if(live)setItems('Indisponible')})
   request('calendar').then(data=>{
     if(live)setGroups(data.groups)
   }).catch(()=>{if(live)setGroups(false)})
   const update=()=>tick(paris.format(new Date()))
   update()
   const timer=setInterval(update,30000)
   return ()=>{live=false;clearInterval(timer)}
 },[request])
 const slots=(groups||[]).flatMap(g=>g.lessons_calendar.map(s=>({...s,group:g.name})))
   .filter(s=>!s.cancelled&&s.day+' '+clock(s.last_min)>now)
   .sort((a,b)=>a.day.localeCompare(b.day)||a.first_min-b.first_min).slice(0,3)
 const count=role=>people?.filter(p=>p.active&&p.role===role).length??'…'
 return <section aria-label="Vue d’ensemble">
   <div className="metrics">
    <a href="/demandes?statut=new">Nouvelles demandes<strong>{items??'…'}</strong></a>
    <a href="#comptes">Élèves actifs<strong>{count('eleve')}</strong></a>
    <a href="#comptes">Formateurs actifs<strong>{count('formateur')}</strong></a>
    <a className="btn" href="#invitation">Inviter un élève ou un formateur</a>
   </div>
   <div className="unit">
    <div className="filters"><h2>Séances en cours et à venir</h2><a href="/planning">Gérer le planning →</a></div>
    {groups===false?<p>Planning indisponible.</p>:!groups?<p>Chargement…</p>:!slots.length?<p>Aucune séance prévue. Créez une promotion puis programmez sa première séance.</p>:<>
     <small>Heure de Paris</small>
     {slots.map(s=><div className="row" key={s.id}>
       <div><strong>{s.day+' '+clock(s.first_min)<=now?'Créneau en cours · ':''}{s.day.split('-').reverse().join('/')} · {clock(s.first_min)} – {clock(s.last_min)}</strong>
       <br/>{s.group} · {list.find(p=>p.id===s.activity)?.title||s.activity}</div>
       <a href={'/classe/'+s.id}>Classe et présences →</a>
     </div>)}
    </>}
   </div>
 </section>
}
