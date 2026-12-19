import assert from 'node:assert/strict';
import {shares,balances,simplify,toPaise,spread} from '../js/money.js';
assert.deepEqual(shares('equal',60000,['a','b','c','d','e','f']),{a:10000,b:10000,c:10000,d:10000,e:10000,f:10000});
const s=shares('equal',10000,['a','b','c']);assert.equal(s.a+s.b+s.c,10000);assert.deepEqual(Object.values(s),[3334,3333,3333]);
assert.equal(toPaise('0.1')+toPaise('0.2'),30);assert.equal(toPaise('abc')!==toPaise('abc'),true);
const p=shares('percent',10001,['a','b'],{a:3333,b:6667});assert.equal(p.a+p.b,10001);
assert.throws(()=>shares('percent',100,['a','b'],{a:5000,b:4000}));
assert.throws(()=>shares('custom',100,['a','b'],{a:50,b:40}));
// Spec example: A paid 1000, B paid 500, C paid 0, split equally
const ex=[{paidBy:'a',amount:100000,shares:spread(100000,['a','b','c'],[1,1,1])},{paidBy:'b',amount:50000,shares:spread(50000,['a','b','c'],[1,1,1])}];
const b=balances(ex,[]);assert.equal(Object.values(b).reduce((x,y)=>x+y,0),0);
assert.deepEqual(simplify(b),[{from:'c',to:'a',amount:49999}]); // 1500 is not divisible by 3: one paise rounds, totals stay exact
const after=balances(ex,[{from:'c',to:'a',amount:49999,status:'paid'}]);assert.deepEqual(simplify(after),[]);
console.log('money tests passed');
