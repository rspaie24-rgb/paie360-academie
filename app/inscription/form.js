'use client'
import {useState} from 'react'
import {request} from '../account'
import {preferences,levels} from './options'

export default function Application(){
 const [company,change]=useState(false),[busy,wait]=useState(false),[error,warn]=useState(''),[done,finish]=useState(false)
 async function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  wait(true);warn('')
  try{
   await request('enrolment',{op:'submit',...data,contact:data.contact==='on'})
   finish(true)
   document.getElementById('application')?.scrollIntoView({block:'start'})
  }catch{warn('La demande n’a pas pu être enregistrée. Vérifiez vos coordonnées et réessayez.')}
  finally{wait(false)}
 }
 return <div id="application" className="unit">
 {done?<div role="status"><h2>Merci pour votre demande</h2>
 <p>L’Académie examinera votre demande. Si une demande est déjà en cours avec cette adresse, elle est conservée.</p>
 <p>Votre inscription reste à confirmer. Aucun prélèvement ni abonnement n’a été déclenché.</p>
 <a href="/catalogue">Explorer les cours →</a></div>:
 <form onSubmit={submit}>
 <h2>Demande d’inscription</h2>
 <p className="sub">Sans engagement. Les conditions vous seront communiquées avant toute inscription définitive.</p>
 <label>Prénom et nom<input name="fullname" autoComplete="name" minLength={2} maxLength={100} required/></label>
 <label>Adresse e-mail<input name="email" autoComplete="email" type="email" maxLength={254} required/></label>
 <label>Je fais cette demande<select name="applicant" onChange={e=>change(e.target.value==='company')}><option value="individual">Pour moi</option><option value="company">Pour une entreprise</option></select></label>
 {company&&<label>Entreprise<input name="organisation" autoComplete="organization" required maxLength={100}/></label>}
 <label>Niveau en paie<select name="level">{Object.entries(levels).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
 <fieldset><legend>Quelle formule vous intéresse ?</legend>
 {Object.entries(preferences).map(([v,t])=><label className="choice" key={v}><input type="radio" name="preference" required value={v}/> {t}</label>)}</fieldset>
 <p className="small">Ce choix indique votre préférence. Aucune carte bancaire n’est demandée et aucun abonnement ne démarre ici.</p>
 <label>Objectif ou disponibilités (facultatif)<textarea name="message" maxLength={800} placeholder="Indiquez vos attentes, sans données sensibles."/></label>
 <input name="website" tabIndex={-1} autoComplete="off" hidden/>
 <label className="small"><input type="checkbox" name="contact" required/> J’accepte que l’administration de 6Success Academy utilise ces informations pour étudier ma demande et me recontacter.</label>
 <button className="btn" disabled={busy}>{busy?'Envoi en cours…':'Envoyer ma demande'}</button>
 {error&&<p role="alert">{error}</p>}
 <p>Déjà inscrit ? <a href="/connexion">Se connecter</a></p>
 </form>}
 </div>
}
