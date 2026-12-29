'use client'
import {useEffect,useState} from 'react'
const types={once:'Paiement unique',monthly:'Abonnement mensuel',invoice:'Brouillon de facture'}
const lines={training:'Formation professionnelle',coaching:'Accompagnement applications et SaaS'}
async function api(data){
 const r=await fetch('/api/stripe-test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok)throw Error()
 return r.json()
}
export default function Lab(){
 const [items,set]=useState([]),[error,warn]=useState(''),[busy,wait]=useState(false),[link,show]=useState(null)
 async function refresh(){
  try{set(await api({op:'list'}))}catch{warn('Vérifiez la configuration du bac à sable et votre session.')}
 }
 useEffect(()=>{refresh()},[])
 async function run(op,id,service,kind){
  warn('');wait(true);show(null)
  try{
   const r=await api({op,id,service,kind})
   if(r.invoice)show({text:'Brouillon créé sans envoi · '+r.invoice})
   else if(r.checkout||r.portal)show({url:r.checkout||r.portal,text:r.portal?'Portail de test':'Ouvrir Checkout en mode test'})
   else show({text:'Session Stripe déjà terminée ou expirée.'})
  }catch{warn('Essai impossible. Vérifiez le tarif de test, la configuration et les droits de la clé. Réutilisez le même essai en cas de coupure.')}
  finally{await refresh();wait(false)}
 }
 return <div>
 <h2>Créer un essai</h2>
 <p>Client fictif uniquement. Utilisez les cartes de test Stripe. La taxe automatique et la délivrance d’accès sont désactivées.</p>
 <form className="unit account" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);run('create',crypto.randomUUID(),f.get('service'),f.get('kind'))}}>
 <label>Activité<select name="service">{Object.entries(lines).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 <label>Opération<select name="kind">{Object.entries(types).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 <button className="btn" disabled={busy}>Créer un essai</button></form>
 {error&&<p role="alert">{error}</p>}
 {link&&<p className="box">{link.url?<a href={link.url} rel="noreferrer" target="_blank">{link.text}</a>:link.text}</p>}
 <h2>Historique des essais</h2>
 <button className="retry" onClick={()=>{warn('');refresh()}}>Actualiser les événements</button>
 {items.map(i=><details className="unit" key={i.id}>
 <summary>{new Date(i.created_at).toLocaleString('fr-FR')} · {lines[i.service]} · {types[i.kind]}</summary>
 <p>{i.stripe_object||'Création incomplète'}</p>
 <button disabled={busy} className="retry" onClick={()=>run('create',i.id,i.service,i.kind)}>Reprendre cet essai</button>
 {i.kind==='monthly'&&i.stripe_object&&<button disabled={busy} className="retry" onClick={()=>run('portal',i.id)}>Portail client de test</button>}
 {i.academy_stripe_test_events.slice().sort((a,b)=>b.occurred-a.occurred).map((e,n)=><p key={n}>{new Date(e.occurred*1000).toLocaleString('fr-FR')} · {e.kind} · {e.state}</p>)}
 </details>)}</div>
}
