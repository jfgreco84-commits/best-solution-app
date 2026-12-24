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
  chk('1b. adds $990',ctx.wedplanPaidV117(d),{done:true,added:990,hours:2}); ctx.S=d;
  chk('1c. nothing owed',ctx.boothBalance(s),0);
  chk('1d. notes say paid, old lines gone',[/PAID IN FULL/.test(s.notes),/NOT RECORDED|get the \$990/.test(s.notes)],[true,false]);
  chk('1e. booking: balance 0, only move-in left to do',[s.booking.balance,s.booking.todo.map(x=>x.what)],[0,['Get move-in times']]);
  chk('1f. hours 11 to 4 both days, no longer flagged',[s.days.map(y=>y.openTime+'-'+y.closeTime),s.hoursNeedConfirm,s.hoursVerified,/HOURS: 11 AM to 4 PM/.test(s.notes)],[['11:00-16:00','11:00-16:00'],false,true,true]);
  ctx.wedplanPaidV117(d); chk('1g. never twice',[sum(s),s.boothPayments.length],[990,1]); }
R.section('2. His own entries win');
{ const d=before(); wp(d).boothPayments=[{id:'x',amount:990,date:'2026-12-21'}]; ctx.wedplanPaidV117(d); chk('2a. already logged by hand',[sum(wp(d)),wp(d).boothPayments.length],[990,1]); }
{ const d=before(); wp(d).boothPayments=[{id:'x',amount:400,date:'2026-12-19'}]; ctx.wedplanPaidV117(d); chk('2b. part paid: only the rest',sum(wp(d)),990); }
{ const d=blank(); chk('2c. waits for the show',ctx.wedplanPaidV117(d).done,false); }
{ const d=before(); wp(d).days[0].openTime='10:00'; wp(d).days[0].closeTime='15:00'; ctx.wedplanPaidV117(d); chk('2d. hours he typed stay',wp(d).days.map(y=>y.openTime),['10:00','11:00']); }
R.section('3. Full load');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d); chk('3a. paid once, marker set',[sum(wp(d)),d._applied.wedplan_paid_v117],[990,true]); }
if(R.done)R.done(); else if(R.finish)R.finish();
