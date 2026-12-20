// v115: Holiday Faire at the Square, Sunday final count and money. SYNTHETIC FIXTURES ONLY.
//
//   node tests/faire-square-day2-v115.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const K=['32oz','16oz','8oz','2oz','c5s','c5l','set'];
const row=o=>K.map(k=>(o||{})[k]||0);
const COUNT=[20,19,36,41,56,24,16];
const GARAGE={'32oz':122,'16oz':108,'8oz':214,'2oz':293,c5s:456,c5l:205,set:21};
function world(steps){
  const show=ctx.buildPlannedShow({name:'Holiday Faire at the Square',location:'Aurora, IL',startDate:'2026-12-19',numDays:2,boothCost:160,miles:77,boothPayments:[]});
  const d={v:7,inventory:{...GARAGE},shows:[show],reps:[],prices:{'32oz':25,'16oz':20,'8oz':15,'2oz':8,c5s:10,c5l:20,set:20},settings:{},_applied:{}};
  ctx.S=d; if(steps>=1)ctx.faireSquarePackV112(d); if(steps>=2)ctx.faireSquareDay1V113(d); if(steps>=3)ctx.faireSquareSatSquareV114(d); return {d,sh:show};
}

R.section('1. Fills Sunday');
{ const {d,sh}=world(3); const inv=JSON.stringify(d.inventory), sat=JSON.stringify(sh.days[0]); const r=ctx.faireSquareDay2V115(d); const day=sh.days[1];
  chk('1a. done',r.done,true);
  chk('1b. Sunday final count',row(day.eveningCount),COUNT);
  chk('1c. Sunday cash 80, Square 110',[day.payments.cash,day.payments.square],[80,110]);
  chk('1d. Saturday untouched',JSON.stringify(sh.days[0]),sat);
  chk('1e. garage untouched, show not ended',[JSON.stringify(d.inventory)===inv,sh.status],[true,'active']); }

R.section('2. The math');
{ const {d,sh}=world(3); ctx.faireSquareDay2V115(d); const day=sh.days[1];
  chk('2a. sold 8oz 2, C5-L 3, 6 sets',row(ctx.daySold(day)),[0,0,2,0,0,3,6]);
  chk('2b. no sets built Sunday',ctx.daySetsBuilt(day),0);
  chk('2c. $210 at the show prices',ctx.calcRev(ctx.daySold(day),sh.prices),210);
  const cc=ctx.dayCashCheck(sh,1);
  chk('2d. $190 in, $20 short',[cc.state,cc.collected,cc.amt],['short',190,20]);
  const both=ctx.calcPmt(sh.days[0].payments)+ctx.calcPmt(sh.days[1].payments);
  chk('2e. weekend collected $650',both,650);
  chk('2f. weekend product $634',ctx.calcRev(ctx.daySold(sh.days[0]),sh.prices)+ctx.calcRev(ctx.daySold(day),sh.prices),634); }

R.section('3. Never overwrites, never twice');
{ const {d,sh}=world(3); ctx.faireSquareDay2V115(d); const s1=JSON.stringify(sh); const r=ctx.faireSquareDay2V115(d);
  chk('3a. second run changes nothing',[r.skipped,JSON.stringify(sh)===s1],[true,true]); }
{ const {d,sh}=world(3); sh.days[1].eveningCount={'32oz':19}; sh.days[1].payments.cash=75; ctx.faireSquareDay2V115(d);
  chk('3b. his own Sunday count and money stay',[sh.days[1].eveningCount['32oz'],sh.days[1].payments.cash,sh.days[1].payments.square||0],[19,75,0]); }
{ const {d,sh}=world(3); sh.days[1].locked=true; ctx.faireSquareDay2V115(d);
  chk('3c. locked Sunday not touched',sh.days[1].eveningCount==null,true); }

R.section('4. Waits, wired in');
{ const {d,sh}=world(1); const r=ctx.faireSquareDay2V115(d);
  chk('4a. no Sunday opening yet: waits',[r.done,sh.days[1].eveningCount==null],[false,true]); }
{ const {d,sh}=world(0); ctx.applyOneTimeUpdates(d); const s=d.shows.find(x=>x.id===sh.id);
  chk('4b. one load does all four steps',[row(s.days[1].eveningCount),s.days[0].payments.square,s.days[1].payments.square,d._applied['faire_square_day2_v115']],[COUNT,350,110,true]);
  const s1=JSON.stringify(s); ctx.applyOneTimeUpdates(d);
  chk('4c. second load changes nothing',JSON.stringify(s)===s1,true);
  chk('4d. app is v115 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=115,true); }

R.done();
