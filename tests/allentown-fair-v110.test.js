// v110: 2027 Great Allentown Fair booked, deposit paid. SYNTHETIC FIXTURES ONLY.
//
//   node tests/allentown-fair-v110.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const blank=()=>({v:7,inventory:{},shows:[],reps:[],prices:{},settings:{},_applied:{}});
const find=d=>d.shows.filter(s=>/allentown/i.test((s.name||'')+' '+(s.location||'')+' '+(s.notes||'')));
const paid=s=>Math.round((s.boothPayments||[]).reduce((a,p)=>a+(parseFloat(p.amount)||0),0)*100)/100;

R.section('1. The show on a full load');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.S=d; const L=find(d), s=L[0];
  chk('1a. exactly one show',L.length,1);
  chk('1b. name, place, start, days',[s.name,s.location,s.startDate,s.numDays,s.days.length],['Great Allentown Fair','Allentown, PA','2027-09-01',6,6]);
  chk('1c. day labels Sep 1 to Sep 6',s.dates,['Sep 1','Sep 2','Sep 3','Sep 4','Sep 5','Sep 6']);
  chk('1d. booked: confirmed, planned',[s.confirmed,s.status],[true,'planned']);
  chk('1e. hours by day',s.days.map(x=>x.openTime+'-'+x.closeTime),['16:00-22:00','12:00-22:00','12:00-22:00','12:00-22:00','12:00-22:00','12:00-21:00']);
  chk('1f. work hours (+1h setup)',s.days.map((x,i)=>ctx.dayWorkHours(s,i)),[7,11,11,11,11,10]);
  chk('1g. booth cost $732.60 = $720 + $12.60',s.boothCost,732.6);
  chk('1h. one payment, $372.60, Dec 17 2026, invoice on it',[s.boothPayments.length,paid(s),s.boothPayments[0].date,/26-668/.test(s.boothPayments[0].note)],[1,372.6,'2026-12-17',true]);
  chk('1i. balance reads $360.00',Math.round(ctx.boothBalance(s)*100)/100,360);
  chk('1j. balance due May 15 2027',s.depositDue,'2027-05-15');
  chk('1k. miles blank, no gas or lodging entered',[s.miles,(s.showExpenses||[]).length,!s.lodging],[0,0,true]);
  chk('1l. paid ahead, stays out of 2026 profit',ctx.isPaidAhead(s),true);
  chk('1m. booking carries booth, dates and to-dos',[s.booking.total,s.booking.cancelBy,s.booking.balanceDue,s.booking.balanceConfirmed,s.booking.todo.length],[720,'2027-01-01','2027-05-15',false,5]);
  chk('1n. notes: booth 346, Jan 1, May 15, COI, license, not confirmed',
    [/booth 346/,/Jan 1 2027 CANCELLATION/,/May 15 2027 BALANCE/,/COI/,/business license/,/NOT CONFIRMED/].map(r=>r.test(s.notes)),[true,true,true,true,true,true]);
  chk('1o. no em dashes in notes',/—/.test(s.notes),false);
  chk('1p. no contact email, phone or transaction id in the record',/@|\(\d{3}\)|\d{3}-\d{3}-\d{4}|16aq/.test(JSON.stringify(s)),false); }

R.section('2. Reloads never duplicate');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d);
  delete d._applied['allentown_fair_2027_v110']; ctx.applyOneTimeUpdates(d);
  const L=find(d);
  chk('2a. still one show',L.length,1);
  chk('2b. still one payment of $372.60',[L[0].boothPayments.length,paid(L[0])],[1,372.6]);
  chk('2c. notes not doubled',L[0].notes.split('GREAT ALLENTOWN FAIR 2027').length-1,1); }

R.section('3. Typed in by hand first: adopted, not doubled');
{ const d=blank(); const own=ctx.buildPlannedShow({name:'Allentown Fair',location:'',startDate:'2027-09-01',numDays:6});
  own.notes='my note'; own.boothCost=720; own.boothPayments=[{id:'x',amount:372.60,date:'2026-12-17',note:'mine'}]; d.shows.push(own);
  ctx.applyOneTimeUpdates(d); const L=find(d), s=L[0];
  chk('3a. still one show, his name and note kept',[L.length,s.name,/^my note/.test(s.notes)],[1,'Allentown Fair',true]);
  chk('3b. his payment and booth cost untouched',[s.boothPayments.length,paid(s),s.boothCost],[1,372.6,720]);
  chk('3c. blanks filled: place, hours, due date, booking',[s.location,s.days[0].openTime,s.days[5].closeTime,s.depositDue,!!s.booking],['Allentown, PA','16:00','21:00','2027-05-15',true]); }

R.section('4. Typed in with no money yet');
{ const d=blank(); const own=ctx.buildPlannedShow({name:'Great Allentown Fair',location:'Allentown, PA',startDate:'2027-09-01',numDays:6});
  own.confirmed=false; d.shows.push(own);
  ctx.applyOneTimeUpdates(d); const L=find(d), s=L[0];
  chk('4a. one show, deposit added once, balance $360, now booked',[L.length,paid(s),s.boothCost,Math.round(ctx.boothBalance(s)*100)/100,s.confirmed],[1,372.6,732.6,360,true]); }

R.section('5. Deadline alert');
{ const d=blank(); ctx.applyOneTimeUpdates(d); ctx.S=d;
  const a=ctx.depositAlerts(100000).filter(x=>/Allentown/.test(x.sh.name));
  chk('5a. shows up as a $360 balance due May 15 2027',a.map(x=>[x.due,Math.round(x.bal*100)/100]),[['2027-05-15',360]]);
  chk('5b. quiet until a week before',ctx.depositAlerts(7).some(x=>/Allentown/.test(x.sh.name)),false); }

R.section('6. Version');
chk('6a. app is v110 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=110,true);
R.done();
