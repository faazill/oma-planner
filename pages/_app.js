import {useState,useEffect} from 'react';
import Head from 'next/head';
import {useRouter} from 'next/router';
import Shell from '../components/Shell';
import '../styles/global.css';
export default function App({Component,pageProps}){
 const mode="live";const [state,setState]=useState(null),[error,setError]=useState('');
 const router=useRouter();

 useEffect(()=>{if(!mode||['/','/login'].includes(router.pathname))return;const abort=new AbortController();
 fetch('/api/workspace?mode='+mode,{signal:abort.signal}).then(async r=>{if(r.status===401){location.replace(location.pathname==='/admin'?'/login?next=admin':'/login');return}const b=await r.json();if(!r.ok)throw Error(b.error);setState(b)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});
 return ()=>abort.abort()},[mode,router.pathname]);
 async function save(body,token){const r=await fetch('/api/workspace?mode='+mode,{method:'POST',headers:{'Content-Type':'application/json','x-admin-token':token||''},body:JSON.stringify({...body,revision:state.revision})});
 const b=await r.json();if(!r.ok)throw Error(b.error);setState(b);}
 return <><Head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700;750&amp;display=swap"/><title>OMA Planner · Budget workspace</title><meta name="viewport" content="width=device-width, initial-scale=1"/></Head>{['/','/login'].includes(router.pathname)?<Component/>:state?<Shell {...{mode,state}}><Component key={mode+router.asPath} {...pageProps} {...{state,save}}/></Shell>:<main role="status">{error||<div className="skeleton" aria-label="Loading workspace"/>}</main>}</>
}
