import script from '../config/interview.json';
import {scoreFormula} from './formula.mjs';
import catalog from '../config/models.json';
import {request} from './cloud';
import types from '../config/archetypes.json';
export const empty={notes:'',model:'gemini-2.5-flash',rules:[]};
export async function research(){
 const [r]=await request('mode=eq.research');
 return r||{mode:'research',revision:0,payload:{draft:empty,published:empty}};
}
export function validate(x){
 return x&&validExtras(x)&&(!x.layers||(Array.isArray(x.layers)&&x.layers.length===3&&x.layers.every(v=>typeof v==='string'&&v.length<=6000)))&&typeof x.notes==='string'&&x.notes.length<=16000&&typeof x.model==='string'&&/^[\w.-]{1,100}$/.test(x.model)&&Array.isArray(x.rules)&&x.rules.length<=100&&x.rules.every(r=>r&&types.some(t=>t.id===r.type)&&typeof r.modelId==='string'&&r.modelId.length<=100&&validRule(r));
}
function validExtras(x){
 const steps=x.script||script;
 const prices=x.prices||{}, refs=x.sources||[];
 return (!x.clients||(Array.isArray(x.clients)&&x.clients.every(c=>typeof c.company==='string'&&typeof c.rule==='string')))&&Array.isArray(steps)&&steps.length===7&&script.every(k=>steps.some(q=>q.id===k.id&&typeof q.question==='string'&&q.question.trim()&&q.question.length<=400&&Array.isArray(q.choices)&&q.choices.length>=3&&q.choices.length<=4&&q.choices.every(c=>typeof c==='string'&&c.trim()&&c.length<=100)))&&Object.entries(prices).every(([id,p])=>catalog.models.some(m=>m.id===id)&&p&&['inputPrice','outputPrice'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=1e9))&&Array.isArray(refs)&&refs.length<=100&&refs.every(r=>typeof r.source==='string'&&typeof r.date==='string'&&typeof r.note==='string');
}
function validRule(r){try{const model=catalog.models.find(m=>m.id===r.modelId);if(!model)return false;scoreFormula(r.formula??String(r.score),model.quality[r.type]);return true}catch{return false}}
export function applyResearch(state,published){
 return {...state,script:published.script||script,analystModel:published.model,models:state.models.map(m=>{const quality={...m.quality};for(const r of published.rules)if(r.modelId===m.id){try{quality[r.type]=scoreFormula(r.formula??String(r.score),m.quality[r.type])}catch{/* Outside the valid range for this workspace: preserve its score. */}};return {...m,...(published.prices?.[m.id]?{inputPrice:published.prices[m.id].inputPrice,outputPrice:published.prices[m.id].outputPrice}:{}),quality}})};
}
