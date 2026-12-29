import courses from '../../data/index.json'

const pad=n=>String(n).padStart(2,'0')
export const date=t=>new Date(t).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})
const clock=t=>new Date(t).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})
export const minute=m=>pad(Math.floor(m/60))+':'+pad(m%60)
export const duration=ms=>Math.floor(ms/3600000)+' h '+pad(Math.floor(ms/60000)%60)+' min '+pad(Math.floor(ms/1000)%60)+' s'
export const label=id=>{
 const p=courses.find(p=>p.id===id)
 return p?.type==='Quiz'?p.group+' · Quiz':p?.title||id
}
const interval=([a,b])=>[a,b].map(t=>new Date(t).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris'})).join(' – ')
const titles={invitation:'Convocation',register:'Relevé de présence',certificate:'Attestation de présence',quality:'Bilan qualité'}
export const criteria=[['content','Utilité du contenu'],['teaching','Clarté des explications'],['tools','Facilité d’utilisation des outils']]
export function Scores({results}){
 return <><h3>{results.length} réponse{results.length>1?'s':''} au questionnaire</h3>
 {!!results.length&&<div className="metrics">{criteria.map(([key,title])=><div key={key}>{title}<strong>{(results.reduce((n,r)=>n+r[key],0)/results.length).toLocaleString('fr-FR',{maximumFractionDigits:1})} / 5</strong></div>)}</div>}</>
}
export const statuses={planned:'À mener',ongoing:'En cours',done:'Réalisée'}
export default function Paper({data,close}){
 const {kind,person,certificate,participants,results,followup}=data
 const info=certificate?.document||data.info
 const url='https://paie360-academie.vercel.app/classe/'+info.slot
 return <div className="container doc-view">
 <div className="doc-tools"><button className="retry" onClick={close}>← Retour aux documents</button>
 <button className="btn" onClick={()=>window.print()}>Imprimer ou enregistrer en PDF</button></div>
 <article className="paper">
 <div className="doc-brand"><strong>6Success Academy</strong><span>FORMATION À DISTANCE</span></div>
 <h1>{titles[kind]}</h1>
 <h2>{label(info.activity)}</h2>
 <p>{info.group} · {info.activity}</p>
 <div className="metrics"><div>Séance<strong>{date(info.start)}</strong></div><div>Heure de Paris<strong>{clock(info.start)} – {clock(info.end)}</strong></div><div>Prévu hors pauses<strong>{duration(info.planned)}</strong></div></div>
 <p>Formateur · {info.teacher}</p>
 {info.breaks.length>0&&<p>Pauses · {info.breaks.map(([a,b])=>minute(a)+' – '+minute(b)).join(' / ')}</p>}
 {kind==='invitation'&&<>
 <h3>À l’attention de {person.name||person.email}</h3>
 <p>Vous êtes invité à participer à cette séance de formation en classe virtuelle. La salle ouvre quinze minutes avant le début du cours.</p>
 <div className="box"><strong>Accès à la classe</strong><p><a href={url}>{url}</a></p>
 Connectez-vous avec votre compte élève et choisissez « Rejoindre la classe ».</div>
 <p>Prévoyez une connexion stable, un navigateur récent et un casque avec micro. Vérifiez vos accès avant la séance. Si vous rencontrez une difficulté, contactez votre formateur.</p>
 <p>Les entrées et sorties sont enregistrées pour suivre la présence. Les pauses sont déduites.</p></>}
 {kind==='register'&&<>
 <h3>{info.ended?'Séance terminée':'Relevé provisoire'} · {duration(info.actual)} de cours constatées</h3>
 <table><thead><tr><th>Participant</th><th>Connexions</th><th>Hors pauses</th></tr></thead>
 <tbody>{participants.map(p=><tr key={p.id}><td>{p.name||p.email}</td>
 <td>{p.times.length?p.times.map((t,i)=><div key={i}>{interval(t)}</div>):'Aucune connexion'}</td>
 <td>{duration(p.ms)}</td></tr>)}</tbody></table>
 <p className="small">Les plages indiquent les entrées, sorties ou derniers signaux reçus. Le temps retenu correspond à la connexion simultanée avec un formateur pendant les heures de cours, hors pauses. Ce relevé technique ne vaut pas signature.</p></>}
 {kind==='certificate'&&<>
 <p className="doc-statement">Je soussigné(e), <strong>{info.issuer}</strong>, atteste, après vérification, de la présence de <strong>{info.name}</strong> à la séance de formation à distance indiquée ci-dessus.</p>
 <div className="box"><strong>Durée de présence validée hors pauses</strong><h2>{duration(info.ms)}</h2></div>
 <p>Plages retenues · {info.intervals.map(interval).join(' / ')}</p>
 <p>Cette attestation porte sur la présence à cette séance. Elle ne certifie pas l’acquisition des compétences.</p>
 <p>Émise le {date(certificate.issued_at)} par {info.issuer}</p>
 <p className="doc-sign">Signature de la personne habilitée</p>
 <small>Référence · {certificate.id}</small></>}
 {kind==='quality'&&<>
 <Scores results={results}/>
 <p>{participants.filter(p=>p.ms>0).length} participants connectés sur {participants.length} inscrits</p>
 <h3>Action d’amélioration</h3><p>{followup?statuses[followup.status]+' · '+followup.action:'Aucune action renseignée.'}</p></>}
 <div className="doc-end">6Success Academy · {info.slot}</div>
 </article></div>
}
