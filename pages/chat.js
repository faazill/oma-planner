import {useEffect,useState} from 'react';
export default function Chat({state}){
 const [messages,set]=useState([]),[q,input]=useState(''),[busy,wait]=useState(true),[err,status]=useState('');
 const url='/api/chat?mode='+(state.demo?'demo':'live');
 useEffect(()=>{fetch(url).then(async r=>{const b=await r.json();if(!r.ok)throw Error(b.error);set(b.messages)}).catch(e=>status(e.message)).finally(()=>wait(false))},[url]);
 async function send(e){e.preventDefault();if(!q.trim())return;wait(true);status('');try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q})});const b=await r.json();if(!r.ok)throw Error(b.error);set(b.messages);input('')}catch(e){status(e.message)}finally{wait(false)}}
 return <><h1>Ask about your plan</h1><p>Ask why a tool got its budget or what a more accurate model would cost.</p><section className="panel form" aria-live="polite">{messages.map((m,i)=><article key={i} style={{marginBottom:16,whiteSpace:'pre-wrap'}}><b>{m.role}</b><p>{m.text}</p></article>)}<form onSubmit={send}><label>Your question<textarea required maxLength={2000} value={q} onChange={e=>input(e.target.value)}/></label><button className="btn" disabled={busy}>{busy?'Please wait…':'Send'}</button></form><p role="status">{err}</p></section></>
}
