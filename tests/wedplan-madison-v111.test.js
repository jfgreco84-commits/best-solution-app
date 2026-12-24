// v111: 2027 WedPlan Show, Madison, booked, payment not recorded. SYNTHETIC FIXTURES ONLY.
//
//   node tests/wedplan-madison-v111.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const blank=()=>({v:7,inventory:{},shows:[],reps:[],prices:{},settings:{},_applied:{}});
const find=d=>d.shows.filter(s=>/wed\s*plan/i.test((s.name||'')+' '+(s.notes||'')));
const paid=s=>Math.round((s.boothPayments||[]).reduce((a,p)=>a+(parseFloat(p.amount)||0),0)*100)/100;

R.section('1. The show on a full load');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.S=d; const L=find(d), s=L[0];
  chk('1a. exactly one show',L.length,1);
  chk('1b. name, place, start, days',[s.name,s.location,s.startDate,s.numDays,s.days.length],['WedPlan Show, Madison','Madison, WI','2027-01-09',2,2]);
  chk('1c. day labels Jan 9 and Jan 10',s.dates,['Jan 9','Jan 10']);
  chk('1d. booked: confirmed, planned',[s.confirmed,s.status],[true,'planned']);
  chk('1e. hours flagged as not confirmed',[s.hoursNeedConfirm,s.hoursVerified],[true,false]);
  chk('1f. booth $990, paid in full since v117',[s.boothCost,paid(s),Math.round(ctx.boothBalance(s)*100)/100],[990,990,0]);
  chk('1g. miles blank',s.miles,0);
  chk('1h. notes: booth 116, contract, declined, 4:00 PM rule',[/Booth 116/,/contract 3674/,/declined/,/4:00 PM Sunday/].map(r=>r.test(s.notes)),[true,true,true,true]);
  chk('1i. no em dashes in notes',/—/.test(s.notes),false);
  chk('1j. no contact email, phone or street address in the record',/@|\d{3}-\d{3}-\d{4}|Turkey Road/.test(JSON.stringify(s)),false);
  chk('1k. Allentown still there',d.shows.filter(x=>/allentown/i.test(x.name)).length,1); }

R.section('2. Reloads never duplicate');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d);
  delete d._applied['wedplan_madison_2027_v111']; ctx.applyOneTimeUpdates(d);
  const L=find(d);
  chk('2a. still one show',L.length,1);
  chk('2b. paid once, not doubled (v117)',paid(L[0]),990);
  chk('2c. notes not doubled',L[0].notes.split('WEDPLAN SHOW 2027').length-1,1); }

R.section('3. Typed in by hand first: adopted, not doubled');
{ const d=blank(); const own=ctx.buildPlannedShow({name:'Wedplan Madison',location:'',startDate:'2027-01-09',numDays:2});
  own.notes='my note'; own.boothCost=990; own.boothPayments=[{id:'x',amount:990,date:'2026-12-19',note:'mine'}]; d.shows.push(own);
  ctx.applyOneTimeUpdates(d); const L=find(d), s=L[0];
  chk('3a. still one show, his name and note kept',[L.length,s.name,/^my note/.test(s.notes)],[1,'Wedplan Madison',true]);
  chk('3b. his payment untouched, balance 0',[s.boothPayments.length,paid(s),Math.round(ctx.boothBalance(s)*100)/100],[1,990,0]);
  chk('3c. blanks filled: place, booking',[s.location,!!s.booking],['Madison, WI',true]); }

R.section('4. Version');
chk('4a. app is v111 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=111,true);
R.done();
