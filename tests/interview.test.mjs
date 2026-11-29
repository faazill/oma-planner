import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answer} from '../lib/interview.mjs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../config/'+name+'.json',import.meta.url)));
const script=read('interview'),types=read('archetypes');
test('stored interview can resume and creates a tool only on final answer',()=>{
 let state={tools:[],budget:0};const replies=['Acme, ₹1,00,000','Customer support chatbot','50,000','500 in, 100 out','₹10','₹25','5 seconds, 90%'];
 for(const [i,q] of script.entries()){state=JSON.parse(JSON.stringify(state));assert.equal(state.tools.length,0);answer(state,script,types,replies[i],q.id);assert.equal(state.interview.answers.length,i+1)}
 assert.equal(state.company,'Acme');assert.equal(state.budget,100000);assert.equal(state.tools.length,1);assert.equal(state.tools[0].volume,50000);assert.equal(state.tools[0].floor,90);assert.equal(state.tools[0].essential,true);
});
test('bad answers and stale steps cannot advance interview',()=>{
 const state={tools:[]};assert.throws(()=>answer(state,script,types,'10000','volume'));assert.throws(()=>answer(state,script,types,'just a name','company'));assert.equal(state.interview,undefined)
});
