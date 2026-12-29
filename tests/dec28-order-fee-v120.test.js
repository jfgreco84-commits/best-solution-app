// v120: Dec 28 website order ($50, 32oz + C5-S) and the Square fee back to 3%. SYNTHETIC FIXTURES ONLY.
//   node tests/dec28-order-fee-v120.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check, {ctx}=boot();
const board=(sales,fee)=>({v:7,inventory:{'32oz':98,c5s:133,'2oz':217},shows:[],reps:[],prices:{},_applied:{},
  settings:{sqFee:fee===undefined?0:fee,onlineSales:sales||[]}});
const find=d=>d.settings.onlineSales.find(x=>x.id==='ol_2026_12_28_web');

R.section('1. The order');
{ const d=board(); ctx.dec28OrderFeeV120(d); const x=find(d);
  chk('1a. $50, Square, Dec 28',[x.amount,x.method,x.date],[50,'Square','2026-12-28']);
  chk('1b. one 32oz and one C5-S',x.items,[{sku:'32oz',qty:1},{sku:'c5s',qty:1}]);
  chk('1c. garage: one of each off, nothing else',d.inventory,{'32oz':97,c5s:132,'2oz':217});
  chk('1d. postage is flagged as not entered, never guessed',ctx.olShipState(x),'none');
  chk('1e. buyer is a place only',x.buyer,'Website order, Cherry Hill NJ');
  ctx.dec28OrderFeeV120(d); chk('1f. a second run adds nothing',[d.settings.onlineSales.length,d.inventory['32oz']],[1,97]); }
{ const d=board([{id:'mine',date:'2026-12-29',items:[{sku:'32oz',qty:1},{sku:'c5s',qty:1}],amount:50,postage:9}]); ctx.dec28OrderFeeV120(d);
  chk('1g. one he typed in himself is not doubled',[d.settings.onlineSales.length,d.inventory['32oz'],d.inventory.c5s],[1,98,133]); }
{ const d=board([{id:'ol_2026_12_04_web',date:'2026-12-04',items:[{sku:'2oz',qty:2},{sku:'c5s',qty:1}],amount:50}]); ctx.dec28OrderFeeV120(d);
  chk('1h. the Dec 4 $50 order is not mistaken for it',d.settings.onlineSales.length,2); }

R.section('2. The Square fee');
{ const d=board(); ctx.dec28OrderFeeV120(d); chk('2a. 0% goes back to 3%',d.settings.sqFee,0.03); }
{ const d=board([],0.026); ctx.dec28OrderFeeV120(d); chk('2b. a rate he set himself is kept',d.settings.sqFee,0.026); }

R.section('3. Runs once');
{ const d=board(); ctx.applyOneTimeUpdates(d); const n=()=>d.settings.onlineSales.filter(x=>x.id==='ol_2026_12_28_web').length;
  chk('3a. marked and applied',[d._applied['dec28_order_fee_v120'],n(),d.settings.sqFee],[true,1,0.03]);
  d.settings.sqFee=0; d.settings.onlineSales=d.settings.onlineSales.filter(x=>x.id!=='ol_2026_12_28_web'); ctx.applyOneTimeUpdates(d);
  chk('3b. if he deletes it or sets 0% later, it stays his way',[n(),d.settings.sqFee],[0,0]);
  chk('3c. app is v120 or later',parseInt(ctx.APP_VERSION.slice(1),10)>=120,true); }
R.done();
