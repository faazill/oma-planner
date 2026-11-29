import Link from 'next/link';
import {useRouter} from 'next/router';
export const honest='Revenue response to quality is assumed by the client, not measured. Results depend on the value-per-success inputs.';
export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
export const compact=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n);
export const colors=['#14756f','#e7a746','#6b82bf','#aa79a8','#8a9a56','#b37660'];
export function Mark(){return <span className="mark" aria-hidden="true"><i/><i/><i/></span>}
export default function Shell({state,mode,switchMode,children}){
 const {pathname}=useRouter();
 return <><header><div className="top"><Link href="/" className="brand"><Mark/>OMA Planner</Link><nav>{[['/','Your plan'],['/intake','Add a tool'],['/how','How it works'],['/chat','Chat'],['/setup','Budget']].map(([href,title])=><Link key={href} className={pathname===href?'active':''} href={href}>{title}</Link>)}</nav><select aria-label="Workspace mode" className="mode" value={mode} onChange={e=>switchMode(e.target.value)}><option value="demo">Demo workspace</option><option value="live">My workspace</option></select><button onClick={async()=>{await fetch('/api/session',{method:'DELETE'});location.assign('/login')}}>Sign out</button></div></header><main><div className="crumb"><span className="dot"/> {state.company} <span>/</span> {mode==='demo'?'Fictional demo':'Company workspace'}</div>{children}<aside className="note"><strong>Planning assumption</strong> {honest}</aside></main></>
}
