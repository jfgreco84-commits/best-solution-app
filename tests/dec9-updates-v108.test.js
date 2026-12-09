// v108 — Dec 9 updates: NY phone order shipping + Square, Dec 4 website order, T.J. paid in full,
// shipping status on mailed orders. SYNTHETIC FIXTURES ONLY.
//
//   node tests/dec9-updates-v108.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter();
const chk=R.check;
const {ctx}=boot();
const show=(name,date,pay)=>{ const s=ctx.buildPlannedShow({name,location:'Somewhere, IL',startDate:date,numDays:1}); s.status='completed'; if(pay!=null)s.days[0].repPay={rep_tj:pay}; return s; };
const board=()=>({v:7,inventory:{'2oz':40,c5s:30,c5l:254,set:5},
  shows:[show('Show A','2026-11-06',150),show('Show B','2026-11-13',120),show('Show C','2026-11-21',240),show('Future','2027-02-19',100)],
  reps:[{id:'rep_tj',name:'T.J.',isSelf:false,active:true,payments:[]},{id:'rep_les',name:'Les',isSelf:false,active:true,payments:[]}],
  prices:{},settings:{onlineSales:[{id:'ol_2026_07_07_web',date:'2026-07-07',items:[{sku:'8oz',qty:1}],amount:25,postage:0,buyer:'Website order, Oregon IL',method:'Venmo',note:'first'}]},_applied:{}});
const by=(d,id)=>d.settings.onlineSales.find(x=>x.id===id);
const tj=d=>d.reps.find(r=>r.id==='rep_tj');
const sum=L=>Math.round(L.reduce((t,p)=>t+p.amount,0)*100)/100;
const owed=d=>Math.round(d.shows.filter(s=>s.startDate<='2026-12-09').reduce((t,s)=>t+ctx.repShowPay(s,'rep_tj'),0)*100-sum(tj(d).payments)*100)/100;

R.section('1. New York phone order');
{ const d=board(); ctx.nov16PhoneSaleV107(d); const x=by(d,'ol_2026_11_16_phone');
  chk('1a. a fresh v107 record lands final: about $8, approximate, Square',[x.postage,x.shipStatus,x.method],[8,'approx','Square']);
  chk('1b. the $6.46 stays visible in the note, marked not confirmed',/6\.46/.test(x.note)&&/not confirmed/.test(x.note),true); }
{ const d=board(); d.settings.onlineSales.push({id:'ol_2026_11_16_phone',date:'2026-11-16',items:[{sku:'c5l',qty:1}],amount:30,postage:6.46,buyer:'Phone order, New York',method:'',note:'old'});
  ctx.dec9UpdatesV108(d); const x=by(d,'ol_2026_11_16_phone');
  chk('1c. a record from the first v107 draft is corrected',[x.postage,x.shipStatus,x.method],[8,'approx','Square']); }
{ const d=board(); d.settings.onlineSales.push({id:'ol_2026_11_16_phone',date:'2026-11-16',items:[{sku:'c5l',qty:1}],amount:30,postage:7.85,shipStatus:'label',buyer:'Phone order, New York',method:'Venmo',note:'mine'});
  ctx.dec9UpdatesV108(d); const x=by(d,'ol_2026_11_16_phone');
  chk('1d. numbers he set himself are kept',[x.postage,x.shipStatus,x.method,x.note],[7.85,'label','Venmo','mine']); }

R.section('2. Dec 4 website order');
{ const d=board(); ctx.dec9UpdatesV108(d); const x=by(d,'ol_2026_12_04_web');
  chk('2a. $50, Square, $6.46 shipping as reported',[x.amount,x.method,x.postage,x.shipStatus,x.date],[50,'Square',6.46,'reported','2026-12-04']);
  chk('2b. two 2oz and one C5-S',JSON.stringify(x.items),'[{"sku":"2oz","qty":2},{"sku":"c5s","qty":1}]');
  chk('2c. garage: 2oz -2, C5-S -1, nothing else',[d.inventory['2oz'],d.inventory.c5s,d.inventory.c5l,d.inventory.set],[38,29,254,5]);
  chk('2d. buyer is a place and a repeat tag only',x.buyer,'Website order, Oregon IL (repeat customer, 2nd order)');
  chk('2e. the July order is tagged as the same buyer',[by(d,'ol_2026_07_07_web').buyer,/ordered again Dec 4/.test(by(d,'ol_2026_07_07_web').note)],['Website order, Oregon IL (repeat customer, 1st order)',true]);
  chk('2f. profit = 50 − 6.46 − bottles',Math.round(ctx.olSaleProfit(x)*100)/100,Math.round((50-6.46-ctx.olSaleCost(x))*100)/100); }
{ const d=board(); d.settings.onlineSales.push({id:'ol_mine',date:'2026-12-05',items:[{sku:'set',qty:1},{sku:'2oz',qty:1}],amount:50,postage:0}); ctx.dec9UpdatesV108(d);
  chk('2g. one he already typed in is kept, ours not added, garage not moved',[!!by(d,'ol_2026_12_04_web'),d.inventory['2oz'],d.inventory.c5s],[false,40,30]); }

