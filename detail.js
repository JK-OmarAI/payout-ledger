'use strict';
const reasons={
  Matched:'Reference, currency and net amount agree within the bank delay window.',
  Variance:'The bank total differs from the payout net. Check for withheld funds or missing transfers.',
  Timing:'The reference and amount agree but a transfer falls outside the allowed delay.',
  Suggested:'One unreferenced entry fits this payout only. Confirm the source before approval.',
  Ambiguous:'More than one allocation is possible. No transfer was assigned by amount.',
  Missing:'No compatible reference or unclaimed amount was found.',
  Unassigned:'No payout owns this bank line. Check its reference and currency.'
};
function details(r){
  const decision=latest.get(r.key);
  const diff=r.delta===0?'Balanced':cash(r.delta,r.currency);
  const p=r.lines.length;
  const sums=p?[['Charges',r.charge],['Refunds',-r.refund],['Disputes',-r.dispute],['Fees',-r.fee],['Net payout',r.net],['Bank total',r.received]]:[['Bank total',r.received]];
  return '<div class="between"><span class="kicker">Review desk</span>'+tag(r.status)+'</div><h2>'+esc(r.id)+'</h2>'+
    '<small>'+esc(r.date)+' · '+esc(r.currency)+(r.late?' · Outside date window':'')+'</small>'+
    dl(sums.map(([name,v])=>[name,cash(v||0,r.currency)]))+
    '<div class="between"><b>Difference</b><h2 class="'+(r.delta?'error':'')+'">'+esc(diff)+'</h2></div>'+
    '<p>'+reasons[r.status]+'</p><details><summary>Source records</summary>'+
    dl(r.activity.map(t=>[t.id+' · '+t.type,cash(t.amount,r.currency)+' / fee '+cash(t.fee,r.currency)]))+
    dl(r.transfers.map(t=>[t.id+' · '+t.date,cash(t.amount,r.currency)+' / '+(t.reference||'No reference')]))+'</details>'+
    (decision?'<p>Last review · '+esc(decision.reviewer)+' · '+esc(decision.decision)+'<br>'+esc(decision.note)+'</p>':'')+
    (r.status==='Matched'?'':'<form id="review"><h3>Record a decision</h3><label>Reviewer<input required maxlength="50" id="reviewer" value="'+esc(actions.at(-1)?.reviewer)+'"></label><label>Note<input required maxlength="250" id="note" placeholder="What did you verify?"></label><div class="actions"><button value="Flagged">Flag for follow-up</button>'+(r.status==='Suggested'?'<button value="Approved" class="primary">Approve proposal</button>':'')+'</div></form>');
}
$('detail').onsubmit=e=>{
  e.preventDefault();
  if(changed()){logMessage('Apply the bank delay first.',true);return}
  const reviewer=$('reviewer').value.trim(),note=$('note').value.trim();
  if(!reviewer||!note){$('note').setCustomValidity('Enter a reviewer and note.');$('note').reportValidity();return}
  const item={key:selected.key,reviewer,note,decision:e.submitter.value,at:new Date().toISOString(),status:selected.status,banks:selected.banks};
  actions.push(item);latest.set(selected.key,item);dirty=true;
  const pos=visible.indexOf(selected)-page*10;
  summary();drawPage();select(pos);logMessage('Decision recorded in this tab. Download the audit log before leaving.');
};
$('detail').oninput=()=>{$('note').setCustomValidity('')};
$('audit').onclick=()=>{
  download('review-log.json',JSON.stringify({version:1,generatedAt:new Date().toISOString(),options,rows,actions},null,2));
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
apply(demo);
