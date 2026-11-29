import {owner,admin} from '../../lib/session';
import {applyResearch,validate} from '../../lib/research';
import {instructions} from '../../lib/analyst';
import {plan} from '../../lib/planner.mjs';
import demo from '../../config/demo.json';
import models from '../../config/models.json';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 try{if(!admin(req)||!await owner(req))return res.status(403).json({error:'Owner access required.'});
 const b=req.body?.draft;if(req.method!=='POST'||!validate(b))return res.status(400).json({error:'Check the draft first.'});
 const state=applyResearch({...demo,models:models.models},b),result=plan(state,state.models);
 const question='Why did you choose this setup for our support chatbot?';
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+b.model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},signal:AbortSignal.timeout(40000),body:JSON.stringify({systemInstruction:{parts:[{text:instructions(b,state.company)}]},contents:[{role:'user',parts:[{text:JSON.stringify({question,company:state.company,budget:state.budget,rows:result.rows.map(r=>({tool:r.tool,model:r.pick.name,cost:r.pick.cost})),errors:result.errors})}]}]})});
 if(!r.ok)throw Error();const reply=(await r.json()).candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('');if(!reply)throw Error();
 res.json({question,reply,first:state.script[0].question})}catch{res.status(503).json({error:'Sample unavailable. Check the API key, model and quota.'})}
}
