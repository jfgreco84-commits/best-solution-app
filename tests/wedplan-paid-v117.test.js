// v117: WedPlan Madison booth logged as paid. SYNTHETIC FIXTURES ONLY.
//
//   node tests/wedplan-paid-v117.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check, {ctx}=boot();
const blank=()=>({v:7,inventory:{},shows:[],reps:[],prices:{},settings:{},_applied:{}});
const wp=d=>d.shows.find(s=>/wedplan/i.test(s.name||''));
const sum=s=>(s.boothPayments||[]).reduce((a,p)=>a+p.amount,0);
// A device that has v111 but not v117 yet.
const before=()=>{ const d=blank(); ctx.wedplanMadison2027V111(d); return d; };

R.section('1. Logged once');
{ const d=before(), s=wp(d); chk('1a. starts unpaid',sum(s),0);
  chk('1b. adds $990',ctx.wedplanPaidV117(d),{done:true,added:990}); ctx.S=d;
  chk('1c. nothing owed',ctx.boothBalance(s),0);
  chk('1d. notes say paid, old lines gone',[/PAID IN FULL/.test(s.notes),/NOT RECORDED|get the \$990/.test(s.notes)],[true,false]);
  chk('1e. booking: balance 0, only hours left to do',[s.booking.balance,s.booking.todo.length],[0,1]);
  chk('1f. hours still flagged',s.hoursNeedConfirm,true);
  ctx.wedplanPaidV117(d); chk('1g. never twice',[sum(s),s.boothPayments.length],[990,1]); }
R.section('2. His own entries win');
{ const d=before(); wp(d).boothPayments=[{id:'x',amount:990,date:'2026-12-21'}]; ctx.wedplanPaidV117(d); chk('2a. already logged by hand',[sum(wp(d)),wp(d).boothPayments.length],[990,1]); }
{ const d=before(); wp(d).boothPayments=[{id:'x',amount:400,date:'2026-12-19'}]; ctx.wedplanPaidV117(d); chk('2b. part paid: only the rest',sum(wp(d)),990); }
{ const d=blank(); chk('2c. waits for the show',ctx.wedplanPaidV117(d).done,false); }
R.section('3. Full load');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d); chk('3a. paid once, marker set',[sum(wp(d)),d._applied.wedplan_paid_v117],[990,true]); }
if(R.done)R.done(); else if(R.finish)R.finish();
