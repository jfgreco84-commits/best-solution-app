// v107: TJ's Stock. A second place Froggy's bottles sit (with TJ, for the shows
// he is sent to). Still Froggy's stock, so it counts in Master Inventory.
// SYNTHETIC FIXTURES.
//
//   node tests/tj-stock-v107.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check;
const sum=(x,o)=>x.SKUS.reduce((t,s)=>t+(parseInt(o[s.key])||0),0);

R.section('1. Empty TJ stock changes nothing');
{ const x=boot().ctx;
  chk('1a. TJ starts at zero',sum(x,x.tjNow()),0);
  chk('1b. master = garage',sum(x,x.masterInv()),sum(x,x.S.inventory));
  chk('1c. Home total = garage',x.homeCtx().invUnits,sum(x,x.S.inventory)); }

R.section('2. Garage -> TJ and back keeps Master Inventory the same');
{ const x=boot().ctx; x.S.inventory['8oz']=50; x.S.inventory.c5s=100;
  const m0=sum(x,x.masterInv()), g0=sum(x,x.S.inventory);
  const r=x.tjMove('to',{'8oz':10,c5s:24}); x.saveS();
  chk('2a. moved',r.n,34);
  chk('2b. garage down',sum(x,x.S.inventory),g0-34);
  chk('2c. TJ up',[x.tjNow()['8oz'],x.tjNow().c5s],[10,24]);
  chk('2d. master unchanged',[sum(x,x.masterInv()),x.homeCtx().invUnits],[m0,m0]);
  const L=x.S.settings.tjLog; chk('2e. TJ log',[L.length,L[0].changes.c5s,L[0].why],[1,24,'From the garage']);
  const r2=x.tjMove('back',{'8oz':999}); x.saveS();
  chk('2f. back never takes more than TJ has',[r2.n,x.tjNow()['8oz'],x.S.inventory['8oz']],[10,0,50]);
  chk('2g. master still unchanged',sum(x,x.masterInv()),m0);
  const r3=x.tjMove('to',{c5s:9999});
  chk('2h. send never takes more than the garage has',[r3.n,x.S.inventory.c5s,x.tjNow().c5s],[76,0,100]); }

R.section('3. Counts typed on TJ\'s Stock add to master, garage untouched');
{ const x=boot().ctx; const g0=sum(x,x.S.inventory);
  x.adjTj('2oz',1); x.setTj('32oz','6'); x.adjTj('16oz',-1);
  chk('3a. TJ counts, never below zero',[x.tjNow()['2oz'],x.tjNow()['32oz'],x.tjNow()['16oz']],[1,6,0]);
  chk('3b. garage untouched',sum(x,x.S.inventory),g0);
  chk('3c. master = garage + TJ',sum(x,x.masterInv()),g0+7);
  chk('3d. logged',x.S.settings.tjLog.length,2); }

R.section('4. Stock page and Master Inventory render');
{ const x=boot().ctx; x.tjMove('to',{c5s:5}); x.go('stock');
  let ok=true; ['garage','tj','shows','all'].forEach(v=>{ try{ x.setStockView(v); }catch(e){ ok=false; } });
  chk('4a. every Stock view renders',ok,true);
  chk('4b. Master Inventory shows the split',/with TJ/.test(x.secInventory(x.homeCtx())),true);
  chk('4c. history card',/TJ's Stock History/.test(x.tjHistoryHTML()),true); }
R.done();
