import {answer} from './interview.mjs';
import {research} from './research';
import script from '../config/interview.json';
import {readCloud,writeCloud} from './cloud';
import {randomUUID} from 'node:crypto';
import demo from '../config/demo.json';
import archetypes from '../config/archetypes.json';

function requireValid(condition,message){if(!condition) throw Object.assign(new Error(message),{status:400})}
function number(n,max=1e12){return typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max}
function name(s){return typeof s==='string'&&s.trim().length>0&&s.length<=100}
export async function mutate(mode,body){
  const state=await readCloud(mode);
  requireValid(body && typeof body==='object','Invalid request.');
  if(body.revision!==state.revision) throw Object.assign(new Error('Workspace changed. Reload before saving.'),{status:409});
  if(body.action==='answer'){
    const brain=(await research()).payload.published;
    answer(state,brain.script||script,archetypes,body.text,body.step);
  }else if(body.action==='another'){
    requireValid(state.interview?.complete,'Finish the current tool first.');
    const brain=(await research()).payload.published;
    state.interview={steps:(brain.script||script).filter(s=>s.id!=='company'),answers:[],fields:{}};
  }else if(body.action==='setup'){
    requireValid(name(body.company)&&number(body.budget),'Enter a company name and a valid budget.');
    state.company=body.company.trim(); state.budget=body.budget;
    for(const t of state.tools.filter(t=>t.essential)){
      const floor=body.floors?.[t.id];
      requireValid(number(floor,100),'Minimum accuracy must be between 0 and 100.');
      t.floor=floor;
    }
  }else if(body.action==='tool'){
    const t=body.tool;
    requireValid(t && name(t.name) && (archetypes.some(a=>a.id===t.archetype)||t.archetype==='unknown'),'Check the tool name and archetype.');
    requireValid(['requests','images','video hours'].includes(t.unit)&&typeof t.essential==='boolean','Invalid workload.');
    for(const key of ['volume','input','output','value','mistake','latency'])requireValid(number(t[key]),'Enter a valid nonnegative number for '+key+'.');
    const old=state.tools.find(x=>x.id===t.id);
    requireValid(!t.id || old,'Tool no longer exists.');
    const clean={id:old?.id||randomUUID(),name:t.name.trim(),archetype:t.archetype,unit:t.unit,essential:t.essential,floor:old?.floor??0};
    for(const key of ['volume','input','output','value','mistake','latency'])clean[key]=t[key];
    if(old)Object.assign(old,clean);else state.tools.push(clean);
  }else if(body.action==='remove'){
    requireValid(state.tools.some(t=>t.id===body.id),'Tool no longer exists.');
    state.tools=state.tools.filter(t=>t.id!==body.id);
  }else if(body.action==='admin'){
    requireValid(/^[a-zA-Z0-9._-]{1,100}$/.test(body.geminiModel),'Invalid Gemini model ID.');
    const model=body.model,previous=state.models.find(m=>m.id===model?.id);
    requireValid(previous && name(model.name) && ['inputPrice','outputPrice','latency'].every(k=>number(model[k])) && archetypes.every(a=>number(model.quality?.[a.id],100)),'Invalid model prices, latency or quality scores.');
    Object.assign(previous,{name:model.name,inputPrice:model.inputPrice,outputPrice:model.outputPrice,latency:model.latency,quality:model.quality});
    state.geminiModel=body.geminiModel;
  }else requireValid(false,'Unknown action.');
  state.revision++;
  await writeCloud(mode,state);
  return state;
}
