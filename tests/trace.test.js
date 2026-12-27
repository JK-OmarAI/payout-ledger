const test=require('node:test'),a=require('node:assert/strict'),P=require('../engine'),fs=require('node:fs');
const samples=['activity','bank'].map(n=>fs.readFileSync('examples/'+n+'.csv','utf8'));
test('each deposit can be traced to the underlying lines and each bank ID is owned once',()=>{
 const items=P.run(...samples);
 const split=items.find(r=>r.id==='PO-8102');
 a.deepEqual(split.transfers.map(t=>t.amount),[150000,87650]);
 for(const r of items){
   a.equal(r.transfers.reduce((s,b)=>s+b.amount,0),r.received);
   a.equal(r.activity.reduce((s,x)=>s+(x.type==='charge'?1:-1)*x.amount-x.fee,0),r.net);
   a.equal(r.delta,r.received-r.net);
 }
 const ids=items.flatMap(r=>r.banks);
 a.equal(new Set(ids).size,8);a.equal(ids.length,8);
});
test('overlapping unreferenced candidates cannot be approved by a greedy tie break',()=>{
 const t='id,payout,date,currency,type,amount,fee\n1,A,2026-01-01,USD,charge,5,0\n2,B,2026-01-02,USD,charge,5,0';
 const b='id,date,currency,amount,reference\nB1,2026-01-01,USD,5,\nB2,2026-01-01,USD,5,\nB3,2026-01-02,USD,5,';
 const rows=P.run(t,b,1);
 a.deepEqual(rows.slice(0,2).map(x=>x.status),['Ambiguous','Ambiguous']);
});
