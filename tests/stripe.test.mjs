import assert from 'node:assert/strict'
import {test} from 'node:test'
import Stripe from 'stripe'
import {configuration,makeTest,eventRow} from '../supabase/functions/stripe-test/core.mjs'
const id='00000000-0000-4000-8000-000000000001'
const order={id,service:'training',price:'price_test',kind:'once'}
const env={STRIPE_SANDBOX_ENABLED:'true',STRIPE_TEST_KEY:'rk_test_stub',STRIPE_TRAINING_ONCE:'price_test'}
const origin='https://example.com'
function mock(monthly=false){
 const calls=[]
 function create(label){return async (params,opts)=>{
   calls.push({label,params,key:opts.idempotencyKey})
   return {id:label,url:'https://example.com/test',status:'open'}
 }}
 return {calls,prices:{retrieve:async id=>({id,currency:'eur',unit_amount:123,active:true,livemode:false,recurring:monthly?{interval:'month',interval_count:1}:null})},customers:{create:create('customer')},checkout:{sessions:{create:create('checkout')}},invoices:{create:create('draft')},invoiceItems:{create:create('item')}}
}
test('Only restricted sandbox credentials and allowlisted price slots',()=>{
 assert.equal(configuration(env,'training','once'),order.price)
 for(const change of [{STRIPE_SANDBOX_ENABLED:'false'},{STRIPE_TEST_KEY:'rk_live_stub'},{STRIPE_TEST_KEY:'pk_test_stub'},{STRIPE_TRAINING_ONCE:''}]){
  assert.throws(()=>configuration({...env,...change},'training','once'))
 }
 assert.throws(()=>configuration(env,'training','monthly'))
 assert.throws(()=>configuration(env,'bad','once'))
})
for(const kind of ['once','monthly','invoice']){
 test(kind+' uses a trusted price, no tax, stable retry keys and fictional customer',async()=>{
   const s=mock(kind==='monthly'),saved={}
   const run=()=>makeTest(s,{...order,kind},origin,async v=>Object.assign(saved,v))
   await run()
   const count=s.calls.length
   assert.equal(s.calls[0].params.email,undefined)
   assert.equal(s.calls[1].params.automatic_tax.enabled,false)
   if(kind==='invoice'){
     assert.equal(s.calls[1].params.auto_advance,false)
     assert.equal(s.calls[2].params.invoice,'draft')
     assert.equal(s.calls[2].params.pricing.price,order.price)
     assert.equal(saved.stripe_object,'draft')
   }else{
     const p=s.calls[1].params
     assert.equal(p.ui_mode,'hosted_page')
     assert.equal(p.origin_context,'web')
     assert.equal(p.line_items[0].price,order.price)
     assert.equal(p.mode,kind==='monthly'?'subscription':'payment')
     assert.equal(saved.stripe_object,'checkout')
   }
   await run()
   assert.deepEqual(s.calls.slice(0,count),s.calls.slice(count))
 })
}
test('Incorrect billing frequency aborts before any writes',async()=>{
 const s=mock(true)
 await assert.rejects(makeTest(s,order,origin,()=>{}))
 assert.equal(s.calls.length,0)
})
test('Signed Stripe payloads only, no payment implied by redirect or incomplete checkout',async()=>{
 const stripe=new Stripe('rk_test_stub')
 const event={id:'evt_fixture',type:'checkout.session.completed',created:123,livemode:false,data:{object:{id:'cs_test_fixture',payment_status:'unpaid',metadata:{academy_test:id}}}}
 const payload=JSON.stringify(event),secret='whsec_local_fixture'
 const header=stripe.webhooks.generateTestHeaderString({payload,secret})
 const verified=await stripe.webhooks.constructEventAsync(payload,header,secret)
 assert.equal(eventRow(verified).state,'pending')
 await assert.rejects(stripe.webhooks.constructEventAsync(payload+' ',header,secret))
 await assert.rejects(stripe.webhooks.constructEventAsync(payload,'',secret))
 assert.equal(eventRow({...event,livemode:true}),null)
 event.data.object.payment_status='paid'
 assert.equal(eventRow(event).state,'paid')
 assert.equal(eventRow({...event,type:'customer.created'}),null)
 assert.equal(eventRow({...event,type:'invoice.payment_failed'}).state,'failed')
 assert.equal(eventRow({...event,type:'invoice.paid'}).state,'paid')
 assert.equal(eventRow({...event,type:'invoice.paid',data:{object:{id:'i',parent:{subscription_details:{metadata:{academy_test:id}}}}}}).test_id,id)
})
