import Budget from '../components/Budget';
import Intake from '../components/Intake';
import Method from '../components/Method';
import Link from 'next/link';
import {useState} from 'react';
import catalog from '../config/models.json';
import types from '../config/archetypes.json';
import {plan} from '../lib/planner.mjs';
import {money,compact,colors} from '../components/Shell';
import Tradeoff from '../components/Tradeoff';
export default function Dashboard({state,save}){
 const [value,setValue]=useState(0),[mistake,setMistake]=useState(0);
 const [edit,setEdit]=useState('');
 async function persist(b){await save(b);setEdit('')}
 const base=plan(state,state.models), run=plan(state,state.models,1+value/100,1+mistake/100);
 const {rows,totals,errors}=run;
 const changed=rows.filter((r,i)=>r.pick.id!==base.rows[i].pick.id);
 const allocated=totals?.cost||0, left=state.budget-allocated;
 const pct=c=>state.budget?100*c/state.budget:0;
 return <><div className="titlebar"><div><h1>Your monthly AI plan</h1><p>See what each tool costs and how much money is left.</p></div><Link href="/" className="btn">Ask about this plan</Link></div>
 <div className="controls">{['Budget','Add tool','Edit tool'].map(x=><button key={x} onClick={()=>setEdit(edit===x?'':x)}>{x}</button>)}</div>{edit==='Budget'&&<Budget state={state} save={persist}/ >}{edit==='Add tool'&&<Intake state={state} save={persist}/>}{(edit==='Edit tool'||edit.startsWith('tool:'))&&<div><label>Choose tool <select value={edit.startsWith('tool:')?edit.slice(5):''} onChange={e=>setEdit('tool:'+e.target.value)}><option value="">Select</option>{state.tools.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>{edit.startsWith('tool:')&&edit.length>5&&<Intake key={edit} state={state} editId={edit.slice(5)} save={persist}/>}</div>}<div className="notice"><span className="info">i</span><span><b>Placeholder estimates.</b> {state.demo?'All demo inputs and catalog figures are illustrative. ':'Catalog prices, accuracy and latency are illustrative. '}Update with real prices.</span></div>
 <div className="stats">{[['Monthly budget',money(state.budget),'Company spending limit'],['Planned spend',totals?money(allocated):'Unavailable',totals?pct(allocated).toFixed(1)+'% of budget':'Floors infeasible'],['Expected profit',totals?money(totals.profit):'Unavailable','After model and mistake costs'],['Money left',totals?money(left):'Unavailable','Available this month']].map(([label,n,sub],i)=><div className={'stat s'+i} key={label}><span>{label}</span><strong>{n}</strong><small>{sub}</small></div>)}</div>
 {errors.length>0&&<div className="warning" role="alert"><b>Allocation blocked</b>{errors.map(e=><p key={e}>{e}</p>)}{run.reserved>state.budget&&<p>Additional budget required for priced floors: {money(run.reserved-state.budget)}.</p>}<button onClick={()=>setEdit('Budget')}>Edit budget</button></div>}
 {totals&&<section className="allocation"><div className="sectionhead"><div><h2>Where your budget goes</h2></div><span className="period">Monthly · INR</span></div>
 <div className="bar" role="img" aria-label={'Allocated '+money(allocated)+' of '+money(state.budget)}>{rows.map((r,i)=><div key={r.tool.id} style={{width:pct(r.pick.cost)+'%',background:colors[i%colors.length]}}/>)}</div>
 <div className="legend">{rows.map((r,i)=><div key={r.tool.id}><i style={{background:colors[i%colors.length]}}/>{r.tool.name}<b>{pct(r.pick.cost).toFixed(1)}%</b></div>)}<div><i className="unused"/>Unallocated<b>{pct(left).toFixed(1)}%</b></div></div></section>}
 <section className="panel"><div className="sectionhead"><div><h2>Which model to use</h2><p>Estimated monthly results for each tool.</p></div><span className="count">{rows.length} tools</span></div><div className="scroll"><table><thead><tr>{['AI tool','Recommended setup','Monthly cost','Accuracy','Expected profit'].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{rows.map(({tool,pick,feasible},i)=><tr key={tool.id}><td><strong className="toolname"><i style={{background:colors[i%colors.length]}}/>{tool.name}</strong><small>{tool.essential?'Essential · '+tool.floor+'% floor':types.find(a=>a.id===tool.archetype)?.name||'Archetype pending'}</small></td><td><b>{totals?pick.name:'Unavailable'}</b><small>{totals&&pick.id!=='off'?pick.tier+' · reasoning '+(pick.reasoning?'on':'off'):!feasible.length?'No model meets these requirements':''}</small></td><td>{totals?money(pick.cost):'Unavailable'}</td><td>{totals&&pick.accuracy!==null?Math.round(pick.accuracy*100)+'%':'Unavailable'}</td><td>{totals?money(pick.profit):'Unavailable'}</td></tr>)}</tbody></table></div>{!rows.length&&<p>Add a tool to calculate its share of the budget.</p>}</section>
 <details className="panel"><summary>Explore other spending options</summary><Tradeoff rows={rows}/>
 <div className="pair"><section className="panel"><h2>Compare two simple plans</h2><p>Same latency limits and essential floors.</p>{run.baselines.map(b=><div className="baseline" key={b.kind}><b>Always use the {b.kind} model</b>{b.complete?<><span>{money(b.cost)} spend · {money(b.profit)} profit</span><small>{b.cost>state.budget?money(b.cost-state.budget)+' over budget':'Within budget'}</small></>:<small>Unavailable for one or more tools</small>}</div>)}</section>
 <section className="panel"><h2>What if your estimates change?</h2><p>Move either slider to see how your plan changes.</p>{[['Value per success',value,setValue],['Cost per mistake',mistake,setMistake]].map(([name,n,set])=><label className="slider" key={name}>{name}<b>{n>0?'+':''}{n}%</b><input type="range" min="-50" max="50" value={n} onChange={e=>set(+e.target.value)}/></label>)}<small aria-live="polite">{errors.length?'Allocation blocked':changed.length?'Changed from base case: '+changed.map(r=>r.tool.name).join(', '):'Same recommendations as the base case.'}</small></section></div></details><details className="panel"><summary>How we calculate your plan</summary><Method state={state}/></details></>
}
