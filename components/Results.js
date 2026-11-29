import {useState} from 'react';
import {plan} from '../lib/planner.mjs';
import {money} from './Shell';
import Tradeoff from './Tradeoff';
import {downloadPlan} from '../lib/export';
export default function Results({state}){
 const [pct,adjust]=useState(100),[raise,floor]=useState(false);
 const scenario={...state,budget:state.budget*pct/100,tools:state.tools.map(t=>raise&&t.archetype==='support'?{...t,essential:true,floor:Math.min(100,Math.max(90,t.floor+5))}:t)};
 const result=plan(scenario,state.models),strong=result.baselines.find(b=>b.kind==='strongest'),tot=result.totals;
 const gain=tot&&strong.complete?money(tot.profit-strong.profit):'Unavailable';
 function explain(r){
 if(r.pick.id==='off')return 'Unfunded because no profitable upgrade fits the remaining budget.';
 const cheaper=r.curve.filter(m=>m.cost<r.pick.cost).at(-1);
 if(cheaper)return 'Chosen because '+money(r.pick.cost-cheaper.cost)+' more than '+cheaper.name+' adds '+money(r.pick.profit-cheaper.profit)+' in expected monthly profit.';
 if(r.tool.essential)return 'Reserved because this is the lowest-cost setup meeting the '+r.tool.floor+'% accuracy floor and '+r.tool.latency+'s response limit.';
 return 'Chosen because it earns '+money(r.pick.profit)+' in expected monthly profit within the response limit.';
 }
 function pdf(){downloadPlan([state.company+' | Monthly AI plan','Budget '+money(scenario.budget),'Recommended spend '+money(tot.cost),'Expected monthly profit '+money(tot.profit),'Profit gain vs strongest '+gain,...result.rows.map(r=>r.tool.name+' | '+r.pick.name+' | '+money(r.pick.cost)+' per month | '+(r.pick.accuracy===null?'Unfunded':Math.round(r.pick.accuracy*100)+'% accuracy')+' | profit '+money(r.pick.profit)+'. '+explain(r)),'Placeholder model estimates. Quality-to-revenue response is assumed from your inputs, not measured.'])}
 return <><div className="stats heroStats">{[['Monthly budget',money(scenario.budget)],['Recommended spend',tot?money(tot.cost):'Unavailable'],['Profit gain vs strongest',gain]].map(([l,v])=><article className="stat" key={l}><span>{l}</span><strong>{v}</strong></article>)}</div><section className="panel"><div className="sectionhead"><h2>Budget split</h2><button disabled={!tot} onClick={pdf}>Download plan as PDF</button></div><p>Placeholder model estimates · Monthly INR</p>{result.errors.map(e=><p role="alert" key={e}>{e}</p>)}{tot&&<><div className="split">{result.rows.map((r,i)=><i title={r.tool.name+' '+money(r.pick.cost)} key={r.tool.id} style={{width:(100*r.pick.cost/(scenario.budget||1))+'%',opacity:1-i%4*.16}}/>)}</div><div className="scroll"><table><thead><tr>{['Tool','Model','Spend','Quality','Profit','Reason'].map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{result.rows.map(r=><tr key={r.tool.id}><td>{r.tool.name}</td><td>{r.pick.name}</td><td>{money(r.pick.cost)}</td><td>{r.pick.accuracy===null?'N/A':Math.round(r.pick.accuracy*100)+'%'}</td><td>{money(r.pick.profit)}</td><td>{explain(r)}</td></tr>)}</tbody></table></div></>}</section><section className="panel"><h2>Test a different budget</h2><label className="slider">Budget · {pct}% of saved amount<input type="range" min="50" max="150" value={pct} onChange={e=>adjust(+e.target.value)}/></label><div className="controls"><button onClick={()=>adjust(80)}>Cut budget 20%</button>{state.tools.some(t=>t.archetype==='support')&&<button onClick={()=>floor(!raise)}>{raise?'Restore support floor':'Raise support quality floor'}</button>}<button onClick={()=>{adjust(100);floor(false)}}>Reset scenario</button></div></section><Tradeoff rows={result.rows}/></>
}
