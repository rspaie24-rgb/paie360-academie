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
export function Login(){
 const [first,mode]=useState(false),[error,message]=useState(''),[busy,wait]=useState(false)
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
 <p>{first?'Utilisez le code personnel transmis par l’Académie.':'Accédez à votre espace personnel.'}</p>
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
  try{const r=await request('invite',fields);show(fields.email+' · '+r.code)}
  catch{msg('Création impossible. Vérifiez si ce compte existe déjà.')}
  wait(false)
 }
 const visible=rows?.filter(p=>(!role||p.role===role)&&(!status||p.active===(status==='active'))&&p.email.toLowerCase().includes(search.trim().toLowerCase()))
 return <div className="container"><h1>{admin?'Administration':'Espace formateur'}</h1>
 {admin?<Overview people={rows} request={request}/>:<a className="btn" href="/planning">Mon planning</a>}
 {admin&&<p><a href="/demandes">Gérer les demandes d’inscription →</a></p>}
 {admin&&<form id="invitation" className="unit account" onSubmit={invite}>
 <h2>Ouvrir un accès</h2>
 <label>Adresse e-mail<input required type="email" name="email"/></label>
 <label>Profil<select name="role"><option value="eleve">Élève</option><option value="formateur">Formateur</option></select></label>
 <p>Le code à usage unique est valable 7 jours. Un nouveau code remplace le précédent pour cette adresse. Transmettez-le en privé après vérification de l’identité.</p>
 <button className="btn" disabled={busy}>Générer un code</button>
 {code&&<div className="feedback"><strong>{code}</strong><p>Aucun e-mail automatique. Copiez le code avant de quitter la page.</p><button type="button" onClick={()=>show('')}>Masquer</button></div>}</form>}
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
 {p.role==='eleve'&&<><p>{p.progress.filter(a=>a.done).length} / {list.length} activités terminées</p>
 {p.progress.map(a=>{const x=list.find(x=>x.id===a.activity);return x?<div className="row" key={a.activity}>{x.type==='Quiz'?x.group:x.title} · {a.score!=null?(x.type==='Quiz'?'Quiz ':'Autoévaluation ')+a.score.toFixed(1)+'/20':a.done?'Terminé':'En cours'}</div>:null})}
 </>}
 {admin&&p.role!=='admin'&&<button className="retry" onClick={async()=>{try{await request('toggle',{id:p.id,active:!p.active});await load()}catch{msg('Modification impossible.')}}}>{p.active?'Suspendre cet accès':'Réactiver cet accès'}</button>}
 </details>)}</div>
}
