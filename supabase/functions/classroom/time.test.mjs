import assert from 'node:assert/strict'
import {timetable,overlap,sum,counted,tick} from './time.mjs'
for(const [day,hour] of [['2027-01-11',8],['2027-07-12',7]]){
 const plan=timetable({day,first_min:540,last_min:1050,breaks:[[630,645],[735,795],[915,930]]},0)
 const minute=60000
 const t=n=>plan.start+n*minute
 assert.equal(new Date(t(0)).getUTCHours(),hour)
 assert.equal(plan.planned,420*minute)
 const state={windows:[[t(-5),t(30)],[t(40),t(540)]],people:{one:{host:true,times:[[t(0),t(510)]]},two:{host:true,times:[[t(10),t(500)]]}}}
 const live=counted(state,plan,t(540))
 assert.equal(sum(live),410*minute)
 assert.equal(sum(overlap([[t(15),t(60)],[t(70),t(510)]],live)),385*minute)
 const p={times:[]}
 tick(p,'join','a',t(0))
 tick(p,'pulse','a',t(0)+5000)
 tick(p,'pulse','a',t(1))
 tick(p,'join','b',t(1)+5000)
 assert.equal(tick(p,'leave','a',t(1)+6000),false)
 tick(p,'leave','b',t(1)+10000)
 assert.equal(sum(p.times),15000)
 assert.equal(p.times.length,2)
}
console.log('Durations and reconnects OK')
