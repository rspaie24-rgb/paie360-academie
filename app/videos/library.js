'use client'
import {useEffect,useRef,useState} from 'react'
import {request} from '../account'
import courses from '../../data/index.json'

const max=48*1024*1024
const course=id=>courses.find(p=>p.id===id)
const name=p=>p.type==='Quiz'?p.group+' · Quiz':p.title
export const video=(op,fields={})=>request('videos',{op,...fields})
function usePreview(file){
 const [url,set]=useState('')
 useEffect(()=>{
   if(!file){set('');return}
   const src=URL.createObjectURL(file)
   set(src)
   return ()=>URL.revokeObjectURL(src)
 },[file])
 return url
}
export function Publish({file,activity,slot,title,done}){
 const url=usePreview(file)
 const [status,msg]=useState(''),[busy,wait]=useState(false),[saved,set]=useState(null)
 async function submit(e){
   e.preventDefault()
   const title=new FormData(e.currentTarget).get('title')
   const mime=file.type.split(';')[0]
   if(!['video/mp4','video/webm'].includes(mime)||!file.size||file.size>max){
     msg('Sélectionnez un fichier MP4 ou WebM de 48 Mo maximum.');return
   }
   wait(true)
   try{
     let id=saved
     if(!id){
       msg('Envoi en cours…')
       const result=await video('prepare',{activity,slot,title,mime})
       const transfer=await fetch(result.url,{method:'PUT',body:file,headers:{'Content-Type':mime,'x-upsert':'false','apikey':result.apikey}})
       if(!transfer.ok)throw Error()
       id=result.id;set(id)
     }
     await video('publish',{id,published:true})
     msg('Vidéo publiée.')
     done()
   }catch{msg('Publication impossible. Gardez cette page ouverte, vérifiez votre connexion et réessayez.')}
   finally{wait(false)}
 }
 return <form className="video-form" onSubmit={submit}>
 <video src={url} controls playsInline preload="metadata"/>
 <label>Titre de la vidéo<input disabled={busy||!!saved} name="title" defaultValue={title.slice(0,120)} required maxLength={120}/></label>
 <p className="small">{(file.size/1048576).toFixed(1)} Mo · {slot?'Accès réservé à cette promotion et à son encadrement.':'Accessible à tous les comptes actifs de l’Académie.'}</p>
 <label><input type="checkbox" required/> J’ai vérifié le contenu et je suis autorisé à le diffuser.</label>
 <button className="btn" disabled={busy}>{slot?'Publier le replay':'Publier la vidéo'}</button>
 <a className="retry" download={'formation.'+(file.type.includes('mp4')?'mp4':'webm')} href={url}>Télécharger</a>
 <p role="status">{status}</p>
 </form>
}
function Player({item,refresh}){
 const [url,set]=useState(''),[msg,notify]=useState('')
 async function play(){
   try{notify('');set(item.sample?'/paie/brut-net.mp4':(await video('play',{id:item.id})).url)}
   catch{notify('Lecture indisponible. Rechargez la page pour vérifier votre accès.')}
 }
 async function toggle(){
   try{
    await video('publish',{id:item.id,published:!item.published})
    set('');refresh()
   }catch{notify('Modification impossible. Réessayez.')}
 }
 return <article className="unit video-item">
 <div className="kicker">{item.slot?'Replay · '+item.group:'Vidéo de cours'} · {item.sample?'52 s · Narration et sous-titres français':new Date(item.created).toLocaleDateString('fr-FR')}{!item.published?' · Masquée':''}</div>
 <h3>{item.title}</h3>
 {url?<video key={url} src={url} controls autoPlay playsInline onError={()=>notify('Lien expiré ou format incompatible. Relancez la lecture.')}>{item.sample&&<track kind="captions" src="/paie/brut-net.vtt" srcLang="fr" label="Français"/>}</video>:null}
 <button className="btn" onClick={play}>{url?'Relancer':'Lire la vidéo'}</button>
 {item.manage&&<button className="retry" onClick={toggle}>{item.published?'Masquer':'Republier'}</button>}
 {msg&&<p role="alert">{msg}</p>}
 </article>
}
export function Library({activity,slot,version=0,admin=false}){
 const [items,set]=useState(null),[error,msg]=useState(''),[search,filter]=useState(''),[type,select]=useState('')
 const [file,pick]=useState(null),[lesson,choose]=useState('M01-L01')
 const input=useRef()
 async function refresh(){
   const sample=!slot&&(!activity||activity==='M01-L01')?[{sample:true,title:'Du brut au virement · Exemple à 2 000 €',activity:'M01-L01',id:'brut-net',published:true}]:[]
   try{set([...sample,...await video('list',{activity,slot})]);msg('')}
   catch{set(sample);msg('Impossible de charger les autres vidéos.')}
 }
 useEffect(()=>{refresh()},[activity,slot,version])
 const embedded=!!(activity||slot)
 if(embedded&&!items?.length&&!error)return null
 const visible=(items||[]).filter(v=>(!type||(type==='replay')===!!v.slot)&&
   (v.title+' '+v.group+' '+course(v.activity)?.title).toLowerCase().includes(search.trim().toLowerCase()))
 return <section className="library">
 {embedded?<h2>{slot?'Replays':'Vidéos de cette activité'}</h2>:<>
 <h1>Vidéos et replays</h1>
 {admin&&<details className="unit"><summary>Ajouter une vidéo de cours</summary>
 <p>Pour un replay réservé à une promotion, ouvrez la séance dans le planning.</p>
 <label>Associer à une activité<select disabled={!!file} value={lesson} onChange={e=>choose(e.target.value)}>
 {courses.filter(p=>p.id!=='veille').map(p=><option key={p.id} value={p.id}>{p.id} · {name(p)}</option>)}</select></label>
 <label>Fichier MP4 ou WebM · 48 Mo maximum<input ref={input} type="file" accept="video/mp4,video/webm" onChange={e=>pick(e.target.files[0])}/></label>
 {file&&<><button className="retry" onClick={()=>{pick(null);input.current.value=''}}>Changer d’activité</button>
 <Publish key={file.name+file.lastModified} file={file} title={name(course(lesson))} activity={lesson} done={()=>{pick(null);input.current.value='';filter('');select('');refresh()}}/></>}
 </details>}
 <div className="filters"><input aria-label="Recherche vidéo" placeholder="Rechercher un cours ou un replay" value={search} onChange={e=>filter(e.target.value)}/>
 <select aria-label="Type de vidéo" value={type} onChange={e=>select(e.target.value)}><option value="">Tous les contenus</option><option value="cours">Cours</option><option value="replay">Replays</option></select></div>
 </>}
 {error&&<p role="alert">{error} <button className="retry" onClick={refresh}>Réessayer</button></p>}
 {!items&&!error&&<p>Chargement…</p>}
 {items&&!visible.length&&<p>{items.length?'Aucun résultat.':'Aucune vidéo publiée pour le moment.'}</p>}
 {visible.map(item=><div key={item.id}><Player item={item} refresh={refresh}/>
 {!embedded&&<a href={'/lecon/'+item.activity}>Ouvrir le cours associé →</a>}</div>)}
 </section>
}
