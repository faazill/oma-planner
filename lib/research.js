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
 return x&&(!x.layers||(Array.isArray(x.layers)&&x.layers.length===3&&x.layers.every(v=>typeof v==='string'&&v.length<=6000)))&&typeof x.notes==='string'&&x.notes.length<=16000&&typeof x.model==='string'&&/^[\w.-]{1,100}$/.test(x.model)&&Array.isArray(x.rules)&&x.rules.length<=100&&x.rules.every(r=>r&&types.some(t=>t.id===r.type)&&typeof r.modelId==='string'&&r.modelId.length<=100&&validRule(r));
}
function validRule(r){try{const model=catalog.models.find(m=>m.id===r.modelId);if(!model)return false;scoreFormula(r.formula??String(r.score),model.quality[r.type]);return true}catch{return false}}
export function applyResearch(state,published){
 return {...state,analystModel:published.model,models:state.models.map(m=>{const quality={...m.quality};for(const r of published.rules)if(r.modelId===m.id){try{quality[r.type]=scoreFormula(r.formula??String(r.score),m.quality[r.type])}catch{/* Outside the valid range for this workspace: preserve its score. */}};return {...m,quality}})};
}
