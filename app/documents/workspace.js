'use client'
import {useEffect,useState} from 'react'
import {request} from '../account'
import Paper,{criteria,date,duration,label,minute,Scores,statuses} from './paper'

const ask=(op,fields={})=>request('documents',{op,...fields})
const fields=e=>Object.fromEntries(new FormData(e.currentTarget))
function Quality({data,learner,save,busy,show}){
 const {results,followup,participants}=data
 if(learner){
   if(!participants[0]?.ms)return <p>Le questionnaire est disponible après une participation enregistrée.</p>
   const previous=results[0]
   return <form className="unit" onSubmit={e=>{
     e.preventDefault()
     const values=fields(e)
     for(const [k] of criteria)values[k]=Number(values[k])
     save('review',values)
   }}>
    <h2>Mon avis sur la séance</h2>
    <p>De 1 (très insatisfait) à 5 (très satisfait). Votre réponse est liée à votre compte. Le formateur et l’administration voient les avis sans votre nom.</p>
    {criteria.map(([key,title])=><fieldset key={key}><legend>{title}</legend>
      <div className="ratings">{[1,2,3,4,5].map(n=><label key={n}><input required type="radio" name={key} value={n} defaultChecked={previous?.[key]===n}/> {n}</label>)}</div></fieldset>)}
    <label>Que pourrions-nous améliorer ? (facultatif)<textarea name="comment" maxLength={1200} defaultValue={previous?.comment} placeholder="Évitez les informations personnelles."/></label>
    <button className="btn" disabled={busy}>{previous?'Mettre à jour mon avis':'Envoyer mon avis'}</button>
   </form>
 }
 return <div className="unit">
   <h2>Suivi qualité</h2>
   <Scores results={results}/>
   {results.filter(r=>r.comment).map((r,i)=><p key={i} className="box">{r.comment}</p>)}
   <form onSubmit={e=>{e.preventDefault();save('followup',fields(e))}}>
   <label>Action d’amélioration<textarea required maxLength={1200} name="actionText" defaultValue={followup?.action}/></label>
   <label>Avancement<select name="status" defaultValue={followup?.status}>{Object.entries(statuses).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
   <button className="btn" disabled={busy}>Enregistrer l’action</button>
   <button type="button" className="retry" onClick={()=>show('quality')}>Bilan imprimable</button>
   </form>
 </div>
}
export default function Documents({role,initial}){
 const learner=role==='eleve'
 const [index,list]=useState(null), [data,set]=useState(null),[id,choose]=useState(initial)
 const [error,warn]=useState(''),[notice,notify]=useState(''),[busy,wait]=useState(false),[paper,preview]=useState(null)
 const [version,update]=useState(0)
 useEffect(()=>{
   let current=true
   async function load(){
     try{
       const idx=await ask('index')
       if(!current)return
       idx.slots.sort((a,b)=>b.day.localeCompare(a.day)||b.first_min-a.first_min)
       list(idx)
       if(id){
         const result=await ask('detail',{id})
         if(current)set(result)
       }
     }catch{if(current)warn('Accès indisponible. Vérifiez la séance sélectionnée et votre connexion.')}
   }
   load()
   return ()=>{current=false}
 },[id,version])
 async function save(op,values){
   warn('');notify('');wait(true)
   try{
     await ask(op,{id,...values})
     set(null)
     notify({profile:'Nom enregistré.',review:'Merci, votre avis est enregistré.',issue:'Attestation disponible dans le compte élève.',followup:'Action enregistrée.'}[op])
     update(x=>x+1)
   }catch(e){warn(e.message==='409'?'Cette attestation a déjà été émise. Actualisez la page.':'Enregistrement impossible. Vérifiez les champs et votre connexion.')}
   finally{wait(false)}
 }
 function show(kind,extra={}){
   preview({...data,kind,...extra})
   window.scrollTo(0,0)
 }
 if(paper)return <Paper data={paper} close={()=>preview(null)}/>
 return <div className="container documents">
 <div className="kicker">6SUCCESS ACADEMY</div>
 <h1>{learner?'Mes documents':'Documents et qualité'}</h1>
 {!index&&!error&&<p>Chargement…</p>}
 {index&&<>
 <details className="unit"><summary>Mon identité · {index.fullname||'Nom à compléter'}</summary>
 <form onSubmit={e=>{e.preventDefault();save('profile',fields(e))}}>
 <label>Prénom et nom pour les documents<input required minLength={2} maxLength={100} name="fullname" defaultValue={index.fullname}/></label>
 <button className="btn" disabled={busy}>Enregistrer mon nom</button></form></details>
 {index.archive.length>0&&<section className="unit"><h2>Mes attestations</h2>
 {index.archive.map(c=><button key={c.id} className="retry" onClick={()=>show('certificate',{certificate:c})}>{date(c.document.start)} · {label(c.document.activity)}</button>)}</section>}
 {index.slots.length?<label>Choisir une séance<select disabled={busy} value={id} onChange={e=>{set(null);choose(e.target.value);warn('');notify('')}}>
 <option value="">Sélectionnez une séance</option>
 {index.slots.map(s=><option key={s.id} value={s.id}>{date(s.day)} · {minute(s.first_min)} · {s.group} · {label(s.activity)}</option>)}
 </select></label>:<div className="box">Aucune séance associée à votre compte. <a href="/planning">Voir le planning</a></div>}
 </>}
 {error&&<p role="alert" className="box">{error}</p>}
 {notice&&<p role="status" className="feedback">{notice}</p>}
 {data&&<>
 <section className="unit">
 <div className="kicker">{data.info.group} · {date(data.info.day)}</div>
 <h2>{label(data.info.activity)}</h2>
 <p>{duration(data.info.planned)} prévues hors pauses · {data.info.ended?'Séance terminée':'Séance programmée ou en cours'}</p>
 <button className="btn" onClick={()=>show('register')}>Relevé de présence</button>
 <button className="retry" onClick={()=>{set(null);update(x=>x+1)}}>Actualiser</button>
 {!data.participants.length&&<p>Aucun participant inscrit.</p>}
 {data.participants.map(p=>{
   const cert=data.issued.find(c=>c.student===p.id)
   return <div className="participant" key={p.id}>
   <strong>{p.name||p.email}</strong>{!learner&&p.name&&<small> · {p.email}</small>}
   <p>{duration(p.ms)} de connexion retenues</p>
   {!data.info.ended&&<button className="retry" onClick={()=>show('invitation',{person:p})}>Convocation</button>}
   {cert?<button className="retry" onClick={()=>show('certificate',{certificate:cert})}>Voir l’attestation</button>:
    data.info.ended&&role==='admin'&&p.ms>0?<details><summary>Vérifier et émettre l’attestation</summary>
     <form onSubmit={e=>{
       e.preventDefault()
       const values=fields(e)
       if(confirm('Émettre cette attestation définitive pour '+values.name+' ?'))save('issue',{...values,student:p.id,confirmed:true,ms:p.ms})
     }}>
      <label>Prénom et nom vérifiés de l’élève<input name="name" required minLength={2} maxLength={100} defaultValue={p.name}/></label>
      <label>Nom du signataire habilité<input name="issuer" required minLength={2} maxLength={100} defaultValue={index.fullname}/></label>
      <label><input required type="checkbox"/> J’ai contrôlé l’identité, la présence effective et la durée. L’attestation sera visible par l’élève.</label>
      <button className="btn" disabled={busy}>Émettre l’attestation</button>
     </form></details>:data.info.ended&&<small>{p.ms<=0?'Aucune présence enregistrée.':'Attestation en attente de validation administrative.'}</small>}
   </div>
 })}
 </section>
 {data.info.ended&&<Quality data={data} learner={learner} save={save} show={show} busy={busy}/>}
 </>}
 </div>
}