R.section('3. T.J. paid in full');
{ const d=board(); ctx.dec9UpdatesV108(d); const P=tj(d).payments;
  chk('3a. one line per show with a balance, $510 in all',[P.length,sum(P)],[3,510]);
  chk('3b. no date invented, his words in the note',P.map(p=>[p.date,p.note]),[['',ctx.TJ_PAID_NOTE_V108],['',ctx.TJ_PAID_NOTE_V108],['',ctx.TJ_PAID_NOTE_V108]]);
  chk('3c. each line tied to its show for the right amount',P.map(p=>p.amount),[150,120,240]);
  chk('3d. balance is $0',owed(d),0);
  chk('3e. a show that has not happened is not paid',P.some(p=>p.showId===d.shows[3].id),false);
  chk('3f. another rep is untouched',d.reps[1].payments.length,0); }
{ const d=board(); tj(d).payments=[{id:'a',date:'2026-11-07',amount:150,showId:d.shows[0].id},{id:'b',date:'2026-11-22',amount:100,note:'no show'}]; ctx.dec9UpdatesV108(d);
  chk('3g. what he already logged counts first: only the $260 left is added',[sum(tj(d).payments.filter(p=>p.by==='v108')),owed(d)],[260,0]); }
{ const d=board(); d.reps[0].id='rep_x9'; d.shows.forEach(s=>{ if(s.days[0].repPay)s.days[0].repPay={rep_x9:s.days[0].repPay.rep_tj}; }); ctx.dec9UpdatesV108(d);
  chk('3h. found by name when the id differs',sum(d.reps[0].payments),510); }
{ const d=board(); d.reps=[d.reps[1]]; ctx.dec9UpdatesV108(d); chk('3i. no T.J. on the roster: nothing invented',d.reps[0].payments.length,0); }

R.section('4. Runs once from applyOneTimeUpdates');
// Other one-time updates move the garage and seed pay too, so compare against the same board with this update switched off.
const v108=d=>sum(tj(d).payments.filter(p=>p.by==='v108'));
const base=()=>{ const d=board(); d._applied['dec9_updates_v108']=true; ctx.applyOneTimeUpdates(d); ctx.applyOneTimeUpdates(d); return d; };
{ const d=board(); ctx.applyOneTimeUpdates(d); const once=v108(d), n=tj(d).payments.filter(p=>p.by==='v108').length; ctx.applyOneTimeUpdates(d); const b=base();
  // (another seeded update sets the 2oz shelf outright on a blank board, so the C5-S shelf is the clean measure here)
  chk('4a. marker set, one order, C5-S moved once across two loads',[!!d._applied['dec9_updates_v108'],d.settings.onlineSales.filter(x=>x.id==='ol_2026_12_04_web').length,b.inventory.c5s-d.inventory.c5s],[true,1,1]);
  chk('4b. T.J. settled on the first load, nothing added on the second, nothing on the switched-off board',[once>0,v108(d)===once,tj(d).payments.filter(p=>p.by==='v108').length===n,v108(b)],[true,true,true,0]); }

R.section('5. Shipping status');
{ chk('5a. no number = none, never $0 guessed',ctx.olShipState({postage:0}),'none');
  chk('5b. a number with no status reads as his number',ctx.olShipState({postage:13}),'reported');
  chk('5c. approx and label carry through',[ctx.olShipState({postage:8,shipStatus:'approx'}),ctx.olShipState({postage:6,shipStatus:'label'})],['approx','label']);
  chk('5d. a status with no number is still none',ctx.olShipState({postage:'',shipStatus:'label'}),'none');
  chk('5e. approx shows with a ~',ctx.olShipText({postage:8,shipStatus:'approx'}).charAt(0),'~');
  chk('5f. missing shows as not entered',ctx.olShipText({postage:0}),'not entered'); }

R.done();
