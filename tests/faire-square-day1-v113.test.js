// v113: Holiday Faire at the Square, Saturday night count, Sunday opening count, Saturday cash.
// SYNTHETIC FIXTURES ONLY.
//
//   node tests/faire-square-day1-v113.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const K=['32oz','16oz','8oz','2oz','c5s','c5l','set'];
const row=o=>K.map(k=>(o||{})[k]||0);
const PACK=[22,20,48,66,80,35,0], COUNT=[20,19,38,41,56,27,22];
const GARAGE={'32oz':122,'16oz':108,'8oz':214,'2oz':293,c5s:456,c5l:205,set:21};
function world(pack){
  const show=ctx.buildPlannedShow({name:'Holiday Faire at the Square',location:'Aurora, IL',startDate:'2026-12-19',numDays:2,boothCost:160,miles:77,boothPayments:[]});
  const d={v:7,inventory:{...GARAGE},shows:[show],reps:[],prices:{'32oz':25,'16oz':20,'8oz':15,'2oz':8,c5s:10,c5l:20,set:20},settings:{},_applied:{}};
  ctx.S=d; if(pack!==false)ctx.faireSquarePackV112(d); return {d,sh:show};
}

R.section('1. Fills the blanks');
{ const {d,sh}=world(); const inv=JSON.stringify(d.inventory); const r=ctx.faireSquareDay1V113(d);
  chk('1a. done',r.done,true);
  chk('1b. Saturday night count',row(sh.days[0].eveningCount),COUNT);
  chk('1c. Sunday opening count, not seeded',[row(sh.days[1].morningCount),!!sh.days[1].morningSeeded],[COUNT,false]);
  chk('1d. Saturday opening still the pack',row(sh.days[0].morningCount),PACK);
  chk('1e. Saturday cash 110, Square untouched',[sh.days[0].payments.cash,sh.days[0].payments.square||0],[110,0]);
  chk('1f. garage not touched',JSON.stringify(d.inventory),inv);
  chk('1g. Sunday night still blank',sh.days[1].eveningCount==null,true);
  chk('1h. note, no em dash',[/v113/.test(sh.notes),/—/.test(sh.notes.split('v113')[1])],[true,false]); }

R.section('2. The math');
{ const {d,sh}=world(); ctx.faireSquareDay1V113(d); const day=sh.days[0];
  chk('2a. 22 sets built at the booth',ctx.daySetsBuilt(day),22);
  chk('2b. sold 2/1/10/3/2/8, no sets',row(ctx.daySold(day)),[2,1,10,3,2,8,0]);
  chk('2c. 26 units sold',row(ctx.daySold(day)).reduce((a,b)=>a+b,0),26);
  chk('2d. $424 at the show prices',ctx.calcRev(ctx.daySold(day),sh.prices),424);
  const cc=ctx.dayCashCheck(sh,0);
  chk('2e. $110 in, $314 still to come (Square)',[cc.state,cc.amt],['short',314]);
  chk('2f. nothing reads as more than it started',(ctx.invNegativeSold?ctx.invNegativeSold(day):[]).length||0,0); }

R.section('3. Never overwrites, never twice');
{ const {d,sh}=world(); ctx.faireSquareDay1V113(d); const s1=JSON.stringify(sh); const r=ctx.faireSquareDay1V113(d);
  chk('3a. second run changes nothing',[r.skipped,JSON.stringify(sh)===s1],[true,true]); }
{ const {d,sh}=world(); sh.days[0].eveningCount={'32oz':21,'16oz':19,'8oz':38,'2oz':41,c5s:56,c5l:27,set:22}; sh.days[0].payments.cash=95; sh.days[0].payments.square=300;
  ctx.faireSquareDay1V113(d);
  chk('3b. his own night count and money stay',[sh.days[0].eveningCount['32oz'],sh.days[0].payments.cash,sh.days[0].payments.square],[21,95,300]);
  chk('3c. Sunday opening still filled',row(sh.days[1].morningCount),COUNT); }
{ const {d,sh}=world(); sh.days[1].morningCount={'32oz':19}; ctx.faireSquareDay1V113(d);
  chk('3d. his own Sunday opening stays',sh.days[1].morningCount['32oz'],19); }
{ const {d,sh}=world(); sh.days[0].locked=true; ctx.faireSquareDay1V113(d);
  chk('3e. locked Saturday not touched',[sh.days[0].eveningCount==null,sh.days[0].payments.cash||0],[true,0]); }

R.section('4. Waits for the pack, wired in');
{ const {d,sh}=world(false); const r=ctx.faireSquareDay1V113(d);
  chk('4a. not packed yet: waits',[r.done,sh.days[0].eveningCount==null],[false,true]); }
{ const {d,sh}=world(false); ctx.applyOneTimeUpdates(d); const s=d.shows.find(x=>x.id===sh.id);
  chk('4b. one load packs (v112) then counts (v113)',[row(s.packedInventory),row(s.days[0].eveningCount),d._applied['faire_square_day1_v113']],[PACK,COUNT,true]);
  const s1=JSON.stringify(s); ctx.applyOneTimeUpdates(d);
  chk('4c. second load changes nothing',JSON.stringify(s)===s1,true);
  chk('4d. app is v113 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=113,true); }

R.done();
