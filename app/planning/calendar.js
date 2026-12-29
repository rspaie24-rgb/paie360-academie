'use client'
import {useEffect,useState} from 'react'
import {request} from '../account'
import list from '../../data/index.json'

const pad=n=>String(n).padStart(2,'0')
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60)
const mins=s=>s?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN
const duration=n=>Math.floor(n/60)+' h '+pad(n%60)
const dayName=day=>new Date(day+'T12:00:00Z').toLocaleDateString('fr-FR',{dateStyle:'full',timeZone:'Europe/Paris'})
const title=id=>{
 const p=list.find(x=>x.id===id)
 return p?.type==='Quiz'?p.group+' · Quiz':p?.title||id
}
function hours(s){
 let prev=s.first_min, total=0
 for(const [a,b] of s.breaks){
   if(!(a>prev&&b>a&&b<s.last_min))return 0
   prev=b
   total+=b-a
 }
 return s.last_min>s.first_min?s.last_min-s.first_min-total:0
}

export default function Calendar({role,today}){
 const admin=role==='admin'
 const [data,set]=useState(null), [edit,open]=useState(null), [busy,wait]=useState(false)
 const [filter,choose]=useState(''),[month,select]=useState(''),[past,history]=useState(false)
 const [error,msg]=useState(''),[notice,notify]=useState('')
 const groups=data?.groups||[], people=data?.people||[]
 const active=people.filter(p=>p.active)
 async function load(){
   try{set(await request('calendar'))}
   catch{msg('Planning indisponible. Reconnectez-vous ou actualisez la page.')}
 }
 useEffect(()=>{load()},[])
 function form(next){
   msg('');notify('');open(next)
   window.scrollTo({top:0,behavior:'smooth'})
 }
 function change(value){open({...edit,...value})}
 function session(s){
   form(s?{...s,kind:'slot'}:{kind:'slot',day:today,cohort:filter||groups[0].id,first_min:540,last_min:720,activity:'M01-L01',breaks:[]})
 }
 async function save(kind,fields){
   wait(true);msg('');notify('')
   try{
     await request(kind,fields)
     if(kind==='slot'){choose(fields.cohort);select(fields.day.slice(0,7));history(fields.day<today)}
     if(kind==='cohort')choose('')
     open(null)
     notify(kind==='cancel'?'Séance annulée.':kind==='slot'?'Séance enregistrée.':'Promotion enregistrée.')
     await load()
   }catch(e){msg(e.message==='409'?'Conflit de planning. Un élève ou le formateur a déjà une séance à cette heure.':e.message==='422'?'Ce nom de promotion existe déjà.':'Enregistrement impossible. Une séance déjà démarrée est verrouillée. Vérifiez les informations et votre connexion.')}
   finally{wait(false)}
 }
 const rows=groups.filter(g=>!filter||g.id===filter)
  .flatMap(g=>g.lessons_calendar.map(s=>({...s,group:g.name})))
  .filter(s=>(!month||s.day.startsWith(month))&&(past||s.day>=today))
  .sort((a,b)=>a.day.localeCompare(b.day)||a.first_min-b.first_min)
 const total=rows.reduce((n,s)=>n+(s.cancelled?0:hours(s)),0)
 return <div className="container agenda">
 <div className="kicker">6SUCCESS ACADEMY · HEURE DE PARIS</div>
 <h1>{admin?'Promotions et planning':'Mon planning'}</h1>
 {!data&&!error&&<p>Chargement du planning…</p>}
 {admin&&data&&!edit&&<>
 <div className="tools">
 <button className="btn" onClick={()=>form({kind:'cohort',name:'',teacher:active.find(p=>p.role==='admin')?.id,students:[]})}>+ Créer une promotion</button>
 {!!groups.length&&<button className="btn" onClick={()=>session()}>+ Planifier une séance</button>}
 </div>
 {!groups.length&&<p>Créez une promotion pour commencer. Vous pourrez inscrire les élèves après activation de leur compte.</p>}
 {groups.map(g=><div className="row" key={g.id}><strong>{g.name}</strong>
 <span>{g.students.length} inscrit(s) · {people.find(p=>p.id===g.teacher)?.email}</span>
 <button className="retry" onClick={()=>form({kind:'cohort',name:g.name,id:g.id,teacher:g.teacher,students:g.students.filter(id=>active.some(p=>p.id===id))})}>Modifier les inscriptions</button></div>)}
 </>}
 {edit&&<form className="unit" onSubmit={e=>{e.preventDefault();save(edit.kind,edit)}}>
 {edit.kind==='cohort'?<>
 <h2>{edit.id?'Modifier la promotion':'Nouvelle promotion'}</h2>
 <label>Nom de la promotion<input required maxLength={100} value={edit.name} placeholder="Ex. Gestionnaires de paie · Groupe A" onChange={e=>change({name:e.target.value})}/></label>
 <label>Formateur<select required value={edit.teacher} onChange={e=>change({teacher:e.target.value})}><option value="">Choisir</option>{active.filter(p=>p.role!=='eleve').map(p=><option key={p.id} value={p.id}>{p.email} · {p.role}</option>)}</select></label>
 <h3>Élèves inscrits · {edit.students.length}</h3>
 {!active.some(p=>p.role==='eleve')&&<p>Aucun élève actif. <a href="/equipe">Gérer les accès</a></p>}
 {active.filter(p=>p.role==='eleve').map(p=><label key={p.id}><input type="checkbox" checked={edit.students.includes(p.id)} onChange={e=>change({students:e.target.checked?[...edit.students,p.id]:edit.students.filter(id=>id!==p.id)})}/> {p.email}</label>)}
 <p>Les inscriptions et le formateur s’appliquent à toutes les séances de cette promotion.</p>
 </>:<>
 <h2>{edit.id?'Modifier la séance':'Nouvelle séance'}</h2>
 <label>Promotion<select required value={edit.cohort} onChange={e=>change({cohort:e.target.value})}>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
 <label>Activité<select required value={edit.activity} onChange={e=>change({activity:e.target.value})}>{list.map(p=><option key={p.id} value={p.id}>{p.id} · {title(p.id)}</option>)}</select></label>
 <div className="tools">
 <label>Date<input type="date" required value={edit.day} onChange={e=>change({day:e.target.value})}/></label>
 {['first_min','last_min'].map((k,i)=><label key={k}>{i?'Fin':'Début'}<input type="time" required value={Number.isFinite(edit[k])?clock(edit[k]):''} onChange={e=>change({[k]:mins(e.target.value)})}/></label>)}
 </div>
 {edit.breaks.map((pair,i)=><div className="tools" key={i}>{pair.map((v,j)=><label key={j}>{j?'Reprise':'Pause '+(i+1)}<input type="time" required value={Number.isFinite(v)?clock(v):''} onChange={e=>change({breaks:edit.breaks.map((p,n)=>n!==i?p:p.map((t,k)=>k===j?mins(e.target.value):t))})}/></label>)}
 <button type="button" className="retry" onClick={()=>change({breaks:edit.breaks.filter((_,n)=>n!==i)})}>Retirer</button></div>)}
 <button type="button" className="retry" disabled={edit.breaks.length>=15} onClick={()=>change({breaks:[...edit.breaks,[null,null]]})}>+ Ajouter une pause</button>
 <p className="box" aria-live="polite">{hours(edit)?'Formation prévue hors pauses · '+duration(hours(edit)):'Vérifiez les horaires et saisissez les pauses dans l’ordre entre le début et la fin.'}</p>
 </>}
 <button className="btn" disabled={busy||(edit.kind==='slot'&&!hours(edit))}>Enregistrer</button>
 <button className="retry" type="button" disabled={busy} onClick={()=>form(null)}>Fermer</button>
 </form>}
 {error&&<p role="alert" className="box">{error}</p>}
 {notice&&<p role="status" className="feedback">{notice}</p>}
 {data&&<>
 <h2>Séances</h2>
 <div className="tools">
 <label>Promotion<select value={filter} onChange={e=>choose(e.target.value)}><option value="">Toutes</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
 <label>Mois<input type="month" value={month} onChange={e=>{select(e.target.value);if(e.target.value&&e.target.value<today.slice(0,7))history(true)}}/></label>
 <label><input type="checkbox" checked={past} onChange={e=>history(e.target.checked)}/> Inclure les jours passés</label>
 </div>
 <p className="box"><strong>{duration(total)}</strong> prévues hors pauses · La présence se consulte dans chaque classe.</p>
 {!rows.length&&<p>Aucune séance pour cette sélection.</p>}
 {rows.map((s,i)=><div key={s.id}>
 {s.day!==rows[i-1]?.day&&<h3>{dayName(s.day)}</h3>}
 <article className="unit">
 <div className="kicker">{s.group} · {s.cancelled?'ANNULÉE':duration(hours(s))}</div>
 <strong>{clock(s.first_min)} – {clock(s.last_min)}</strong>　<a href={'/lecon/'+s.activity}>{title(s.activity)}</a>
 {s.breaks.length>0&&<p>Pauses · {s.breaks.map(([a,b])=>clock(a)+' – '+clock(b)).join(' / ')}</p>}
 {!s.cancelled&&<p><a className="btn enter" href={'/classe/'+s.id}>{s.day<today?'Consulter la présence':'Classe virtuelle et présence'}</a>　<a href={'/documents?seance='+s.id}>Documents et qualité</a></p>}
 {admin&&!s.cancelled&&!edit&&<div><button className="retry" disabled={busy} onClick={()=>session(s)}>Modifier</button>
 <button className="retry" disabled={busy} onClick={()=>{if(confirm('Annuler cette séance pour toute la promotion ?'))save('cancel',{id:s.id})}}>Annuler la séance</button></div>}
 </article></div>)}
 </>}
 </div>
}
