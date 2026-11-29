const reject=message=>{throw Object.assign(Error(message),{status:400})};
function numbers(text){const matches=text.replace(/(\d),(?=\d)/g,'$1').match(/-?\d+(?:\.\d+)?(?:\s*(?:lakh|crore|thousand|k\b))?/gi)||[];return matches.map(s=>parseFloat(s)*(/crore/i.test(s)?1e7:/lakh/i.test(s)?1e5:/k|thousand/i.test(s)?1000:1))}
export function answer(state,script,types,raw,id){
 const text=String(raw||'').trim();if(!text||text.length>600)reject('Enter a short answer.');
 const previous=state.interview||{steps:script,answers:[],fields:{}};
 const step=previous.steps[previous.answers.length];if(!step||step.id!==id)reject('Reload the conversation to continue.');
 const fields={...previous.fields},values=numbers(text);
 if(values.some(n=>!Number.isFinite(n)||n<0||n>1e12))reject('Use positive numbers or zero.');
 function need(n){if(values.length!==n)reject('Enter '+n+' numeric value'+(n===1?'':'s')+' for this answer.')}
 if(id==='company'){
 const match=text.match(/^(.+?)[\s,;:]+(?:budget\s*)?(?:rs\.?\s*|₹\s*)?(\d[\d,.]*(?:\s*(?:k|thousand|lakh|crore))?)(?:\s*(?:per month|monthly|\/month))?$/i);
 if(!match||!/[\p{L}\p{N}]/u.test(match[1]))reject('Enter the company name followed by its budget, for example Acme, ₹50,000.');
 fields.company=match[1].trim();fields.budget=numbers(match[2])[0];state.company=fields.company;state.budget=fields.budget;
 }else if(id==='type'){
 const t=types.find(t=>t.id===text.toLowerCase()||t.name.toLowerCase()===text.toLowerCase())||types.find(t=>text.toLowerCase().includes(t.id)||t.name.toLowerCase().includes(text.toLowerCase()));
 if(!t)reject('Choose a tool type from the list.');fields.archetype=t.id;fields.name=t.name;
 }else if(id==='tokens'){need(2);[fields.input,fields.output]=values}
 else if(id==='limits'){if(values.length===1&&/no floor/i.test(text))values.push(0);need(2);if(values[1]>100)reject('Minimum accuracy must be 0 to 100%.');[fields.latency,fields.floor]=values;fields.essential=fields.floor>0}
 else{need(1);fields[id]=values[0]}
 state.interview={...previous,fields,answers:[...previous.answers,{id,question:step.question,text}]};
 if(state.interview.answers.length===previous.steps.length){state.tools.push({...fields,id:globalThis.crypto.randomUUID(),unit:fields.archetype==='image'?'images':fields.archetype==='video'?'video hours':'requests'});state.interview.complete=true}
}
