export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 const cookie=(v,age)=>res.setHeader('Set-Cookie','oma_session='+encodeURIComponent(v)+'; HttpOnly; Path=/; SameSite=Lax; Max-Age='+age+(process.env.NODE_ENV==='production'?'; Secure':''));
 if(req.method==='DELETE'){cookie('',0);return res.json({ok:true})}
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(405).end();
 const {email,password,signup}=req.body||{};
 if(typeof email!=='string'||typeof password!=='string')return res.status(400).json({error:'Enter your email and password.'});
 try{const r=await fetch(process.env.SUPABASE_URL+'/auth/v1/'+(signup?'signup':'token?grant_type=password'),{method:'POST',headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password})});
 const b=await r.json();if(!r.ok)return res.status(400).json({error:b.msg||b.error_description||'Check your details and try again.'});
 if(b.access_token)cookie(b.access_token,Math.floor(b.expires_in||3600));
 res.json({signedIn:!!b.access_token})}catch{return res.status(503).json({error:'Sign-in service unavailable.'})}
}
