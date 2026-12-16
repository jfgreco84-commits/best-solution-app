// v109: a closing show can leave its leftover with TJ (TJ's Stock) instead of the garage,
// and the Dec 12 A Fair to Remember, Christmas close is moved from the garage to TJ.
// SYNTHETIC FIXTURES.
//
//   node tests/return-to-tj-v109.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check;
const sum=(x,o)=>x.SKUS.reduce((t,s)=>t+(parseInt(o[s.key])||0),0);
const mk=(x,crew)=>{ const sh=x.buildPlannedShow({name:'Test Show',location:'Somewhere, WI',startDate:'2026-12-12',numDays:1});
  sh.status='active'; sh.repIds=crew; sh.packedInventory={'8oz':10,c5s:20}; sh.days[0].morningCount={'8oz':10,c5s:20}; sh.days[0].eveningCount={'8oz':7,c5s:15};
  x.S.shows.push(sh); return sh; };

R.section('1. TJ-only show: leftover goes on TJ\'s Stock, garage untouched');
{ const x=boot().ctx; const sh=mk(x,['rep_tj']); const g0=sum(x,x.S.inventory);
  chk('1a. defaults to TJ',x.showReturnsToTj(sh),true);
  x.confirmEndShow(sh.id);
  chk('1b. closed, remembered',[sh.status,sh.returnedTo],['completed','tj']);
  chk('1c. TJ has the leftover',[x.tjNow()['8oz'],x.tjNow().c5s],[7,15]);
  chk('1d. garage untouched',sum(x,x.S.inventory),g0);
  chk('1e. TJ log',x.S.settings.tjLog.slice(-1)[0].why,'Left over from Test Show');
  x.confirmEndShow(sh.id); chk('1f. second tap adds nothing',sum(x,x.tjNow()),22);
  sh.days[0].eveningCount.c5s=13; x.saveS();
  chk('1g. count fixed after close follows on TJ, not the garage',[x.tjNow().c5s,sum(x,x.S.inventory)],[13,g0]);
  x.confirm=()=>true; x.reopenShow(sh.id);
  chk('1h. reopen takes it back off TJ',[sh.status,sum(x,x.tjNow()),sum(x,x.S.inventory)],['active',0,g0]); }

R.section('2. Other shows still go to the garage; the pick wins either way');
{ const x=boot().ctx; const sh=mk(x,['rep_tj','rep_dave']); const g0=sum(x,x.S.inventory);
  chk('2a. mixed crew defaults to garage',x.showReturnsToTj(sh),false);
  x.confirmEndShow(sh.id);
  chk('2b. garage up, TJ zero',[sum(x,x.S.inventory)-g0,sum(x,x.tjNow()),sh.returnedTo],[22,0,undefined]); }
{ const x=boot().ctx; const sh=mk(x,['rep_les']); const g0=sum(x,x.S.inventory);
  x.setReturnTo(sh.id,'tj','endShow'); x.confirmEndShow(sh.id);
  chk('2c. picked TJ on the close screen',[sum(x,x.tjNow()),sum(x,x.S.inventory)-g0],[22,0]); }
{ const x=boot().ctx; const sh=mk(x,['rep_tj']); const g0=sum(x,x.S.inventory);
  x.setReturnTo(sh.id,'garage','endShow'); x.confirmEndShow(sh.id);
  chk('2d. picked garage on a TJ show',[sum(x,x.tjNow()),sum(x,x.S.inventory)-g0],[0,22]); }
{ const x=boot().ctx; const sh=mk(x,['rep_tj']); let ok=true; try{ x.showEndModal(sh.id); x.endShow(sh.id); }catch(e){ ok=false; }
  chk('2e. both close screens render',ok,true); }

R.section('3. One-time: Dec 12 Christmas close moves from the garage to TJ');
const RET={'32oz':10,'16oz':12,'8oz':43,'2oz':48,c5s:107,c5l:11,set:0};
const board=(x,tj)=>{ const sh=x.buildPlannedShow({name:'A Fair to Remember, Christmas',location:'West Bend, WI',startDate:'2026-12-12',numDays:1});
  sh.status='completed'; sh.repIds=['rep_tj']; sh.returned={...RET};
  return {v:7,inventory:{'32oz':122,'16oz':108,'8oz':214,'2oz':293,c5s:456,c5l:205,set:21},shows:[sh],reps:[],prices:{},settings:{tjStock:tj},_applied:{}}; };
{ const x=boot().ctx; const d=board(x,{...RET}); const r=x.fairXmasToTjV109(d);
  chk('3a. garage gives the 231 back',[d.inventory['32oz'],d.inventory['16oz'],d.inventory['8oz'],d.inventory['2oz'],d.inventory.c5s,d.inventory.c5l,d.inventory.set],[112,96,171,245,349,194,21]);
  chk('3b. TJ already typed it: not added twice',[sum(x,d.settings.tjStock),r.tjHasIt],[231,true]);
  chk('3c. show remembers TJ',d.shows[0].returnedTo,'tj');
  chk('3d. garage history line',/stays with TJ/.test(d.settings.garageLog.slice(-1)[0].why),true);
  const g=sum(x,d.inventory); x.fairXmasToTjV109(d); chk('3e. running again moves nothing',sum(x,d.inventory),g); }
{ const x=boot().ctx; const d=board(x,{}); x.fairXmasToTjV109(d);
  chk('3f. TJ empty: leftover is added to TJ',[sum(x,d.settings.tjStock),d.settings.tjLog.length],[231,1]); }
{ const x=boot().ctx; const d=board(x,{}); d.shows[0].status='active'; delete d.shows[0].returned; const g=sum(x,d.inventory); x.fairXmasToTjV109(d);
  chk('3g. not closed yet: nothing moves, close will go to TJ',[sum(x,d.inventory),d.shows[0].returnTo],[g,'tj']); }
{ const x=boot().ctx; const d=board(x,{...RET}); x.applyOneTimeUpdates(d); x.applyOneTimeUpdates(d);
  // older one-time updates also move this synthetic garage, so compare with a board that skips only v109
  const b=board(x,{...RET}); b._applied['fair_xmas_to_tj_v109']=true; x.applyOneTimeUpdates(b); x.applyOneTimeUpdates(b);
  chk('3h. marker set, 231 moved once across two loads',[!!d._applied['fair_xmas_to_tj_v109'],sum(x,b.inventory)-sum(x,d.inventory),sum(x,d.settings.tjStock)],[true,231,231]); }
R.done();
