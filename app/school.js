'use client'
import {Library} from './videos/library'
import Watch from './watch'

import {useEffect,useState} from 'react'
import Link from 'next/link'
import list from '../data/index.json'

import {request} from './account'
import {useRef} from 'react'
let pending=Promise.resolve()
function useRecord(id,preview=false){
 const [all,set]=useState(null)
 const [error,warn]=useState(false)
 const current=useRef(null)
 const timer=useRef(null)
 function flush(){
   if(!timer.current)return
   clearTimeout(timer.current)
   timer.current=null
   const record=current.current[id]
   pending=pending.then(()=>request('save',{activity:id,record})).then(()=>warn(false)).catch(()=>warn(true))
 }
 useEffect(()=>{
   if(preview){current.current={};set({});return}
   let live=true
   pending.then(()=>request('read')).then(data=>{
     if(live){current.current=data;set(data)}
   }).catch(err=>{
     if(live){
       if(!id||id==='veille')set({})
       if(id&&id!=='veille')warn(true)
     }
   })
   window.addEventListener('pagehide',flush)
   return ()=>{live=false;flush();window.removeEventListener('pagehide',flush)}
 },[id,preview])
 function save(change){
   const old=current.current
   const next={...old,last:id,[id]:{...old[id],...change}}
   current.current=next
   set(next)
   if(preview)return
   clearTimeout(timer.current)
   timer.current=setTimeout(flush,400)
   if(!change.answers||change.done!==undefined)flush()
 }
 return [all,save,error]
}
const url=p=>'/lecon/'+p.id
const mark=n=>Number(n.toFixed(1)).toLocaleString('fr-FR')+' / 20'
const groups=[...new Set(list.map(p=>p.group))]
function Row({p,r}){
 return <Link className="row" href={url(p)}><span>{r?.done?'✓ ':''}{p.title}</span><small>{p.type} {p.minutes&&' · '+p.minutes+' min'} {r?.score!=null?' · '+mark(r.score):''}</small></Link>
}
export function Dashboard({home,guest=false}){
 const [state]=useRecord()
 const all=state||{}
 const done=list.filter(p=>all[p.id]?.done).length
 const last=list.find(p=>p.id===all.last)
 const next=last&&!all[last.id].done?last:list.find(p=>!all[p.id]?.done)||list[0]
 const scored=list.filter(p=>all[p.id]?.score!=null)
 const auto=scored.filter(p=>p.type==='Quiz')
 return <>
 <section className="hero"><b>6SUCCESS ACADEMY　 /　 PAIE</b>
 <h1>{home?'La paie de A à Z':'Mon espace'}</h1>
 <p>{home?'44 leçons et leurs exercices corrigés, 13 quiz et 25 ateliers de calcul. Entraînez-vous sur 10 bulletins détaillés avant de passer les trois évaluations.':next.title}</p>
 <div className="actions">{guest?<Link className="btn" href="/inscription">Demander une inscription →</Link>:<Link className="btn" href={url(next)}>{last?'Reprendre':'Commencer le parcours'} →</Link>}<Link className="btn secondary" href="/catalogue">Tout le programme</Link></div></section>
 <div className="container">
 {guest?<><h2>Découvrir le parcours</h2><p>Consultez le programme pour choisir votre niveau. Les activités sont accessibles après activation de votre compte.</p></>:<>
 <h2>Ma progression</h2><progress value={done} max={list.length}/>
 <p>{done} / {list.length} activités terminées · {auto.length} / 13 quiz notés</p>
 <p className="sub">{state&&'last' in state?'Progression synchronisée avec votre compte.':'Connectez-vous pour retrouver votre progression sur vos appareils.'}</p>
 </>}
 {home?<div className="cards">{[['Cours et exercices','M01-L01'],['Fiches de cotisations','COT-01'],['Ateliers de calcul','AT-01'],['Bulletins détaillés','BP-01'],['Quiz','M01-quiz'],['Évaluations','EVAL-D']].map(([label,id])=><Link className="card card-content shortcut" key={id} href={guest?'/catalogue?activite='+id:'/lecon/'+id}>{label} →</Link>)}</div>:<>
 <h2>Mes notes</h2>
 <p>Moyenne des quiz · {auto.length?mark(auto.reduce((s,p)=>s+all[p.id].score,0)/auto.length):'Aucun quiz terminé'}</p>
 {auto.map(p=><Row key={p.id} p={{...p,title:p.group}} r={all[p.id]}/>)}
 <h3>Autoévaluations · hors moyenne des quiz</h3>
 {scored.filter(p=>p.type!=='Quiz').map(p=><Row key={p.id} p={p} r={all[p.id]}/>)}
 <h3>En cours</h3>{list.filter(p=>all[p.id]&&!all[p.id].done).map(p=><Row key={p.id} p={p} r={all[p.id]}/>)}
 </>}
 </div></>
}
export function Catalogue({preview}){
 const [all]=useRecord(null,preview)
 const [type,filter]=useState('')
 useEffect(()=>{const id=new URLSearchParams(location.search).get('activite');const p=list.find(x=>x.id===id);if(p){if(id==='COT-01'||id==='BP-01')search(p.group);else filter(p.type)}},[])
 const [query,search]=useState('')
 const match=list.filter(p=>(!type||type===p.type)&&(p.group+' '+p.title+' '+p.id).toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="container"><h1>Programme de formation</h1>
 {all&&!('last' in all)&&<p><a href="/inscription">Demander une inscription sans engagement →</a></p>}
 <div className="filters"><input aria-label="Rechercher" placeholder="Rechercher un cours, un thème…" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Activité" value={type} onChange={e=>filter(e.target.value)}><option value="">Toutes les activités</option>{[...new Set(list.map(p=>p.type))].map(t=><option key={t}>{t}</option>)}</select></div>
 {!match.length&&<p>Aucun résultat.</p>}
 {groups.map(g=>{
 const rows=match.filter(p=>p.group===g)
 return rows.length?<details className="unit" key={g+query+type} open={!!query||!!type||g===groups[1]}>
 <summary>{g} · {rows.filter(p=>all?.[p.id]?.done).length}/{rows.length}</summary>
 {rows.map(p=><Row key={p.id} p={p} r={all?.[p.id]}/>)}</details>:null
 })}
 <h2>Supports PDF</h2>{['Manuel','Cotisations','Ateliers','Bulletins'].map(n=><a className="row" key={n} href={'/paie/'+n.toLowerCase()+'.pdf'} target="_blank" rel="noopener">{n} ↗</a>)}
 </div>
}


export function Lesson({page:p,preview}){
 const [all,save,error]=useRecord(p.id,preview)
 const pos=list.findIndex(x=>x.id===p.id)
 const r=all?.[p.id]||{}, answers=r.answers||{},points=r.points||{}
 const questions=p.quiz||p.items||[]
 const ready=questions.every((_,i)=>answers[i]?.trim())
 const total=questions.reduce((sum,q)=>sum+(q.points||1),0)
 const change=(i,value)=>save({answers:{...answers,[i]:value}})
 function submit(){
   if(p.quiz){
     const count=questions.filter((q,i)=>answers[i]===q[1]).length
     save({checked:true,score:20*count/total,done:true})
   }else save({checked:true})
 }
 function grade(){
   const earned=questions.reduce((sum,q,i)=>sum+Number(points[i]),0)
   save({score:20*earned/(questions.length===1?2:total),done:true})
 }
 const siblings=list.filter(x=>x.group===p.group)
 return <div className="container learning">
 <aside><Link href="/catalogue">← Programme</Link><h3>{p.group}</h3>
 {siblings.map(x=><Link aria-current={p.id===x.id?'page':undefined} href={url(x)} key={x.id}>{all?.[x.id]?.done?'✓ ':''}{x.title}</Link>)}</aside>
 <div className="lesson">
 <div className="sub">{p.group}　/　{pos+1} sur {list.length}</div>
 {p.id!=='veille'&&<Library activity={p.id}/>}
 {p.id==='veille'?<Watch/>:p.body?<div className="material" dangerouslySetInnerHTML={{__html:p.body}}/>:<><h1>{p.title}</h1><p>{p.objective||p.minutes+' min · '+total+' points · objectif 70 %'}</p></>}
 {error&&<p role="alert">Synchronisation impossible. Vérifiez votre connexion avant de poursuivre.</p>}
 {all&&(p.id!=='veille'||'last' in all)&&<section className="practice">
 {questions.length>0?<><h2>{p.quiz?'Testez vos connaissances':questions.length===1?'À vous de jouer':'Épreuve écrite'}</h2>
 <p>{p.quiz?'Une réponse par question. Note automatique sur 20.':'Rédigez vos réponses avant de consulter le corrigé, puis attribuez-vous les points.'}</p>
 {questions.map((q,i)=>{
 const choices=p.quiz?q.slice(1):[]
 const shift=(pos*7+i*5+q[0]?.length||0)%3
 return <fieldset key={i}><legend>{i+1}. {p.quiz?q[0]:q.question} {q.points&&' · '+q.points+' pts'}</legend>
 {p.quiz?[...choices.slice(shift),...choices.slice(0,shift)].map(option=><label key={option}><input disabled={r.checked} type="radio" name={'q'+i} checked={answers[i]===option} onChange={()=>change(i,option)}/> {option}</label>):
 <textarea aria-label={'Réponse '+(i+1)} disabled={r.checked} placeholder="Votre raisonnement et vos calculs…" value={answers[i]||''} onChange={e=>change(i,e.target.value)}/>}
 {r.checked&&(p.quiz?<div className="feedback">{answers[i]===q[1]?'✓ Bonne réponse':'À revoir · '+q[1]} · <Link href={url(list[pos-questions.length+i])}>Revoir la leçon</Link></div>:
 <div className="feedback"><strong>Corrigé</strong><p>{q.answer}</p><p>{q.rubric||'0 point si incorrect, 1 si partiellement juste, 2 si complet et justifié.'}</p>
 <label>Mes points　<select disabled={r.done} value={points[i]??''} onChange={e=>save({points:{...points,[i]:e.target.value}})}><option value="">Choisir</option>{Array.from({length:(q.points||2)+1},(_,n)=><option key={n}>{n}</option>)}</select> / {q.points||2}</label></div>)}
 </fieldset>
 })}
 {!r.checked?<button className="btn" disabled={!ready} onClick={submit}>{p.quiz?'Corriger le quiz':'Voir le corrigé'}</button>:!r.done?<button className="btn" disabled={!questions.every((_,i)=>!!points[i])} onClick={grade}>{preview?'Tester la correction':'Enregistrer mon autoévaluation'}</button>:null}
 {r.done&&<h3 role="status">{p.quiz?'Note du quiz':'Autoévaluation'} · {mark(r.score)} · {r.score>=14?'Objectif atteint':'À retravailler'}</h3>}
 {r.checked&&<button className="retry" onClick={()=>save({checked:false,answers:{},points:{},done:false,score:null})}>Recommencer et effacer cette tentative</button>}
 </>:<button className="btn" onClick={()=>save({done:!r.done})}>{r.done?'✓ Lecture terminée · Annuler':'Marquer comme lu'}</button>}
 </section>}
 <div className="step">{pos>0&&<Link href={url(list[pos-1])}>← Précédent</Link>}<Link href={list[pos+1]?url(list[pos+1]):preview?'/equipe':'/espace'}>{list[pos+1]?.title||(preview?'Retour à l’équipe':'Mes résultats')} →</Link></div>
 </div></div>
}
