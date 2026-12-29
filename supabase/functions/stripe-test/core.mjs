const types = {training:'Formation professionnelle pour adultes',coaching:'Accompagnement à la création d’applications et de SaaS'}
export function configuration(env,service,kind){
 if(env.STRIPE_SANDBOX_ENABLED!=='true'||!/^rk_test_[A-Za-z0-9]+$/.test(env.STRIPE_TEST_KEY||''))throw Error('disabled')
 if(!Object.hasOwn(types,service)||!['once','monthly','invoice'].includes(kind))throw Error('invalid')
 const price=env['STRIPE_'+service.toUpperCase()+'_'+(kind==='monthly'?'MONTHLY':'ONCE')]
 if(!/^price_[A-Za-z0-9]+$/.test(price||''))throw Error('no_price')
 return price
}
export function checkPrice(price,order){
 if(price.id!==order.price||price.livemode!==false||!price.active||price.currency!=='eur'||!(price.unit_amount>0)||
    (order.kind==='monthly'?price.recurring?.interval!=='month'||price.recurring.interval_count!==1:price.recurring!=null))
   throw Error('invalid_price')
}
export async function makeTest(stripe,order,origin,persist){
 const {id,service,kind,price}=order
 const metadata={academy_test:id,service}
 const key=step=>({idempotencyKey:'6success-test:'+id+':'+step})
 const url=new URL(origin)
 if(url.protocol!=='https:'&&url.hostname!=='localhost')throw Error('origin')
 const back=url.origin+'/stripe-test'
 if(order.stripe_object){
   if(kind==='invoice')return {invoice:order.stripe_object}
   const previous=await stripe.checkout.sessions.retrieve(order.stripe_object)
   return {checkout:previous.url,status:previous.status}
 }
 checkPrice(await stripe.prices.retrieve(price),order)
 let customer=order.customer
 if(!customer){
   const created=await stripe.customers.create({name:'6Success · Client de démonstration',metadata},key('customer'))
   customer=created.id
   await persist({customer})
 }
 const automatic_tax={enabled:false}
 if(kind==='invoice'){
   const invoice=await stripe.invoices.create({customer,metadata,collection_method:'send_invoice',days_until_due:30,
     auto_advance:false,automatic_tax,pending_invoice_items_behavior:'exclude',description:types[service]},key('draft'))
   await stripe.invoiceItems.create({customer,invoice:invoice.id,pricing:{price},quantity:1,description:types[service],metadata},key('item'))
   await persist({stripe_object:invoice.id})
   return {invoice:invoice.id}
 }
 const monthly=kind==='monthly'
 const session=await stripe.checkout.sessions.create({
   customer,mode:monthly?'subscription':'payment',line_items:[{price,quantity:1}],
   ui_mode:'hosted_page',origin_context:'web',integration_identifier:'hosted_web_0001',
   success_url:back+'?retour=termine',cancel_url:back+'?retour=annule',
   client_reference_id:id,metadata,automatic_tax,billing_address_collection:'required',
   tax_id_collection:{enabled:true},customer_update:{name:'auto',address:'auto'},
   ...(monthly?{subscription_data:{metadata}}:{payment_intent_data:{metadata},invoice_creation:{enabled:true,invoice_data:{metadata}}})
 },key('checkout'))
 await persist({stripe_object:session.id})
 return {checkout:session.url,status:session.status}
}
export function eventRow(event){
 if(event.livemode!==false)return null
 const obj=event.data.object
 const test_id=obj.metadata?.academy_test||obj.parent?.subscription_details?.metadata?.academy_test
 if(!/^[a-f0-9-]{36}$/i.test(test_id||''))return null
 let state
 switch(event.type){
  case 'checkout.session.completed':
  case 'checkout.session.async_payment_succeeded':
   state=obj.payment_status==='paid'?'paid':'pending';break
  case 'checkout.session.async_payment_failed':state='failed';break
  case 'checkout.session.expired':state='expired';break
  case 'invoice.paid':state='paid';break
  case 'invoice.payment_failed':state='failed';break
  case 'invoice.voided':state='void';break
  case 'customer.subscription.updated':
  case 'customer.subscription.created':
  case 'customer.subscription.deleted':state=obj.status;break
  default:return null
 }
 return {id:event.id,test_id,kind:event.type,object_id:obj.id,occurred:event.created,state}
}
