import {useEffect,useState} from 'react';
export default function People({token}){
 const [page,set]=useState(1),[data,load]=useState(null),[err,status]=useState('');
 useEffect(()=>{let active=true;load(null);status('');fetch('/api/users?page='+page,{headers:{'x-admin-token':token}}).then(async r=>{const b=await r.json();if(!r.ok)throw Error(b.error);if(active)load(b)}).catch(e=>{if(active)status(e.message)});return ()=>{active=false}},[page,token]);
 return <section className="panel"><h2>Registered people</h2>{err?<p>{err}</p>:!data?<p>Loading accounts…</p>:<><div className="scroll"><table><thead><tr><th>Email</th><th>Joined</th><th>Last sign-in</th></tr></thead><tbody>{data.users.map(u=><tr key={u.email}><td>{u.email}</td><td>{new Date(u.joined).toLocaleDateString()}</td><td>{u.last?new Date(u.last).toLocaleDateString():'Never'}</td></tr>)}</tbody></table></div>{!data.users.length&&<p>No accounts on this page.</p>}<div className="controls"><button disabled={page===1} onClick={()=>set(page-1)}>Previous</button><span>Page {page}</span><button disabled={!data.next} onClick={()=>set(page+1)}>Next</button></div></>}</section>
}
