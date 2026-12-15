// v107 — three November shows that did not take place, and the Nov 16 phone order. SYNTHETIC FIXTURES ONLY.
//
//   node tests/nov30-fixes-v107.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const board=()=>{
  const a=ctx.buildPlannedShow({name:'Sip & Sleigh — Carol Stream',location:'Carol Stream, IL',startDate:'2026-11-07',numDays:1});
  const b=ctx.buildPlannedShow({name:'Holly Jolly Christmas Market',location:'Somewhere, IL',startDate:'2026-11-14',numDays:1,boothCost:78,boothPayments:[{amount:78,date:'2026-10-01'}]});
  const c=ctx.buildPlannedShow({name:'Sip & Sleigh — North Aurora',location:'North Aurora, IL',startDate:'2026-11-20',numDays:1});
  const fox=ctx.buildPlannedShow({name:'The Rustic Fox',location:'North Aurora, IL',startDate:'2026-11-07',numDays:1}); fox.status='completed';
  const later=ctx.buildPlannedShow({name:'Sip & Sleigh — Carol Stream',location:'Carol Stream, IL',startDate:'2027-11-06',numDays:1});
  return {v:7,inventory:{c5l:254,c5s:10},shows:[a,b,c,fox,later],reps:[],prices:{},settings:{onlineSales:[]},_applied:{}};
};
const at=(d,date,re)=>d.shows.find(s=>s.startDate===date&&re.test(s.name));
const three=d=>[at(d,'2026-11-07',/sip/i),at(d,'2026-11-14',/holly/i),at(d,'2026-11-20',/sip/i)];
const sale=d=>(d.settings.onlineSales||[]).filter(x=>x.id==='ol_2026_11_16_phone');
const paid=s=>Math.round((s.boothPayments||[]).reduce((t,x)=>t+x.amount,0)*100)/100;

R.section('1. Applied');
{ const d=board(); ctx.novShowsNotHeldV107(d); ctx.nov16PhoneSaleV107(d);
  chk('1a. all three filed as passed with his reason',three(d).map(s=>[s.passed,s.passedReason,s.passedSource]),
    [[true,'Did not take place (Froggy, Nov 30).','v107'],[true,'Did not take place (Froggy, Nov 30).','v107'],[true,'Did not take place (Froggy, Nov 30).','v107']]);
  chk('1b. passed, not missed, not upcoming',three(d).map(s=>[ctx.isPassed(s),ctx.isMissed(s),ctx.isUpcoming(s)]),[[true,false,false],[true,false,false],[true,false,false]]);
  chk('1c. Holly Jolly booth money untouched: $78 cost, $78 paid',[at(d,'2026-11-14',/holly/i).boothCost,paid(at(d,'2026-11-14',/holly/i))],[78,78]);
  chk('1d. the Rustic Fox on the same day is not touched',[!!at(d,'2026-11-07',/fox/i).passed,at(d,'2026-11-07',/fox/i).status],[false,'completed']);
  chk('1e. next year\'s Sip & Sleigh is not touched',!!at(d,'2027-11-06',/sip/i).passed,false);
  chk('1f. a log line on each',three(d).map(s=>(s.invLog||[]).length),[1,1,1]);
  chk('1g. one phone sale: 1 C5-L, Nov 16, $30 in, about $8 shipping (v108)',[sale(d).length,JSON.stringify(sale(d)[0].items),sale(d)[0].date,sale(d)[0].amount,sale(d)[0].postage],
    [1,'[{"sku":"c5l","qty":1}]','2026-11-16',30,8]);
  chk('1h. buyer is a place only',sale(d)[0].buyer,'Phone order, New York');
  chk('1i. one C5-L off the garage, nothing else moved',[d.inventory.c5l,d.inventory.c5s],[253,10]); }

R.section('2. Reruns never double');
{ const d=board(); for(let i=0;i<3;i++){ ctx.novShowsNotHeldV107(d); ctx.nov16PhoneSaleV107(d); }
  chk('2a. one sale, garage moved once',[sale(d).length,d.inventory.c5l],[1,253]);
  chk('2b. one log line each',three(d).map(s=>(s.invLog||[]).length),[1,1,1]); }

R.section('3. His own entries win');
{ const d=board(); d.settings.onlineSales=[{id:'ol_mine',date:'2026-11-17',items:[{sku:'c5l',qty:1}],amount:30,postage:6.46}]; ctx.nov16PhoneSaleV107(d);
  chk('3a. a sale he typed in is kept, ours not added, garage not moved',[d.settings.onlineSales.length,sale(d).length,d.inventory.c5l],[1,0,254]); }
{ const d=board(); d.settings.onlineSales=[{id:'ol_2026_09_30_az',date:'2026-09-30',items:[{sku:'c5l',qty:1}],amount:30,postage:13}]; ctx.nov16PhoneSaleV107(d);
  chk('3b. the September AZ sale is not mistaken for this one',[sale(d).length,d.inventory.c5l],[1,253]); }
{ const d=board(); ctx.novShowsNotHeldV107(d); const h=at(d,'2026-11-14',/holly/i); ctx.pndRestore(h); ctx.novShowsNotHeldV107(d);
  chk('3c. a show he restores by hand is not filed again',!!h.passed,false); }
{ const d=board(); const h=at(d,'2026-11-14',/holly/i); ctx.pndMarkPassed(h,'his own reason','', 'manual'); ctx.novShowsNotHeldV107(d);
  chk('3d. a show he already passed keeps his reason',h.passedReason,'his own reason'); }
{ const d=board(); const a=at(d,'2026-11-07',/sip/i); a.status='completed'; ctx.novShowsNotHeldV107(d);
  chk('3e. a show marked completed is never filed',!!a.passed,false); }
{ const d=board(); const a=at(d,'2026-11-07',/sip/i); a.days[0].morningCount={c5l:5}; ctx.novShowsNotHeldV107(d);
  chk('3f. a show with a count on it is left for him',!!a.passed,false); }
{ const d=board(); d.shows=[]; ctx.novShowsNotHeldV107(d); chk('3g. no shows on the board: nothing invented',d.shows.length,0); }

R.section('4. Runs from applyOneTimeUpdates');
// Other one-time updates move the garage too, so compare against the same board with this sale switched off.
const base=()=>{ const d=board(); d._applied['nov16_phone_sale_v107']=true; ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d); return d.inventory.c5l; };
{ const d=board(); ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d);
  chk('4a. marker set, one sale, three shows passed',[!!d._applied['nov16_phone_sale_v107'],sale(d).length,three(d).filter(s=>s.passed===true).length],[true,1,3]);
  chk('4b. exactly one C5-L off the garage across two loads',base()-d.inventory.c5l,1); }
{ const d=board(); ctx.applyOneTimeUpdates(d); const c=d.inventory.c5l; const fresh=board(); d.shows=fresh.shows; ctx.applyOneTimeUpdates(d);
  chk('4c. shows restored from a seed are filed again, sale not doubled, garage not moved again',[three(d).filter(s=>s.passed===true).length,sale(d).length,d.inventory.c5l-c],[3,1,0]); }

R.done();
