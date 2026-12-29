export const base='https://krfhwpikbjghxhxdrtbh.supabase.co'
export const headers={apikey:'sb_publishable_uh5VYTxXykL5ppBooeVHRg_mJCkGSll','Content-Type':'application/json'}
export async function post(path,body,token){
 return fetch(base+path,{method:'POST',cache:'no-store',headers:token?{...headers,Authorization:'Bearer '+token}:headers,body:JSON.stringify(body)})
}
export const call=(action,token,fields={})=>post('/functions/v1/academy',{...fields,action,token})
export function session(jar,s){
 const opts={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'}
 jar.set('academy_access',s.access_token,{...opts,maxAge:s.expires_in-90})
 jar.set('academy_refresh',s.refresh_token,{...opts,maxAge:604800})
}
