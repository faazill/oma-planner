import {admin,owner} from '../../lib/session';
import {request} from '../../lib/cloud';
import {research,validate} from '../../lib/research';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!admin(req)||!await owner(req))return res.status(403).json({error:'Owner access required.'});
 try{const row=await research();
 if(req.method==='GET')return res.json(row);
 if(req.method!=='POST'||!validate(req.body.draft))return res.status(400).json({error:'Check research inputs.'});
 const {draft,publish,revision}=req.body;
 const history=row.payload.history||[];
 const rollback=req.body.rollback;
 const restored=rollback==null?null:history.find(v=>v.version===rollback);
 if(rollback!=null&&!restored)return res.status(400).json({error:'Unknown version.'});
 const updated=restored?.brain||draft;
 const payload={draft:updated,published:publish||restored?updated:row.payload.published,history:publish||restored?[...history,{version:row.revision,date:new Date().toISOString(),brain:row.payload.published}].slice(-25):history};
 if(revision!==row.revision)return res.status(409).json({error:'Reload to get the latest revision.'});
 const body={mode:'research',revision:revision+1,payload};
 const result=await request(revision?'mode=eq.research&revision=eq.'+revision:'on_conflict=mode',{method:revision?'PATCH':'POST',body:JSON.stringify(body)});
 if(!result.length)return res.status(409).json({error:'Concurrent update. Reload this page.'});res.json(body)
 }catch{return res.status(503).json({error:'Research storage unavailable.'})}
}
