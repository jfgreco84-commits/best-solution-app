// v114: Holiday Faire at the Square, Saturday Square $350. SYNTHETIC FIXTURES ONLY.
//
//   node tests/faire-square-sat-square-v114.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
function world(steps){
  const show=ctx.buildPlannedShow({name:'Holiday Faire at the Square',location:'Aurora, IL',startDate:'2026-12-19',numDays:2,boothCost:160,miles:77,boothPayments:[]});
  const d={v:7,inventory:{'32oz':122,'16oz':108,'8oz':214,'2oz':293,c5s:456,c5l:205,set:21},shows:[show],reps:[],prices:{'32oz':25,'16oz':20,'8oz':15,'2oz':8,c5s:10,c5l:20,set:20},settings:{},_applied:{}};
  ctx.S=d; if(steps>=1)ctx.faireSquarePackV112(d); if(steps>=2)ctx.faireSquareDay1V113(d); return {d,sh:show};
}

R.section('1. Sets Saturday Square');
{ const {d,sh}=world(2); const r=ctx.faireSquareSatSquareV114(d); const p=sh.days[0].payments;
  chk('1a. done',r.done,true);
  chk('1b. Square 350, cash still 110',[p.square,p.cash],[350,110]);
  chk('1c. $460 collected Saturday',ctx.calcPmt(p),460);
  const cc=ctx.dayCashCheck(sh,0);
  chk('1d. $36 over the $424 of product',[cc.state,cc.rev,cc.amt],['over',424,36]);
  chk('1e. Sunday money untouched',ctx.calcPmt(sh.days[1].payments||{}),0);
  chk('1f. note updated, old "not entered" line gone',[/Square \$350/.test(sh.notes),/not entered yet/.test(sh.notes)],[true,false]); }

R.section('2. Never overwrites, never twice');
{ const {d,sh}=world(2); sh.days[0].payments.square=342.5; ctx.faireSquareSatSquareV114(d);
  chk('2a. his own Square number stays',sh.days[0].payments.square,342.5); }
{ const {d,sh}=world(2); ctx.faireSquareSatSquareV114(d); const s1=JSON.stringify(sh); const r=ctx.faireSquareSatSquareV114(d);
  chk('2b. second run changes nothing',[r.skipped,JSON.stringify(sh)===s1],[true,true]); }
{ const {d,sh}=world(2); sh.days[0].locked=true; ctx.faireSquareSatSquareV114(d);
  chk('2c. locked Saturday not touched',sh.days[0].payments.square||0,0); }

R.section('3. Waits, wired in');
{ const {d,sh}=world(0); const r=ctx.faireSquareSatSquareV114(d);
  chk('3a. not packed yet: waits',[r.done,sh.days[0].payments.square||0],[false,0]); }
{ const {d,sh}=world(0); ctx.applyOneTimeUpdates(d); const s=d.shows.find(x=>x.id===sh.id);
  chk('3b. one load: pack, count, Square',[s.days[0].payments.cash,s.days[0].payments.square,d._applied['faire_square_sat_square_v114']],[110,350,true]);
  const s1=JSON.stringify(s); ctx.applyOneTimeUpdates(d);
  chk('3c. second load changes nothing',JSON.stringify(s)===s1,true);
  chk('3d. app is v114 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=114,true); }

R.done();
