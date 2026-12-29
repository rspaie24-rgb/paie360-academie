'use client'
import {useEffect,useRef,useState} from 'react'
import {request} from '../../account'
import Studio from '../../videos/studio'
import {Library} from '../../videos/library'
import {network} from './network'
import courses from '../../../data/index.json'

const pad=n=>String(n).padStart(2,'0')
const clock=t=>new Date(t).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris'})
const date=t=>new Date(t).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})
const minute=t=>pad(Math.floor(t/60))+':'+pad(t%60)
const lengthOf=ms=>pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)
function download(d,id){
 const rows=[['Participant','Date','Durée prévue','Durée connectée hors pauses','Entrées et sorties (Paris)'],
 ...d.report.map(p=>[p.name,date(d.start),lengthOf(d.planned),lengthOf(p.ms),p.times.map(([a,b])=>clock(a)+' – '+clock(b)).join(' / ')])]
 const csv=rows.map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
 a.download='presences-'+id+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Video({stream,label,local,status}){
 const ref=useRef()
 useEffect(()=>{ref.current.srcObject=stream||null},[stream])
 return <figure><video ref={ref} controls={!local} autoPlay playsInline muted={local}/>
 <figcaption>{label} · {local?'Vous':status==='connected'?'En direct':status==='failed'?'Connexion vidéo impossible':'Connexion…'}</figcaption></figure>
}
const phases={waiting:'En attente du démarrage',live:'En cours',paused:'Pause du formateur',ended:'Séance terminée'}
export default function Classroom({id}){
 const [retry,again]=useState(0)
 const [d,set]=useState(null),[notice,note]=useState(''),[error,warn]=useState('')
 const [media,streams]=useState({}),[status,states]=useState({}),[chat,messages]=useState([])
 const [local,preview]=useState(null),[mic,mute]=useState(false),[busy,wait]=useState(false)
 const tab=useRef(null),mesh=useRef(null),tracks=useRef({}),active=useRef(false),sequence=useRef(0)
 const log=(from,text)=>messages(old=>[...old.slice(-49),{from,text}])
 const call=(op,extra={})=>request('classroom',{id,tab:tab.current,op,...extra})
 function stop(){
   active.current=false
   mesh.current?.close();mesh.current=null
   Object.values(tracks.current).forEach(t=>t?.stop())
   tracks.current={}
   streams({});states({});preview(null);mute(false);messages([])
 }
 async function refresh(op){
   const number=++sequence.current
   const manual=!['view','pulse'].includes(op)
   if(manual)wait(true)
   try{
     const data=await call(op)
     if(number!==sequence.current)return
     if(!data.joined)stop()
     else{
       active.current=true
       mesh.current??=network(data.uid,(target,description)=>call('signal',{target,description}),
         (key,s)=>streams(old=>({...old,[key]:s})),log,
         (key,v)=>states(old=>({...old,[key]:v})))
       mesh.current.sync(data.peers,data.signals)
     }
     set(data);warn('')
     if(manual)note('')
   }catch(e){
     if(number!==sequence.current)return
     if(['401','403','412'].includes(e.message)){
       stop();set(null)
       warn(e.message==='412'?'Cette séance est ouverte ailleurs. Rechargez pour reprendre.':'Séance inaccessible. Vérifiez votre inscription et votre connexion.')
     }else {again(v=>v+1);warn('Synchronisation interrompue. Vérifiez le réseau et les horaires. Le temps hors connexion est exclu.')}
   }finally{if(manual)wait(false)}
 }
 useEffect(()=>{
   tab.current=crypto.randomUUID()
   refresh('view')
   function exit(){
     sequence.current++
     if(active.current)call('leave').catch(()=>{})
     stop()
   }
   window.addEventListener('pagehide',exit)
   return ()=>{window.removeEventListener('pagehide',exit);exit()}
 },[id])
 useEffect(()=>{
   if(!d||busy||d.phase==='ended')return
   const t=setTimeout(()=>refresh(active.current?'pulse':'view'),d.joined?(d.peers.some(p=>p.id!==d.uid&&!status[p.id])?2500:5000):15000)
   return ()=>clearTimeout(t)
 },[d,busy,error,retry])
 async function toggle(kind,screen=false){
   const link=mesh.current
   if(!link)return
   const old=tracks.current[kind]
   let track=null
   try{
     if(!old||screen){
       const stream=screen?await navigator.mediaDevices.getDisplayMedia({video:true,audio:false}):
        await navigator.mediaDevices.getUserMedia(kind==='audio'?{audio:true}:{video:{width:{ideal:640},height:{ideal:360}}})
       track=stream.getTracks()[0]
       if(mesh.current!==link){track.stop();return}
       track.onended=()=>{if(tracks.current[kind]===track)toggle(kind)}
     }
     await link.track(kind,track)
     old?.stop();tracks.current[kind]=track
     if(kind==='audio')mute(!!track)
     else preview(track?new MediaStream([track]):null)
     note('')
   }catch{track?.stop();note('Périphérique indisponible ou autorisation refusée. Vérifiez les permissions du navigateur.')}
 }
 const failed=Object.values(status).includes('failed')
 return <div className="container classroom">
 <a href="/planning">← Planning</a>
 {error&&<p role="alert" className="box">{error} <button className="retry" onClick={()=>refresh(active.current?'pulse':'view')}>Réessayer</button></p>}
 {!d&&!error&&<p>Ouverture de la classe…</p>}
 {d&&<>
 <p className="kicker">{d.name} · {date(d.start)} · {clock(d.start)} – {clock(d.end)} (Paris)</p>
 <h1>{courses.find(p=>p.id===d.activity)?.title||d.activity}</h1>
 <p><a target="_blank" rel="noopener" href={'/lecon/'+d.activity}>Ouvrir le support de cours ↗</a></p>
 {!!d.breaks.length&&<p>Pauses prévues · {d.breaks.map(([a,b])=>minute(a)+' – '+minute(b)).join(' / ')}</p>}
 <div className="box"><strong>{d.phase==='live'&&!d.scheduled&&d.now>=d.start?'Pause prévue':phases[d.phase]}</strong> · Durée de cours constatée {lengthOf(d.actual)} / {lengthOf(d.planned)}
 {d.joined&&(d.phase==='paused'||(d.phase==='live'&&!d.scheduled&&d.now>=d.start))&&<p>Le décompte est suspendu. Votre micro, votre caméra et le partage d’écran restent dans leur état actuel.</p>}
 {d.joined&&d.phase==='live'&&!d.peers.some(p=>p.host)&&<p>En attente du retour du formateur.</p>}</div>
 {!d.joined&&d.phase!=='ended'&&<>
 <p>La salle ouvre 15 minutes avant le cours. L’entrée et la sortie sont enregistrées. Caméra et micro sont désactivés à l’arrivée. La vidéo directe entre navigateurs peut révéler votre adresse réseau aux autres participants.</p>
 <button className="btn" disabled={!d.canJoin||busy} onClick={()=>refresh('join')}>Rejoindre la classe</button>
 </>}
 {d.joined&&<>
 {d.host&&<div className="controls">
 {d.phase==='waiting'&&<button disabled={busy} className="btn" onClick={()=>refresh('start')}>Démarrer le cours</button>}
 {d.phase==='live'&&<button disabled={busy} className="btn" onClick={()=>refresh('pause')}>Mettre en pause</button>}
 {d.phase==='paused'&&<button disabled={busy} className="btn" onClick={()=>refresh('resume')}>Reprendre</button>}
 {d.phase!=='waiting'&&<button disabled={busy} onClick={()=>{if(confirm('Terminer définitivement la séance pour tous ?'))refresh('finish')}}>Terminer pour tous</button>}
 </div>}
 <div className="videos">
 <Video local label={d.host?'Formateur':'Élève'} stream={local}/>
 {d.peers.filter(p=>p.id!==d.uid).map(p=><Video key={p.tab} label={p.label} stream={media[p.id]} status={status[p.id]}/>)}
 </div>
 <div className="controls">
 <button onClick={()=>toggle('audio')}>{mic?'Couper le micro':'Activer le micro'}</button>
 <button onClick={()=>toggle('video')}>{local?'Arrêter la vidéo':'Activer la caméra'}</button>
 {d.host&&<button onClick={()=>toggle('video',true)}>Partager mon écran</button>}
 <button disabled={busy} onClick={()=>{stop();set({...d,joined:false});refresh('leave')}}>Quitter la salle</button>
 </div>
 {failed&&<p className="box">Une connexion directe a échoué. Quittez la salle et revenez ou essayez un autre réseau.</p>}
 {notice&&<p role="status">{notice}</p>}
 <div className="unit"><h2>Discussion en direct</h2>
 <p className="small">Les messages sont transmis aux participants connectés. Aucun historique après la sortie.</p>
 <div aria-live="polite">{chat.map((m,i)=><p key={i}><strong>{m.from}</strong> · {m.text}</p>)}</div>
 <form className="controls" onSubmit={e=>{e.preventDefault();const input=e.target.elements.message;const value=input.value.trim();if(!value)return;if(mesh.current?.chat(value)){log('Moi',value);input.value='';note('')}else note('Aucun autre participant connecté au chat.') }}>
 <input aria-label="Message" name="message" maxLength="600" placeholder="Votre message" required/><button className="btn">Envoyer</button></form></div>
 </>}
 {!d.host&&<Library slot={id}/>}
 <h2>{d.host?'Feuille de présence':'Ma présence'}</h2>
 <p className="small">Temps de connexion constaté pendant le cours avec le formateur, hors pauses. Ce relevé technique ne certifie pas la participation. Une coupure non signalée est détectée après 22 secondes.</p>
 {d.report.map((p,i)=><details className="unit" key={i}><summary>{p.name} · {p.online?'En salle':p.times.length?'Hors salle':'Aucune connexion'} · {lengthOf(p.ms)}</summary>
 {p.times.map(([a,b],n)=><p key={n}>Entrée {clock(a)} · {p.online&&n===p.times.length-1?'Dernier signal':'Sortie ou dernier signal'} {clock(b)}</p>)}</details>)}
 {!d.report.length&&<p>Aucun élève inscrit.</p>}
 {d.host&&<button className="btn" onClick={()=>download(d,id)}>Télécharger le relevé CSV</button>}
 </>}
 <Studio id={id} d={d} tracks={tracks} connected={!error}/>
 </div>
}
