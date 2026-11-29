import {owner} from '../../lib/session';
export default async function handler(req,res){
 const reply=(code,message)=>res.status(code).json({message});
 if(req.method!=='POST')return reply(405,'POST required.');
 if(!await owner(req)||!process.env.OMA_ADMIN_TOKEN||req.headers['x-admin-token']!==process.env.OMA_ADMIN_TOKEN)return reply(403,'Admin token required.');
 const model=req.body?.model;
 if(typeof model!=='string'||!/^[a-zA-Z0-9._-]{1,100}$/.test(model))return reply(400,'Invalid model ID.');
 if(!process.env.GEMINI_API_KEY)return reply(503,'Set GEMINI_API_KEY on the server.');
 try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:'Reply with OK.'}]}]}),signal:AbortSignal.timeout(30000)});
 return reply(r.ok?200:502,r.ok?'Model connection succeeded.':'Gemini returned HTTP '+r.status+'. Check model access, key and quota.');
 }catch{return reply(502,'Gemini request failed.')}
}
