'use client'
import {useEffect,useState} from 'react'
import list from '../data/index.json'
import Overview from './equipe/overview'

export async function request(action,fields={}){
 const r=await fetch('/api/compte',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields}),keepalive:true})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
export function Logout(){
 return <button className="logout" onClick={async()=>{await request('logout');location.replace('/connexion')}}>Déconnexion</button>
}
export function Invitation({email,code,close}){
 const [notice,set]=useState('')
 const subject='Votre accès à 6Success Academy'
 const body=[
  'Bonjour,','',
  'Votre accès à 6Success Academy est prêt.',
  '1. Ouvrez https://paie360-academie.vercel.app/connexion?activation=1',
  '2. Saisissez votre adresse e-mail '+email+' et ce code personnel à usage unique :',
  code,'',
  '3. Créez un mot de passe de 12 caractères minimum et cliquez sur « Activer mon compte ».',
  'Le code est valable 7 jours après sa création. Gardez-le confidentiel. Si le délai est dépassé, demandez un nouveau code à l’Académie.','',
  'À bientôt,','6Success Academy'
 ].join('\r\n')
 async function copy(){
  try{await navigator.clipboard.writeText(body);set('Invitation copiée. Collez-la dans votre messagerie.')}
  catch{set('Sélectionnez le texte ci-dessous et copiez-le manuellement.')}
 }
 function compose(){
  if(!/^[a-z0-9._+-]+@[a-z0-9.-]+$/i.test(email)){
   set('Vérifiez le destinataire et utilisez la copie manuelle.')
   return
  }
  window.location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 }
 return <div className="feedback" style={{overflowWrap:'anywhere'}}>
  <strong>Invitation pour {email}</strong>
  <p>Vérifiez le destinataire puis envoyez le message depuis votre messagerie. Aucun envoi automatique.</p>
  <textarea aria-label="Message d’invitation" style={{width:'100%',boxSizing:'border-box'}} readOnly rows={9} value={body} onFocus={e=>e.target.select()}/>
  <div className="filters">
   <button type="button" className="btn" onClick={compose}>Préparer l’e-mail</button>
   <button type="button" className="retry" onClick={copy}>Copier l’invitation</button>
   <button type="button" className="retry" onClick={close}>Masquer le code</button>
  </div>
  <p role="status">{notice}</p>
 </div>
}
export function Login({activation=false}){
 const [first,mode]=useState(activation),[error,message]=useState(''),[busy,wait]=useState(false)
 async function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  wait(true);message('')
  try{
   const me=await request(first?'activate':'login',data)
   location.replace(me.role==='eleve'?'/espace':'/equipe')
  }catch{message(first?'Activation impossible. Vérifiez le code et l’adresse ou essayez de vous connecter si le compte existe déjà.':'Connexion impossible. Vérifiez vos identifiants et votre accès auprès de l’Académie.');wait(false)}
 }
 return <div className="container"><form onSubmit={submit} className="unit account">
 <div className="kicker">6SUCCESS ACADEMY</div>
 <h1>{first?'Activer mon compte':'Connexion'}</h1>
 <p>{first?'Saisissez le code de votre invitation. Si vous ne l’avez pas reçu, contactez l’Académie pour en demander un.':'Accédez à votre espace personnel.'}</p>
 <label>Adresse e-mail<input name="email" type="email" autoComplete="username" required/></label>
 {first&&<label>Code d’activation<input name="code" required autoComplete="one-time-code"/></label>}
 <label>{first?'Créer un mot de passe (12 caractères minimum)':'Mot de passe'}<input name="password" type="password" required minLength={first?12:1} maxLength={72} autoComplete={first?'new-password':'current-password'}/></label>
 <button disabled={busy} className="btn">{busy?'Veuillez patienter…':first?'Activer mon compte':'Se connecter'}</button>
 <button disabled={busy} className="retry" type="button" onClick={()=>{mode(!first);message('')}}>{first?'Déjà inscrit ? Se connecter':'Première connexion ? Activer mon compte'}</button>
 {!first&&<p>Pas encore de compte ? <a href="/inscription">Demander une inscription</a></p>}
 {error&&<p role="alert">{error}</p>}</form></div>
}
export function Import({email}){
 const [old,set]=useState(null),[info,msg]=useState('')
 useEffect(()=>{try{const data=JSON.parse(localStorage.getItem('academy-paie-2027-v1'));if(data&&list.some(p=>data[p.id]))set(data)}catch{}},[])
 async function transfer(){
  msg('Import en cours…')
  try{
   const current=await request('read')
   for(const p of list)if(old[p.id]&&!current[p.id])await request('save',{activity:p.id,record:old[p.id]})
   localStorage.removeItem('academy-paie-2027-v1')
   location.reload()
  }catch{msg('Import interrompu. Réessayez pour transférer les activités manquantes.')}
 }
 return <div className="container identity"><strong>{email}</strong>
 {old&&<details className="unit"><summary>Résultats antérieurs sur ce navigateur</summary>
 <p>Importez uniquement vos propres résultats. Les activités déjà enregistrées sur votre compte sont conservées. La copie locale sera retirée après le transfert.</p>
 <button className="btn" disabled={info==='Import en cours…'} onClick={transfer}>Importer les activités manquantes</button>{info}</details>}</div>
}
export function Team({admin}){
 const [search,find]=useState(''),[role,filter]=useState('')
 const [status,choose]=useState('')
 const [rows,set]=useState(null),[notice,msg]=useState(''),[code,show]=useState(''),[busy,wait]=useState(false)
 async function load(){try{set(await request('roster'))}catch{msg('Liste indisponible. Reconnectez-vous.')}}
 useEffect(()=>{load()},[])
 async function invite(e){
  e.preventDefault();wait(true);show('');msg('')
  const fields=Object.fromEntries(new FormData(e.currentTarget))
  try{const r=await request('invite',fields);show({email:fields.email.trim(),value:r.code})}
  catch{msg('Création impossible. Vérifiez si ce compte existe déjà.')}
  wait(false)
 }
 const visible=rows?.filter(p=>(!role||p.role===role)&&(!status||p.active===(status==='active'))&&p.email.toLowerCase().includes(search.trim().toLowerCase()))
 return <div className="container"><h1>{admin?'Administration':'Espace formateur'}</h1>
 {admin?<Overview people={rows} request={request}/>:<a className="btn" href="/planning">Mon planning</a>}
 {admin&&<p><a href="/demandes">Gérer les demandes d’inscription →</a></p>}
 {admin&&<form id="invitation" className="unit account" onSubmit={invite}>
 <h2>Messagerie et invitations</h2>
 <a className="btn" href="https://outlook.live.com/mail/0/inbox" target="_blank" rel="noopener noreferrer">Ouvrir ma messagerie Outlook ↗</a>
 <p>Les messages et les réponses se trouvent dans Outlook. Pour écrire à un membre déjà inscrit, ouvrez sa fiche dans <a href="#comptes">Gestion des comptes</a>.</p>
 <h3>Ouvrir un accès</h3>
 <p>Choisissez le destinataire et son profil. Après la création du code, cliquez sur « Préparer l’e-mail » ou copiez l’invitation dans Outlook. Vous devrez ensuite cliquer sur « Envoyer » dans votre messagerie.</p>
 <label>Adresse e-mail<input required type="email" name="email"/></label>
 <label>Profil<select name="role"><option value="eleve">Élève</option><option value="formateur">Formateur</option></select></label>
 <p>Le code à usage unique est valable 7 jours. Un nouveau code remplace le précédent pour cette adresse. Transmettez-le en privé après vérification de l’identité.</p>
 <button className="btn" disabled={busy}>{busy?'Création…':'Créer l’invitation et son code'}</button>
 {code&&<Invitation email={code.email} code={code.value} close={()=>show('')}/>}</form>}
 {notice&&<p role="alert">{notice}</p>}
 <p><a href="/documents">Convocations, présences et suivi qualité →</a></p>
 <h2 id="comptes">{admin?'Gestion des comptes':'Suivi des élèves'}</h2>
 <div className="filters">
 <input type="search" aria-label="Rechercher par e-mail" placeholder="Rechercher par e-mail" value={search} onChange={e=>find(e.target.value)}/>
 {admin&&<><select aria-label="Profil du compte" value={role} onChange={e=>filter(e.target.value)}><option value="">Tous les profils</option><option value="eleve">Élèves</option><option value="formateur">Formateurs</option><option value="admin">Administrateurs</option></select>
 <select aria-label="État du compte" value={status} onChange={e=>choose(e.target.value)}><option value="">Tous les états</option><option value="active">Actifs</option><option value="inactive">Suspendus</option></select></>}
 </div>
 <p>Résultats pédagogiques déclaratifs. Les autoévaluations sont distinctes des quiz.</p>
 {!rows?(notice?'':'Chargement…'):visible.length===0?'Aucun compte correspondant.':visible.map(p=><details className="unit" key={p.id}><summary>{p.email} · {p.role==='eleve'?'Élève':p.role} · {p.active?'Actif':'Suspendu'}</summary>
 {admin&&<p><a href={'mailto:'+encodeURIComponent(p.email).replace('%40','@')}>Écrire à ce membre par e-mail</a></p>}
 {p.role==='eleve'&&<><p>{p.progress.filter(a=>a.done).length} / {list.length} activités terminées</p>
 {p.progress.map(a=>{const x=list.find(x=>x.id===a.activity);return x?<div className="row" key={a.activity}>{x.type==='Quiz'?x.group:x.title} · {a.score!=null?(x.type==='Quiz'?'Quiz ':'Autoévaluation ')+a.score.toFixed(1)+'/20':a.done?'Terminé':'En cours'}</div>:null})}
 </>}
 {admin&&p.role!=='admin'&&<button className="retry" onClick={async()=>{try{await request('toggle',{id:p.id,active:!p.active});await load()}catch{msg('Modification impossible.')}}}>{p.active?'Suspendre cet accès':'Réactiver cet accès'}</button>}
 </details>)}</div>
}
