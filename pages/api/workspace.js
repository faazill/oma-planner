import {owner,admin} from '../../lib/session';
import {research,applyResearch} from '../../lib/research';
import {mutate} from '../../lib/store';
import {readCloud} from '../../lib/cloud';
export default async function handler(req,res){
  const user=await owner(req);if(!user)return res.status(401).json({error:'Sign in again.'});
  const mode=user+':'+(req.query.mode==='live'?'live':'demo');
  const present=async state=>applyResearch(state,(await research()).payload.published);
  res.setHeader('Cache-Control','no-store');
  try{
    if(req.method==='GET')return res.json(await present(await readCloud(mode)));
    if(req.method==='POST'){
      if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).json({error:'JSON required.'});
      if((['admin','unlock'].includes(req.body?.action)) && (!process.env.OMA_ADMIN_TOKEN || req.headers['x-admin-token']!==process.env.OMA_ADMIN_TOKEN))return res.status(403).json({error:'Admin token required.'});
      if(req.body?.action==='unlock')return res.json({ok:true});
      return res.json(await present(await mutate(mode,req.body)));
    }
    res.setHeader('Allow','GET, POST');res.status(405).end();
  }catch(e){res.status(e.status||500).json({error:e.status?e.message:'Cloud database unavailable. Check Supabase credentials and apply database/schema.sql.'})}
}
