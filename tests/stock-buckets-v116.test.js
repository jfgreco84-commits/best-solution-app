// v116: Garage, Truck, TJ, Batman and Martone on the Stock page, and the Dec 23 count.
//
//   node tests/stock-buckets-v116.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check;
const K=['32oz','16oz','8oz','2oz','c5s','c5l','set'];
const row=o=>K.map(k=>(o||{})[k]||0), obj=a=>Object.fromEntries(K.map((k,i)=>[k,a[i]]));
function world(o){ o=o||{}; const x=boot().ctx;
  const sh=x.buildPlannedShow({name:'Holiday Faire at the Square',location:'Aurora, IL',startDate:'2026-12-19',numDays:2,boothCost:160,miles:77,boothPayments:[]});
  sh.status=o.open?'active':'completed'; if(!o.open)sh.returned=obj([0,0,0,0,0,0,0]);
  const S=x.S; S.shows=[sh]; S.inventory=obj([110,95,159,220,325,183,37]);
  S.settings=S.settings||{}; S.settings.tjStock=obj([10,12,43,48,107,11,0]); S.settings.garageLog=o.log||[]; delete S.settings.truckStock; delete S.settings.martoneOwes;
  S.batmanBorrow=obj([-13,-76,-37,96,234,-81,0]); S._applied=S._applied||{}; delete S._applied.stock_count_dec23_v116; return {x,S}; }

R.section('1. The count sheet lands exactly');
{ const {x,S}=world(); const tj=JSON.stringify(S.settings.tjStock), bm=JSON.stringify(S.batmanBorrow);
  chk('1a. done',x.stockCountDec23V116(S).done,true);
  chk('1b. garage',row(S.inventory),[98,96,172,217,133,139,25]);
  chk('1c. truck',row(x.truckStockNow()),[12,19,0,0,0,0,0]);
  chk('1d. Martone',row(x.martoneNow()),[0,0,0,0,194,81,0]);
  chk('1e. TJ and Batman untouched',[JSON.stringify(S.settings.tjStock)===tj,JSON.stringify(S.batmanBorrow)===bm],[true,true]);
  const T=x.stockTally(), col=c=>T.rows.map(r=>r[c]);
  chk('1f. on hand',col('hand'),[120,127,215,265,240,150,25]);
  chk('1g. Batman, + he owes / - you owe',col('batman'),[13,76,37,-96,-234,81,0]);
  chk('1h. settled',col('net'),[133,203,252,169,200,312,25]);
  chk('1i. totals',[T.tot.garage,T.tot.truck,T.tot.tj,T.tot.hand,T.tot.batman,T.tot.martone,T.tot.net],[880,31,231,1142,-123,275,1294]);
  chk('1j. Master Inventory and Home = on hand',[row(x.masterInv()),x.homeCtx().invUnits],[[120,127,215,265,240,150,25],1142]);
  chk('1k. Batman split',[x.bmSplit().he,x.bmSplit().you],[207,330]);
  chk('1l. one garage log entry',[S.settings.garageLog.length,row(S.settings.garageLog[0].changes)],[1,[-12,1,13,-3,-192,-44,-12]]);
  chk('1m. counted, nothing since',x.garageStamp().since,0); }

R.section('2. When it must not run');
{ const {x,S}=world({open:true}); const b=JSON.stringify(S.inventory); chk('2a. waits while Aurora is open',[x.stockCountDec23V116(S).done,JSON.stringify(S.inventory)===b],[false,true]); }
{ const {x,S}=world({log:[{ts:'2026-12-25T10:00:00.000Z',why:'Online sale',changes:{c5s:-1}}]}); const b=JSON.stringify(S.inventory);
  chk('2b. garage moved after the count: nothing overwritten',[x.stockCountDec23V116(S).skipped,JSON.stringify(S.inventory)===b,row(x.truckStockNow())],[true,true,[0,0,0,0,0,0,0]]); }
{ const {x,S}=world(); x.applyOneTimeUpdates(S); chk('2c. runs from applyOneTimeUpdates',row(S.inventory),[98,96,172,217,133,139,25]);
  S.inventory.c5s=100; x.applyOneTimeUpdates(S); chk('2d. never twice',S.inventory.c5s,100); }

R.section('3. Moves');
{ const {x,S}=world(); x.stockCountDec23V116(S); const sum=o=>x.skuSum(o);
  chk('3a. load truck, master unchanged',[x.spotMove('truck','out',{'8oz':10}),S.inventory['8oz'],x.truckStockNow()['8oz'],sum(x.masterInv())],[10,162,10,1142]);
  chk('3b. truck back, never more than it has',[x.spotMove('truck','back',{'8oz':99}),S.inventory['8oz']],[10,172]);
  chk('3c. refills back: owed down, on hand up',[x.spotMove('martone','back',{c5s:100}),x.martoneNow().c5s,S.inventory.c5s,sum(x.masterInv())],[100,94,233,1242]);
  chk('3d. send to refill: on hand down',[x.spotMove('martone','out',{c5l:9}),x.martoneNow().c5l,S.inventory.c5l,sum(x.masterInv())],[9,90,130,1233]);
  chk('3e. settled total never changes on a move',x.stockTally().tot.net,1294);
  x.saveS(); chk('3f. survives a reload',row(boot({dd_bs_v7:JSON.stringify(S)}).ctx.truckStockNow()),[12,19,0,0,0,0,0]); }

R.section('4. Screens');
{ const {x,S}=world(); x.stockCountDec23V116(S); const out={innerHTML:''}; x.pg=()=>out; const v={};
  ['garage','truck','tj','batman','martone','shows','all'].forEach(k=>{ x.setStockView(k); v[k]=out.innerHTML; });
  chk('4a. every tab on every view',Object.values(v).every(h=>['garage','truck','tj','batman','martone','shows','all'].every(k=>h.includes("setStockView('"+k+"')"))),true);
  chk('4b. no undefined or NaN',Object.values(v).some(h=>/undefined|NaN/.test(h)),false);
  chk('4c. Batman inside Stock',/He owes you[\s\S]*207[\s\S]*You owe him[\s\S]*330/.test(v.batman),true);
  chk('4d. tally on Everything',/Final tally[\s\S]*1142[\s\S]*1294/.test(v.all),true);
  chk('4e. Master Inventory shows the truck',/31 in the truck/.test(x.secInventory(x.homeCtx())),true); }
R.done();
