'use client'
import {useEffect,useState} from 'react'
import {request} from '../account'
import {levels,preferences,stages} from '../inscription/options'

export default function Inbox(){
 useEffect(()=>{if(new URLSearchParams(location.search).get('statut')==='new')filter('new')},[])
 const [items,set]=useState(null),[stage,filter]=useState(''),[formula,choose]=useState(''),[error,warn]=useState(''),[busy,wait]=useState(false),[code,show]=useState(null)
 async function refresh(){
  try{set(await request('enrolment',{op:'list'}));warn('')}
  catch{warn('Chargement impossible. Vérifiez votre connexion.')}
 }
 useEffect(()=>{refresh()},[])
 async function update(item,status){
   if(status==='accepted'&&!confirm('Valider manuellement cette inscription ? Vérifiez au préalable les conditions convenues avec le demandeur. Aucun paiement ne sera déclenché.'))return
   wait(true);warn('');show(null)
   try{await request('enrolment',{op:'status',id:item.id,status});await refresh()}
   catch{warn('Modification impossible. Vérifiez si une autre demande est en cours pour cette adresse.')}
   finally{wait(false)}
 }
 async function invite(item){
   if(!confirm('Générer un code élève pour '+item.email+' ? Cela remplacera le précédent code de cette adresse.'))return
   wait(true);show(null);warn('')
   try{
     const r=await request('invite',{email:item.email,role:'eleve'})
     show({id:item.id,value:r.code})
   }catch{warn('Impossible de créer le code. Vérifiez les comptes déjà activés dans Administration.')}
   finally{wait(false)}
 }
 const rows=(items||[]).filter(r=>(!stage||r.status===stage)&&(!formula||r.preference===formula))
 return <div className="container inbox">
 <a href="/equipe">← Administration</a>
 <h1>Demandes d’inscription</h1>
 <p>Les formules sont des préférences. La validation est manuelle et ne confirme aucun règlement.</p>
 {items&&<div className="metrics"><div>Nouvelles<strong>{items.filter(i=>i.status==='new').length}</strong></div><div>En suivi<strong>{items.filter(i=>['contact','quote'].includes(i.status)).length}</strong></div><div>Validées<strong>{items.filter(i=>i.status==='accepted').length}</strong></div></div>}
 <div className="filters">
 <select aria-label="Filtrer par statut" value={stage} onChange={e=>filter(e.target.value)}><option value="">Tous les statuts</option>{Object.entries(stages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>
 <select aria-label="Filtrer par formule" value={formula} onChange={e=>choose(e.target.value)}><option value="">Toutes les formules</option>{Object.entries(preferences).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>
 <button className="retry" disabled={busy} onClick={refresh}>Actualiser</button>
 </div>
 {error&&<p role="alert" className="box">{error}</p>}
 {items&&!rows.length&&<p>Aucune demande pour cette sélection.</p>}
 {rows.map(item=><details key={item.id} className="unit">
 <summary>{item.fullname} · {preferences[item.preference]} · {stages[item.status]}</summary>
 <p>{new Date(item.created_at).toLocaleDateString('fr-FR')} · {item.organisation||'Particulier'} · {levels[item.level]}</p>
 <p>Contact · {item.email}</p>
 {item.message&&<p className="box">{item.message}</p>}
 <label>Statut　<select value={item.status} disabled={busy} onChange={e=>update(item,e.target.value)}>{Object.entries(stages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 {item.status==='accepted'&&<div><p>Après contrôle de l’identité, transmettez le code en privé. Une fois le compte activé, inscrivez l’élève depuis le <a href="/planning">planning</a>.</p>
 <button className="btn" disabled={busy} onClick={()=>invite(item)}>Générer le code élève</button>
 {code?.id===item.id&&<div className="feedback">Code à usage unique, valable 7 jours · <strong>{code.value}</strong><p>Aucun e-mail automatique. Copiez le code avant de quitter cette page.</p><button className="retry" onClick={()=>show(null)}>Masquer</button></div>}</div>}
 </details>)}
 </div>
}
