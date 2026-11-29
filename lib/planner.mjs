export const unfunded = {id:'off', name:'Unfunded', cost:0, profit:0, value:0, losses:0, accuracy:null, strength:0};

export function evaluate(tool, model, valueFactor=1, mistakeFactor=1) {
  const accuracy = model.quality[tool.archetype] / 100;
  const unitCost = (tool.input * model.inputPrice + tool.output * model.outputPrice) / 1e6;
  const cost = unitCost * tool.volume;
  const value = tool.volume * accuracy * tool.value * valueFactor;
  const losses = tool.volume * (1 - accuracy) * tool.mistake * mistakeFactor;
  return {...model, accuracy, unitCost, cost, value, losses, profit:value - cost - losses};
}

// Each point holds from its cost threshold up to the next point's cost.
export function frontier(options) {
  const result = [];
  for (const option of [...options].sort((a,b)=>a.cost-b.cost || b.profit-a.profit || a.id.localeCompare(b.id))) {
    if (!result.length || option.profit > result.at(-1).profit) result.push(option);
  }
  return result;
}

function totals(items) {
  return items.reduce((s,m)=>({cost:s.cost+m.cost,profit:s.profit+m.profit,value:s.value+m.value,losses:s.losses+m.losses}),{cost:0,profit:0,value:0,losses:0});
}

export function plan(state, models, valueFactor=1, mistakeFactor=1) {
  const errors = [];
  const rows = state.tools.map(tool=>{
    const feasible = models.filter(m=>m.latency<=tool.latency && Number.isFinite(m.quality[tool.archetype]))
      .map(m=>evaluate(tool,m,valueFactor,mistakeFactor)).sort((a,b)=>a.cost-b.cost || b.profit-a.profit);
    const eligible = feasible.filter(m=>!tool.essential || m.accuracy*100+1e-10>=tool.floor);
    if(tool.essential && !eligible.length) errors.push(tool.name+' has no model meeting its latency and accuracy floor.');
    const curve = frontier(tool.essential ? eligible : [unfunded,...eligible]);
    return {tool,feasible,eligible,curve,pick:curve[0] || unfunded};
  });
  const reserved = totals(rows.map(r=>r.pick)).cost;
  if(reserved>state.budget+1e-8) errors.push('Essential floors exceed the monthly budget.');
  let remaining = state.budget-reserved;
  while(!errors.length) {
    let best = null;
    for(const row of rows) {
      const next = row.curve[row.curve.indexOf(row.pick)+1];
      if(!next) continue;
      const extra = next.cost-row.pick.cost;
      if(extra>remaining+1e-8) continue;
      const ratio = (next.profit-row.pick.profit)/extra;
      if(!best || ratio>best.ratio) best={row,next,extra,ratio};
    }
    if(!best) break;
    best.row.pick=best.next;
    remaining-=best.extra;
  }
  const baselines = ['cheapest','strongest'].map(kind=>{
    const picks=rows.map(r=>kind==='cheapest'?r.eligible[0]:[...r.eligible].sort((a,b)=>b.strength-a.strength)[0]);
    return {kind,complete:picks.every(Boolean),...totals(picks.filter(Boolean))};
  });
  return {rows,errors,reserved,baselines,totals:errors.length?null:totals(rows.map(r=>r.pick))};
}
