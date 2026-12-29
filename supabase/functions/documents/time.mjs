// All timestamps are server milliseconds. Intervals are disjoint within each list.
export function timetable(slot, now) {
 const base=Date.parse(slot.day+'T00:00:00Z')
 const fmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 function instant(min) {
   const utc=base+min*60000
   const ref=utc-3600000
   const [h,m]=fmt.format(ref).split(':').map(Number)
   const result=ref+(min-h*60-m)*60000
   return result
 }
 const start=instant(slot.first_min), end=instant(slot.last_min)
 const spans=[]
 let from=start
 for(const [a,b] of slot.breaks){spans.push([from,instant(a)]);from=instant(b)}
 spans.push([from,end])
 return {start,end,spans,planned:sum(spans),scheduled:spans.some(([a,b])=>now>=a&&now<b)}
}
export function sum(spans){return spans.reduce((s,[a,b])=>s+Math.max(0,b-a),0)}
export function overlap(left,right){
 const out=[]
 for(const [a,b] of left)for(const [x,y] of right){
   if(a<y&&x<b)out.push([Math.max(a,x),Math.min(b,y)])
 }
 return out
}
export function online(p,now){return !!p?.tab&&now-p.last<=22000}
export function tick(p,op,tab,now){
 if(op!=='join'&&p.tab!==tab)return false
 if(online(p,now))p.times[p.times.length-1][1]=now
 else p.times.push([now,now])
 p.tab=op==='leave'?null:tab
 p.last=now
 return true
}
export function counted(state,plan,now){
 const live=state.windows.map(([a,b])=>[a,b??now])
 const staff=Object.values(state.people).filter(p=>p.host).flatMap(p=>p.times).sort((a,b)=>a[0]-b[0])
 const merged=[]
 for(const [a,b] of staff){
   const prev=merged.at(-1)
   if(prev&&prev[1]>=a)prev[1]=Math.max(prev[1],b)
   else merged.push([a,b])
 }
 return overlap(overlap(plan.spans,live),merged)
}
