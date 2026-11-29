import {useState} from 'react';
import types from '../config/archetypes.json';
import Collected from '../components/Collected';
import Results from '../components/Results';
import Followup from '../components/Followup';
export default function Chat({state,save}){
 const [budget,setBudget]=useState(''),[text,set]=useState(''),[busy,wait]=useState(false),[err,status]=useState('');
 const record=state.interview,answers=record?.answers||[],steps=record?.steps||state.script,step=steps[answers.length];
 async function send(value){if(!value.trim()||busy)return;wait(true);status('');try{await save({action:'answer',step:step.id,text:value});set('');setBudget('')}catch(e){status(e.message)}finally{wait(false)}}
 if(record?.complete)return <><h1>Your recommended plan</h1><Results state={state}/><button disabled={busy} onClick={async()=>{wait(true);try{await save({action:'another'})}catch(e){status(e.message)}finally{wait(false)}}}>Plan another tool</button><p role="alert">{err}</p><Followup state={state}/></>;
 return <><h1>Your budget analyst</h1><div className="interview"><section className="panel"><small>Step {answers.length+1} of {steps.length}</small><progress max={steps.length} value={answers.length+1}/><div className="turn"><b>OMA Analyst</b><p>Welcome. Let’s build your monthly AI plan.</p></div>{answers.map(a=><div className="turn" key={a.id}><b>{a.question}</b><p className="bubble">{a.text}</p></div>)}<h2>{step.question}</h2><div className="controls">{step.choices.map(c=><button key={c} disabled={busy} onClick={()=>step.id==='company'?setBudget(c):send(c)}>{c}</button>)}</div>{step.id==='type'&&<select aria-label="All tool types" value="" onChange={e=>send(e.target.value)}><option value="">All tool types</option>{types.map(t=><option key={t.id}>{t.name}</option>)}</select>}<form onSubmit={e=>{e.preventDefault();send(step.id==='company'&&budget?text+', '+budget:text)}}><label>{step.id==='company'&&budget?'Company name · monthly budget '+budget:'Your answer'}<input required autoComplete="off" maxLength={600} value={text} onChange={e=>set(e.target.value)}/></label><button className="btn" disabled={busy}>{busy?'Saving…':'Send answer'}</button></form>{err&&<p role="alert">{err}</p>}</section><Collected state={state}/></div></>
}
