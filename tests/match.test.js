const test=require('node:test'), a=require('node:assert/strict');
const P=require('../engine.js');
const tx='T1,P1,2026-12-01,USD,charge,100,3\nT2,P1,2026-12-01,USD,refund,10,0';
const bank='B1,2026-12-02,USD,87,P1';
const run=(b=bank,t=tx,w=3)=>P.run('id,payout,date,currency,type,amount,fee\n'+t,'id,date,currency,amount,reference\n'+b,w);
test('gross less fees and refunds in cents',()=>{
 const [r]=run();a.equal(r.net,8700);a.equal(r.status,'Matched');a.deepEqual(r.banks,['B1']);
});
test('split transfer requires a shared reference',()=>{
 const [r]=run(bank.replace('87','50')+'\nB2,2026-12-03,USD,37,P1');
 a.deepEqual(r.banks,['B1','B2']);a.equal(r.status,'Matched');
});
test('conflicting reference cannot be silently replaced by exact amount',()=>{
 const r=run(bank.replace('87','88')+'\nB2,2026-12-02,USD,87,');
 a.equal(r[0].status,'Variance');a.equal(r[0].delta,100);a.equal(r[1].status,'Unassigned');
});
test('same amount alone is a proposal, never auto-approved',()=>{
 a.equal(run(bank.replace('P1',''))[0].status,'Suggested');
 a.equal(run(bank.replace('P1','OTHER'))[0].status,'Missing');
});
test('two-way collision has no winner and bank entries appear once',()=>{
 const entries=tx+'\nT3,P2,2026-12-01,USD,charge,87,0';
 const many=run(bank.replace('P1',''),entries);
 a.deepEqual(many.map(x=>x.status),['Ambiguous','Ambiguous','Unassigned']);
 a.equal(many.flatMap(r=>r.banks).length,1);
});
test('dates, currency, negative settlements and references stay distinct',()=>{
 a.equal(run(bank.replace('02,USD','07,USD'))[0].status,'Timing');
 a.equal(run(bank.replace('USD','EUR'))[0].status,'Missing');
 a.equal(run(bank.replace('87','-10'),tx.split('\n')[1])[0].status,'Matched');
});
test('duplicates, invalid days and mismatched batch metadata are rejected',()=>{
 for(const t of [tx+'\n'+tx,tx.replace('12-01','02-30'),tx.replace('refund','transfer'),tx.replace('10,0','10.001,0'),tx.replace('USD','EUR')])a.throws(()=>run(bank,t));
 a.throws(()=>run(bank+'\n'+bank));a.throws(()=>run(bank,tx,31));
});
test('deterministic output across export order',()=>{
 a.deepEqual(run(),run(bank,tx.split('\n').reverse().join('\n')));
});
