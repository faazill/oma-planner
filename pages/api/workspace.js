import {mutate} from '../../lib/store';
import {readCloud} from '../../lib/cloud';
export default async function handler(req,res){
  const mode=req.query.mode==='live'?'live':'demo';
  res.setHeader('Cache-Control','no-store');
  try{
    if(req.method==='GET')return res.json(await readCloud(mode));
    if(req.method==='POST'){
      if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).json({error:'JSON required.'});
      if((req.body?.action!=='tool' || req.body?.tool?.id) && (!process.env.OMA_ADMIN_TOKEN || req.headers['x-admin-token']!==process.env.OMA_ADMIN_TOKEN))return res.status(403).json({error:'Admin token required.'});
      if(req.body?.action==='unlock')return res.json({ok:true});
      return res.json(await mutate(mode,req.body));
    }
    res.setHeader('Allow','GET, POST');res.status(405).end();
  }catch(e){res.status(e.status||500).json({error:e.status?e.message:'Cloud database unavailable. Check Supabase credentials and apply database/schema.sql.'})}
}
