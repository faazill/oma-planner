import Link from 'next/link';
import Results from '../components/Results';
import Collected from '../components/Collected';
import Method from '../components/Method';
export default function Dashboard({state}){const started=state.interview?.answers?.length||state.tools.length||state.budget;return <><div className="titlebar"><h1>Budget dashboard</h1><Link href="/chat" className="btn">Open analyst</Link></div>{!started?<section className="panel zero"><h2>Your plan starts with a conversation</h2><p>Tell the analyst your company and budget to start your dashboard.</p><Link className="btn" href="/chat">Start interview</Link></section>:<>{state.tools.length>0?<><Results state={state}/>{state.interview&&!state.interview.complete&&<Collected state={state}/>}</>:<><p>Budget and tool recommendations will follow once the workload is complete.</p><Collected state={state}/></>}</>}<details className="panel"><summary>Calculation methods</summary><Method state={state}/></details></>}
