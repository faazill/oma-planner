import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreFormula} from '../lib/formula.mjs';
test('research formulas evaluate with precedence and original model score',()=>{
 assert.equal(scoreFormula('(base + 90) / 2',80),85);
 assert.equal(scoreFormula('base - 2 * 3',80),74);
});
test('invalid formulas cannot run code or publish impossible accuracy',()=>{
 for(const s of ['base/0','base ** 2','base + 50','globalThis','1;2','(20'])assert.throws(()=>scoreFormula(s,80));
});
