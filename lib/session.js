export async function owner(req){
 const token=req.cookies.oma_session;
 if(!token)return null;
 const r=await fetch(process.env.SUPABASE_URL+'/auth/v1/user',{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+token},cache:'no-store'});
 if(!r.ok)return null;
 return (await r.json()).id;
}
export function admin(req){return Boolean(process.env.OMA_ADMIN_TOKEN && req.headers['x-admin-token']===process.env.OMA_ADMIN_TOKEN)}
