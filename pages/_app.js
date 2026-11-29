import {useState,useEffect} from 'react';
import Head from 'next/head';
import {useRouter} from 'next/router';
import Shell from '../components/Shell';
import '../styles/global.css';
export default function App({Component,pageProps}){
 const [mode,setMode]=useState(null),[state,setState]=useState(null),[error,setError]=useState('');
 const router=useRouter();
 useEffect(()=>{setMode(localStorage.getItem('oma-mode')==='live'?'live':'demo')},[]);
 useEffect(()=>{if(!mode||router.pathname==='/login')return;const abort=new AbortController();
 fetch('/api/workspace?mode='+mode,{signal:abort.signal}).then(async r=>{if(r.status===401){location.replace('/login');return}const b=await r.json();if(!r.ok)throw Error(b.error);setState(b)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});
 return ()=>abort.abort()},[mode]);
 async function save(body,token){const r=await fetch('/api/workspace?mode='+mode,{method:'POST',headers:{'Content-Type':'application/json','x-admin-token':token||''},body:JSON.stringify({...body,revision:state.revision})});
 const b=await r.json();if(!r.ok)throw Error(b.error);setState(b);if(router.pathname!=='/admin')await router.push('/')}
 function switchMode(next){setState(null);setError('');localStorage.setItem('oma-mode',next);setMode(next);router.push(router.pathname==='/admin'?'/admin':'/')}
 return <><Head><title>OMA Planner · Budget workspace</title><meta name="viewport" content="width=device-width, initial-scale=1"/></Head>{router.pathname==='/login'?<Component/>:state?<Shell {...{mode,state,switchMode}}><Component key={mode+router.asPath} {...pageProps} {...{state,save}}/></Shell>:<main role="status">{error||'Loading workspace…'}</main>}</>
}
