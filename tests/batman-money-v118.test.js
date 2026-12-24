// v118: cost of goods and potential sell price under the two Batman numbers.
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
R.done&&R.done();
