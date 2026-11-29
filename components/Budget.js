import {useState} from 'react';
import {Field,NumberField,Save} from '../components/Fields';
export default function Setup({state,save}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e){e.preventDefault();const f=new FormData(e.target);
 setBusy(true);try{await save({action:'setup',company:f.get('company'),budget:+f.get('budget'),floors:Object.fromEntries(state.tools.filter(t=>t.essential).map(t=>[t.id,+f.get(t.id)]))})}catch(e){setError(e.message);setBusy(false)}}
 return <><h1>Company setup</h1><p>Set the monthly spending limit and minimum service levels.</p><form onSubmit={submit} className="panel form"><h2>Budget settings</h2>{state.demo&&<p>Fictional demo · all pre-filled figures are placeholders.</p>}<div className="fields"><Field label="Company name" name="company" maxLength={100} defaultValue={state.company}/><NumberField label="Monthly AI budget (₹)" name="budget" defaultValue={state.budget}/></div><h2>Minimum accuracy for essential tools</h2><p>Reserve the cheapest qualifying setup for each essential tool.</p>{state.tools.filter(t=>t.essential).map(t=><NumberField key={t.id} label={t.name+' · minimum accuracy (%)'} name={t.id} max={100} defaultValue={t.floor}/>)}{!state.tools.some(t=>t.essential)&&<p>Mark a tool as essential during intake to set its floor here.</p>}<Save busy={busy} error={error} label="Save settings"/></form></>
}
