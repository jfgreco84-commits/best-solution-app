// v112: Holiday Faire at the Square (Dec 19 2026) packed from the garage. SYNTHETIC FIXTURES ONLY.
//
//   node tests/faire-square-pack-v112.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const K=['32oz','16oz','8oz','2oz','c5s','c5l','set'];
const row=o=>K.map(k=>(o||{})[k]||0);
const WANT=[22,20,48,66,80,35,0];
const GARAGE={'32oz':122,'16oz':108,'8oz':214,'2oz':293,c5s:456,c5l:205,set:21};
function world(inv,name){
  const show=ctx.buildPlannedShow({name:name||'Holiday Faire at the Square',location:'Aurora, IL',startDate:'2026-12-19',numDays:2,boothCost:160,miles:77,boothPayments:[]});
  const d={v:7,inventory:{...(inv||GARAGE)},shows:[show],reps:[],prices:{'32oz':30,'16oz':25,'8oz':15,'2oz':10,c5s:10,c5l:25,set:20},settings:{},_applied:{}};
  ctx.S=d; return {d,sh:show};
}

R.section('1. Packs the show like Pack for Show');
{ const {d,sh}=world(); const r=ctx.faireSquarePackV112(d);
  chk('1a. done',r.done,true);
  chk('1b. packed 22/20/48/66/80/35, no sets',row(sh.packedInventory),WANT);
  chk('1c. 271 units total',row(sh.packedInventory).reduce((a,b)=>a+b,0),271);
  chk('1d. day 1 opening count = packed',row(sh.days[0].morningCount),WANT);
  chk('1e. day 2 opening untouched',sh.days[1].morningCount==null,true);
  chk('1f. garage down by exactly that',row(d.inventory),row(GARAGE).map((v,i)=>v-WANT[i]));
  chk('1g. show started',sh.status,'active');
  chk('1h. prices frozen',sh.prices.c5l,25);
  chk('1i. note has the count, no em dash',[/271 units/.test(sh.notes),/—/.test(sh.notes)],[true,false]);
  chk('1j. one inventory log row',sh.invLog.length,1);
  chk('1k. nothing short',r.short.length,0); }

R.section('2. Never packs twice');
{ const {d,sh}=world(); ctx.faireSquarePackV112(d); const inv=JSON.stringify(d.inventory), s1=JSON.stringify(sh);
  const r=ctx.faireSquarePackV112(d);
  chk('2a. skipped',r.skipped,true); chk('2b. garage untouched',JSON.stringify(d.inventory),inv); chk('2c. show untouched',JSON.stringify(sh),s1); }
{ const {d,sh}=world(); sh.status='active'; sh.packedInventory={'32oz':5}; const inv=JSON.stringify(d.inventory);
  const r=ctx.faireSquarePackV112(d);
  chk('2d. packed by hand first: left alone',[r.skipped,JSON.stringify(d.inventory)===inv,sh.packedInventory['32oz']],[true,true,5]); }

R.section('3. Waits for the show, never goes negative');
{ const d={v:7,inventory:{...GARAGE},shows:[],settings:{},_applied:{}}; ctx.S=d;
  const r=ctx.faireSquarePackV112(d);
  chk('3a. no show yet: not done, garage untouched',[r.done,JSON.stringify(d.inventory)===JSON.stringify(GARAGE)],[false,true]); }
{ const {d,sh}=world({...GARAGE,'32oz':10}); const r=ctx.faireSquarePackV112(d);
  chk('3b. short garage stops at 0, show gets what went',[d.inventory['32oz'],sh.packedInventory['32oz'],r.short.length],[0,22,1]); }
{ const {d,sh}=world(null,'Some Other Market'); const r=ctx.faireSquarePackV112(d);
  chk('3c. another show that day is not touched',[r.done,sh.status],[false,'planned']); }

R.section('4. Wired into the one-time updates');
{ const {d,sh}=world(); ctx.applyOneTimeUpdates(d); const s=d.shows.find(x=>x.id===sh.id);
  chk('4a. packed on load, marker set',[row(s.packedInventory),d._applied['faire_square_pack_v112']],[WANT,true]);
  ctx.applyOneTimeUpdates(d);
  chk('4b. second load does not pack again',[row(s.packedInventory),s.invLog.filter(e=>/v112/.test(e.type)).length],[WANT,1]);
  chk('4c. app is v112 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=112,true); }

R.done();
