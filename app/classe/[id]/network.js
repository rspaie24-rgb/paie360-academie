// One peer connection per participant, with a fixed initiator to prevent offer collisions.
export function network(uid,send,onMedia,onText,onStatus){
 const links=new Map()
 let audio=null,video=null,closed=false
 function channel(link,c){
   link.chat=c
   c.onmessage=e=>{if(typeof e.data==='string'&&e.data.length<=600)onText(link.peer.label,e.data)}
 }
 async function publish(link,desc){
   const pc=link.pc
   await pc.setLocalDescription(desc)
   if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
     const done=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timeout);resolve()}}
     const timeout=setTimeout(resolve,4500)
     pc.addEventListener('icegatheringstatechange',done)
     done()
   })
   if(!closed&&links.get(link.peer.id)===link)await send(link.peer.id,pc.localDescription.toJSON())
 }
 function add(peer){
   const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
   const stream=new MediaStream()
   const link={pc,peer,stream}
   links.set(peer.id,link)
   pc.ontrack=({track})=>{stream.addTrack(track);onMedia(peer.id,stream)}
   pc.onconnectionstatechange=()=>{if(!closed&&links.get(peer.id)===link)onStatus(peer.id,pc.connectionState)}
   if(uid<peer.id){
     link.audio=pc.addTransceiver('audio',{direction:'sendrecv'}).sender
     link.video=pc.addTransceiver('video',{direction:'sendrecv'}).sender
     channel(link,pc.createDataChannel('classe'))
     link.work=Promise.all([link.audio.replaceTrack(audio),link.video.replaceTrack(video)])
       .then(()=>pc.createOffer()).then(d=>publish(link,d)).catch(()=>onStatus(peer.id,'failed'))
   }else pc.ondatachannel=e=>channel(link,e.channel)
   return link
 }
 function remove(id){
   const link=links.get(id)
   links.delete(id)
   link.pc.close()
   if(!closed){onMedia(id,null);onStatus(id,'new')}
 }
 async function accept(link,desc){
   const pc=link.pc
   if(link.work)await link.work
   if(pc.signalingState==='closed')return
   if(desc.type==='offer'&&uid>link.peer.id){
     await pc.setRemoteDescription(desc)
     for(const t of pc.getTransceivers()){
       const kind=t.receiver.track.kind
       link[kind]=t.sender
       t.direction='sendrecv'
       await t.sender.replaceTrack(kind==='audio'?audio:video)
     }
     await publish(link,await pc.createAnswer())
   }else if(desc.type==='answer'&&pc.signalingState==='have-local-offer')await pc.setRemoteDescription(desc)
 }
 return {
   sync(peers,signals){
     for(const [id,l] of links)if(!peers.some(p=>p.id===id&&p.tab===l.peer.tab))remove(id)
     for(const peer of peers){
       if(peer.id===uid)continue
       const l=links.get(peer.id)||add(peer)
       const s=signals.find(x=>x.sender===peer.id)
       if(s&&!l.received){
         l.received=true
         accept(l,s.description).catch(()=>onStatus(peer.id,'failed'))
       }
     }
   },
   async track(kind,value){
     if(kind==='audio')audio=value
     else video=value
     await Promise.all([...links.values()].map(l=>l[kind]?.replaceTrack(value)))
   },
   chat(text){
     let sent=0
     for(const l of links.values())if(l.chat?.readyState==='open'){l.chat.send(text);sent++}
     return sent
   },
   close(){closed=true;for(const id of links.keys())remove(id)}
 }
}
