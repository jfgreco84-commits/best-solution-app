// v118: cost and sell under the two Batman numbers, and Martone's bottles in the Everything total.
//
//   node tests/batman-money-v118.test.js
'use strict';
const {boot,reporter}=require('./harness.js');
const R=reporter(), chk=R.check, x=boot().ctx, S=x.S, c=n=>Math.round(n*100)/100;
const money=()=>{const m=x.bmSplit();return [m.he,c(m.heCost),c(m.heSell),m.you,c(m.youCost),c(m.youSell)];};
S.prices={'32oz':25,'16oz':20,'8oz':15,'2oz':8,c5s:10,c5l:20,set:20};
S.batmanBorrow={'32oz':-13,'16oz':-76,'8oz':-37,'2oz':96,c5s:234,c5l:-81,set:0};
R.section('1. Totals');
const before=JSON.stringify([S.batmanBorrow,S.prices,S.costs,S.inventory]);
chk('1a. he owes 207, you owe 330, with cost and sell',money(),[207,936.79,4020,330,847.2,3108]);
const h=x.bmSplitHTML();
chk('1b. all four amounts on the page',['$936.79','$4,020.00','$847.20','$3,108.00'].map(v=>h.includes(v)),[true,true,true,true]);
chk('1c. each label twice',[h.split('Cost of goods').length-1,h.split('Potential sell').length-1],[2,2]);
chk('1d. display only, nothing changed',JSON.stringify([S.batmanBorrow,S.prices,S.costs,S.inventory])===before,true);
R.section('2. Live');
S.prices.c5s=12; chk('2a. follows a price change',money()[5],3576);
S.batmanBorrow={}; chk('2b. nothing owed is zero',money(),[0,0,0,0,0,0]);
R.section('3. Everything includes Martone, once');
{ const c2=boot().ctx, s2=c2.S; s2.prices={'32oz':25,'16oz':20,'8oz':15,'2oz':8,c5s:10,c5l:20,set:20}; s2.shows=[];
  s2.inventory={'32oz':98,'16oz':96,'8oz':172,'2oz':217,c5s:133,c5l:139,set:25};
  s2.settings=Object.assign(s2.settings||{},{truckStock:{'32oz':12,'16oz':19},tjStock:{'32oz':10,'16oz':12,'8oz':43,'2oz':48,c5s:107,c5l:11,set:0},martoneOwes:{c5s:194,c5l:81}});
  const out={innerHTML:''}, was=c2.pg; c2.pg=k=>k==='stock'?out:was(k); c2.setStockView('all'); const h2=out.innerHTML;
  chk('3a. 1,417 units, $4,929.24 cost, $20,345.00 sell',['>1,417<','>$4,929.24<','>$20,345.00<'].map(v=>h2.includes(v)),[true,true,true]);
  chk('3b. title names Martone',h2.includes('Shows + Martone owes you)'),true);
  chk('3c. size rows show his part',[h2.includes('194 Martone owes'),h2.includes('81 Martone owes')],[true,true]);
  const T=c2.stockTally().tot; chk('3d. tally and Master Inventory still leave him out of on hand',[T.hand,T.martone,c2.skuSum(c2.masterInv())],[1142,275,1142]);
  c2.setStockView('garage'); chk('3e. garage view unchanged',out.innerHTML.includes('>880<'),true); }
R.done&&R.done();
