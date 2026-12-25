// Every reference answer and lesson example: run here and in real bash, compare. Also check the judge.
const {Lab,EX,DATA,LESSONS,WHY,newLab,judge,expected,testLine}=require('./load.cjs'),{spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
let bad=0,n=0,miss=new Set;
const dump=(node,p)=>{for(const[k,x]of Object.entries(node.c)){const q=path.join(p,k);if(x.t==='d'){fs.mkdirSync(q);dump(x,q)}else fs.writeFileSync(q,x.d);fs.chmodSync(q,x.m)}};
const cmp=(name,v,line,script)=>{if(/(^|; )ls( |;|$)/.test(line)&&!/ls -l/.test(line))line=line.replace(/(^|; )ls(?= |;|$)/g,'$1ls -1');n++;const L=newLab(v,script),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ld'));dump(L.st.fs.c.home.c.student,dir);const r=spawnSync('bash',['-c',line],{cwd:dir,encoding:'utf8',env:{PATH:process.env.PATH,LC_ALL:'C',HOME:dir},timeout:5000}),e=L.run(line);fs.rmSync(dir,{recursive:true});
  if(/command not found/.test(r.stderr)){miss.add(name);return}if(/^ls -l|ls -la/.test(line)||/ls -l/.test(line)||/\bpwd\b/.test(line))return;
  const norm=s=>/^(find|grep -r)|awk .*for\(\w in/.test(line)?s.split('\n').sort().join('\n'):s;if(norm(r.stdout)!==norm(e.out)||r.status!==e.code){bad++;console.log(`### ${name} v${v}: ${line}\n real(${r.status}) ${JSON.stringify(r.stdout.slice(0,300))} ${r.stderr.slice(0,120)}\n ours(${e.code}) ${JSON.stringify(e.out.slice(0,300))} ${e.err.slice(0,120)}`)}};
for(const e of EX){for(const v of[0,1])if(e.sc)for(const a of e.sc)cmp(e.id,v,`bash script.sh ${a}`,e.sol);else cmp(e.id,v,e.sol+(e.after?'; '+e.after:''));
  if(!judge(e,e.sol).ok){bad++;console.log('judge rejects the reference answer',e.id)}if(judge(e,'echo nope').ok){bad++;console.log('judge accepts nonsense',e.id)}
  const x=expected(e);if(!x.trim()){bad++;console.log('empty expected',e.id)}
  if(!e.sc&&!e.after){const o=[0,1].map(v=>newLab(v).run(e.sol).out);if(o[0]===o[1])if(0)console.log('note: same output for both data sets',e.id)}}
for(const t in LESSONS)for(const S of LESSONS[t].s)for(const[x]of S.ex)cmp('lesson '+S.h,0,x);
for(const e of EX)if(!WHY[e.id]){bad++;console.log('no explanation for',e.id)}
console.log(`${EX.length} questions, ${n} runs, ${bad} problems; skipped (tool missing here): ${[...miss]}`);
