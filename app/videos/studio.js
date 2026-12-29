'use client'
import {useEffect,useRef,useState} from 'react'
import {Library,Publish} from './library'
import courses from '../../data/index.json'

export default function Studio({id,d,tracks,connected}){
 const [clips,set]=useState([]),[error,note]=useState(''),[running,toggle]=useState(false)
 const [version,update]=useState(0)
 const current=useRef(),counter=useRef(0),mode=useRef('off')
 const title=courses.find(p=>p.id===d?.activity)?.title||'Séance'
 const allowed=d?.joined&&connected&&d.phase==='live'&&d.scheduled
 const feed=d?.host&&d?.joined
 function stop(){
   mode.current='off'
   toggle(false)
   if(current.current&&current.current.state!=='inactive')current.current.stop()
 }
 function segment(){
   const {audio,video}=tracks.current
   const mime=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>window.MediaRecorder?.isTypeSupported(t))
   if(!mime||!video||!audio||[audio,video].some(t=>t.readyState!=='live')){
     stop();note('Activez le micro et la caméra ou le partage d’écran dans un navigateur compatible.');return
   }
   const parts=[]
   let size=0
   try{
     const recorder=new MediaRecorder(new MediaStream([video,audio]),{mimeType:mime,videoBitsPerSecond:800000,audioBitsPerSecond:64000})
     current.current=recorder
     const index=++counter.current
     const changed=()=>{
       if(current.current===recorder){stop();note('Source interrompue. Relancez l’enregistrement si nécessaire.')}
     }
     audio.addEventListener('ended',changed);video.addEventListener('ended',changed)
     recorder.ondataavailable=({data})=>{
       if(!data.size)return
       parts.push(data);size+=data.size
       if((size>38*1048576||parts.length>=240)&&recorder.state==='recording')recorder.stop()
     }
     recorder.onerror=()=>{stop();note('Enregistrement interrompu. Vérifiez le dernier chapitre.')}
     recorder.onstop=()=>{
       audio.removeEventListener('ended',changed);video.removeEventListener('ended',changed)
       if(!size){stop();note('Aucune donnée reçue. Vérifiez le micro et la caméra avant de réessayer.')}
       if(size){
         const file=new Blob(parts,{type:mime.split(';')[0]})
         set(old=>[...old,{file,index,key:crypto.randomUUID()}])
       }
       if(current.current===recorder&&mode.current==='on')segment()
     }
     recorder.start(1000)
     toggle(true)
     note('')
   }catch{stop();note('Enregistrement indisponible. Vous pouvez importer un fichier vidéo.')}
 }
 useEffect(()=>{
   if(!running)return
   const rec=current.current
   if(!feed||rec?.stream.getTracks().some(t=>t.readyState!=='live'||![tracks.current.audio,tracks.current.video].includes(t))){
     stop();return
   }
   if(!allowed&&rec?.state==='recording')rec.pause()
   if(allowed&&rec?.state==='paused')rec.resume()
 },[d,running,allowed,feed])
 useEffect(()=>{
   if(!running&&!clips.length)return
   function warn(e){e.preventDefault();e.returnValue=''}
   window.addEventListener('beforeunload',warn)
   return ()=>window.removeEventListener('beforeunload',warn)
 },[running,clips.length])
 useEffect(()=>()=>{mode.current='off';if(current.current?.state==='recording'||current.current?.state==='paused')current.current.stop()},[])
 if(!d?.host&&!clips.length)return null
 return <section className="studio">
 {feed&&<div className="unit">
 <h3>Enregistrement du formateur</h3>
 <p>Seuls votre micro et votre vidéo ou écran partagé sont enregistrés. Pour éviter de filmer les élèves, partagez uniquement la fenêtre du support. Prévenez la classe avant de démarrer.</p>
 {running?<><strong role="status">{allowed?'● Enregistrement en cours':'Enregistrement en pause'}</strong> <button className="btn" onClick={stop}>Arrêter l’enregistrement</button></>:
 <button className="btn" disabled={!allowed} onClick={()=>{mode.current='on';segment()}}>Enregistrer mon cours</button>}
 <p className="small">Disponible pendant le cours, hors pauses. Arrêtez l’enregistrement avant de changer de caméra ou de partage. Les chapitres sont découpés toutes les 4 minutes environ.</p>
 </div>}
 {error&&<p role="alert">{error}</p>}
 {(running||!!clips.length)&&<div className="box">Gardez cette page ouverte. Publiez ou téléchargez chaque chapitre avant de partir. Les fichiers non publiés sont temporaires.</div>}
 {clips.map(c=><details open className="unit" key={c.key}><summary>{c.file.name||'Chapitre '+c.index} · À vérifier</summary>
 <Publish file={c.file} slot={id} activity={d?.activity} title={title.slice(0,93)+' · Chapitre '+String(c.index).padStart(2,'0')} done={()=>{set(old=>old.filter(x=>x.key!==c.key));update(v=>v+1)}}/>
 <button className="retry" onClick={()=>{if(confirm('Retirer ce chapitre non publié ?'))set(old=>old.filter(x=>x.key!==c.key))}}>Retirer ce chapitre</button>
 </details>)}
 {d?.host&&<label>Importer un replay pour {d.name} · MP4 ou WebM, 48 Mo maximum
 <input type="file" accept="video/mp4,video/webm" onChange={e=>{
   const file=e.target.files[0]
   if(file)set(old=>[...old,{file,index:++counter.current,key:crypto.randomUUID()}])
   e.target.value=''
 }}/></label>}
 {d?.host&&<Library slot={id} version={version}/>}
 </section>
}
