import Stripe from 'npm:stripe@23.4.0'
import {createClient} from 'npm:@supabase/supabase-js@2'
import {configuration,makeTest,eventRow} from './core.mjs'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(status:number)=>reply({},status)
const cryptoProvider=Stripe.createSubtleCryptoProvider()
Deno.serve(async req=>{
 try{
  const env=Deno.env.toObject()
  if(req.method!=='POST'||env.STRIPE_SANDBOX_ENABLED!=='true'||!/^rk_test_[A-Za-z0-9]+$/.test(env.STRIPE_TEST_KEY||'')||!env.STRIPE_TEST_WEBHOOK_SECRET?.startsWith('whsec_'))return fail(404)
  const stripe=new Stripe(env.STRIPE_TEST_KEY,{httpClient:Stripe.createFetchHttpClient(),maxNetworkRetries:2})
  const db=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
  const orders=()=>db.from('academy_stripe_tests')
  const signature=req.headers.get('stripe-signature')
  if(signature){
   let event
   try{event=await stripe.webhooks.constructEventAsync(await req.text(),signature,env.STRIPE_TEST_WEBHOOK_SECRET,300,cryptoProvider)}
   catch{return fail(400)}
   const row=eventRow(event)
   if(!row)return reply({ignored:true})
   const {data:order,error}=await orders().select('customer').eq('id',row.test_id).maybeSingle()
   if(error)return fail(500)
   const obj=event.data.object as {customer?:string}
   if(!order||!order.customer||obj.customer!==order.customer)return reply({ignored:true})
   const result=await db.from('academy_stripe_test_events').upsert(row,{onConflict:'id',ignoreDuplicates:true})
   return result.error?fail(500):reply({ok:true})
  }
  const {token,op,kind,service,id}=await req.json()
  if(!token)return fail(401)
  const {data:{user}}=await db.auth.getUser(token)
  if(!user)return fail(401)
  const {data:me}=await db.from('members').select('role').eq('id',user.id).eq('active',true).single()
  if(me?.role!=='admin')return fail(403)
  if(op==='list'){
    const {data,error}=await orders().select('id,service,kind,created_at,stripe_object,academy_stripe_test_events(occurred,kind,state)').eq('actor',user.id).order('created_at',{ascending:false}).limit(30)
    return error?fail(500):reply(data)
  }
  if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))return fail(400)
  const lookup=async()=>await orders().select().eq('actor',user.id).eq('id',id).maybeSingle()
  if(op==='portal'){
    const {data:o}=await lookup()
    if(!o?.customer||o.kind!=='monthly'||!o.stripe_object)return fail(404)
    const session=await stripe.billingPortal.sessions.create({customer:o.customer,return_url:new URL('/stripe-test',env.ACADEMY_ORIGIN).href})
    return reply({portal:session.url})
  }
  if(op!=='create')return fail(400)
  const price=configuration(env,service,kind)
  const {error}=await orders().insert({id,actor:user.id,kind,service,price})
  if(error&&error.code!=='23505')return fail(500)
  const {data:order}=await lookup()
  if(!order||order.kind!==kind||order.service!==service||order.price!==price)return fail(409)
  if(!order.stripe_object&&Date.now()-Date.parse(order.created_at)>23*3600000)return fail(409)
  const result=await makeTest(stripe,order,env.ACADEMY_ORIGIN,async(fields:Record<string,string>)=>{
    const {error}=await orders().update(fields).eq('actor',user.id).eq('id',id).select('id').single()
    if(error)throw Error('storage')
  })
  return reply(result)
 }catch(e){return reply({error:e instanceof Error&&['invalid_price','no_price'].includes(e.message)?'price':'configuration'},422)}
})
