import {owner,admin} from '../../lib/session';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).end();
 try{
 if(!admin(req)||!await owner(req))return res.status(403).json({error:'Owner access required.'});
 const page=Math.max(1,parseInt(req.query.page,10)||1), key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const r=await fetch(process.env.SUPABASE_URL+'/auth/v1/admin/users?page='+page+'&per_page=25',{headers:{apikey:key,Authorization:'Bearer '+key}});
 if(!r.ok)throw Error();
 const b=await r.json();
 res.json({users:b.users.map(u=>({email:u.email,joined:u.created_at,last:u.last_sign_in_at})),next:b.users.length===25});
 }catch{res.status(503).json({error:'Could not load accounts.'})}
}
