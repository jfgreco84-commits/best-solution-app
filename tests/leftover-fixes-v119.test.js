// v119: no count badge on the Stock tab, and plain-English sign-in errors.
// (The blank-field package rule is covered in passed-not-doing.test.js.)
//   node tests/leftover-fixes-v119.test.js
const {boot,reporter}=require('./harness.js');
const R=reporter(), H=boot();
if(H.bootError){ console.log('BOOT FAILED: '+H.bootError.stack); process.exit(1); }
R.section('=== SIGN-IN ERRORS ===');
for(const raw of ['Failed to fetch','Load failed','NetworkError when attempting to fetch resource.'])
  R.check('dropped connection reads plainly: '+raw,/^No connection to the cloud\./.test(H.run(`authErrMsg({message:${JSON.stringify(raw)}},'Sign in failed')`)),true);
R.check('a wrong password keeps its own message',H.run(`authErrMsg({message:'Invalid login credentials'},'Sign in failed')`)==='Invalid login credentials',true);
R.check('no message falls back',H.run(`authErrMsg(null,'Sign in failed')`)==='Sign in failed',true);
R.section('=== STOCK TAB ===');
R.check('nothing in the app adds a badge',!/className\s*=\s*'nb-badge'/.test(require('fs').readFileSync(require('path').join(__dirname,'..','BEST_SOLUTION_APP.html'),'utf8')),true);
R.done&&R.done();
