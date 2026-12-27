'use strict';
const Engine=(C=>{
  const compare=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
  function source(text,bank){
    const seen=new Set();
    const columns=bank?'id,date,currency,amount,reference':'id,payout,date,currency,type,amount,fee';
    return C.records(text,columns,r=>{
      C.id(r.id);C.check(!seen.has(r.id),'Repeated transaction ID.');seen.add(r.id);
      C.check(/^(USD|EUR|GBP|CAD|AUD|EGP)$/.test(r.currency),'Unsupported currency.');
      const time=Date.parse(r.date);
      C.check(/^20\d\d-\d\d-\d\d$/.test(r.date)&&Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===r.date,'Use a real date YYYY-MM-DD.');
      const amount=C.money(r.amount,bank);
      if(bank){
        if(r.reference)C.id(r.reference);
        return {...r,day:time/86400000,amount};
      }
      C.id(r.payout);
      C.check(['charge','refund','dispute'].includes(r.type),'Use charge, refund or dispute.');
      return {...r,day:time/86400000,amount,fee:C.money(r.fee)};
    }).sort(compare);
  }
  function run(input,statement,window=3){
    C.integer(window,0,30);
    const groups=new Map(),available=new Map(),owners=new Map();
    for(const t of source(input,false)){
      if(!groups.has(t.payout))groups.set(t.payout,{id:t.payout,key:'P|'+t.payout,date:t.date,day:t.day,
        currency:t.currency,charge:0,refund:0,dispute:0,fee:0,net:0,lines:[],banks:[],received:0,activity:[],transfers:[]});
      const row=groups.get(t.payout);
      C.check(row.currency===t.currency&&row.date===t.date,'Inconsistent date or currency for payout '+t.payout);
      row.activity.push(t);row.lines.push(t.id);row[t.type]+=t.amount;row.fee+=t.fee;
      row.net=row.charge-row.refund-row.dispute-row.fee;
    }
    const bank=source(statement,true);
    const timely=(p,b)=>b.day>=p.day&&b.day-p.day<=window;
    const byAmount=(c,n)=>c+'|'+n;
    for(const b of bank){
      const p=groups.get(b.reference);
      if(p&&p.currency===b.currency){
        p.transfers.push(b);p.banks.push(b.id);p.received+=b.amount;
        if(!timely(p,b))p.late=true;
        owners.set(b.id,p.id);
      }else if(!b.reference&&b.amount){
        const k=byAmount(b.currency,b.amount);
        if(!available.has(k))available.set(k,[]);
        available.get(k).push(b);
      }
    }
    const payouts=Array.from(groups.values()).sort(compare);
    // Count all competing claims while retaining at most two candidates per payout.
    const claims=new Map();
    for(const p of payouts){
      if(p.banks.length){
        p.delta=p.received-p.net;
        p.status=p.delta?'Variance':p.late?'Timing':'Matched';
        continue;
      }
      const possible=available.get(byAmount(p.currency,p.net))||[];
      p.candidates=[];
      for(const b of possible)if(timely(p,b)){
        if(p.candidates.length<2)p.candidates.push(b);
        claims.set(b.id,(claims.get(b.id)||0)+1);
      }
    }
    for(const p of payouts)if(p.candidates){
      const options=p.candidates;delete p.candidates;
      const b=options[0];
      p.status=!b?'Missing':'Ambiguous';
      if(options.length===1&&claims.get(b.id)===1){
        p.status='Suggested';p.transfers.push(b);p.banks=[b.id];p.received=b.amount;owners.set(b.id,p.id);
      }
      p.delta=p.received-p.net;
    }
    for(const b of bank)if(!owners.has(b.id)){
      payouts.push({id:b.id,key:'B|'+b.id,date:b.date,currency:b.currency,reference:b.reference,
        received:b.amount,net:0,delta:b.amount,lines:[],banks:[b.id],activity:[],transfers:[b],status:'Unassigned'});
    }
    return payouts;
  }
  function report(rows,actions=[]){
    const latest=new Map(actions.map(x=>[x.key,x]));
    return C.encode(rows.map(r=>{
      const note=latest.get(r.key);
      return {record:r.key,date:r.date,currency:r.currency,transactions:r.lines.join('; '),bank_ids:r.banks.join('; '),
        expected:(r.net/100).toFixed(2),received:(r.received/100).toFixed(2),difference:(r.delta/100).toFixed(2),
        status:r.status,decision:note?.decision,reviewer:note?.reviewer,note:note?.note,at:note?.at};
    }));
  }
  return {kind:'payout',run,report};
})(typeof module==='undefined'?Csv:require('./csv.js'));
if(typeof module!=='undefined')module.exports=Engine;
