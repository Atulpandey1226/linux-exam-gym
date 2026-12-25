{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const md=s=>s.split('`').map((x,i)=>i%2?`<code>${esc(x)}</code>`:esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')).join('');
const KEY='linux-exam-practice';let st={done:{},peek:{},code:{},mocks:[],mock:null};try{st={...st,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const EXAM=new Date(2027,0,10),day=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),daysLeft=()=>Math.round((EXAM-day(new Date))/864e5);
const PLAN=[['25 Dec','Files and permissions','files'],['26 Dec','grep and regex','grep'],['27 Dec','cut, sort, uniq, tr','pipes'],['28 Dec','sed: lesson and level 1','sed'],['29 Dec','sed: levels 2 and 3','sed'],['30 Dec','awk: lesson and level 1','awk'],['31 Dec','awk: level 2','awk'],['1 Jan','awk: level 3','awk'],['2 Jan','bash one-liners','bash'],['3 Jan','Scripts: arguments, if, case','script'],['4 Jan','Scripts: loops and functions','script'],['5 Jan','Scripts: level 3','script'],['6 Jan','First mock exam, then fix mistakes','mock'],['7 Jan','Weak spots','review'],['8 Jan','Second mock exam','mock'],['9 Jan','Light revision: cheat sheet, sleep early','sheet'],['10 Jan','Exam day','sheet']];
const LV=['','Easy','Medium','Hard'],byId=Object.fromEntries(EX.map(e=>[e.id,e])),name=t=>TOPICS.find(x=>x[0]===t)[1];
let shown=false,L=newLab(0),q=null,hi=0,mockOn=()=>st.mock&&!st.mock.end;

/* terminal */
const ansi=(s,cls)=>{const f=document.createDocumentFragment();let c='';for(const x of s.split(/(\x1b\[[\d;]*m)/)){const m=/^\x1b\[([\d;]*)m$/.exec(x);if(m){c=m[1]==='0'?'':m[1].split(';').map(n=>'c'+n).join(' ');continue}if(!x)continue;const e=document.createElement('span');e.className=(cls||'')+' '+c;e.textContent=x;f.append(e)}return f};
const line=(...n)=>{const d=document.createElement('div');d.append(...n);$('log').append(d);while($('log').childNodes.length>500)$('log').firstChild.remove()};
const prompt=()=>{const p=L.prompt();$('p1').replaceChildren(...(p.length>1?[ansi(p[0])]:[]));$('p2').replaceChildren(ansi(p[p.length-1]));$('scr').scrollTop=1e9};
const say=t=>{line(ansi(t,'c33'));prompt()};
const fresh=t=>{L=newLab(0);$('log').replaceChildren();if(t)line(ansi(t,'c33'));prompt()};
function run(s){const p=L.prompt(),asked=!!L.ask;if(p.length>1)line(ansi(p[0]));line(ansi(p[p.length-1]),document.createTextNode(s));
  const r=L.run(s);if(r.clear)$('log').replaceChildren();else if(r.items.length){const d=document.createElement('div');let n=0;for(const[k,x]of r.items){if(n>60000)break;n+=x.length;d.append(ansi(x,k==='e'?'er':''))}$('log').append(d)}
  hi=L.hist.length;if(L.editor)openEd();prompt();if(q&&!asked&&!q.sc&&s.trim()&&!r.clear)grade(s,r)}
$('cmd').addEventListener('keydown',e=>{const c=$('cmd');if(e.key==='Enter'){const v=c.value;c.value='';run(v)}
  else if(e.key==='Tab'&&!e.shiftKey&&c.value){e.preventDefault();tab()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();hist(e.key==='ArrowUp'?-1:1)}
  else if(e.ctrlKey&&e.key==='l'){e.preventDefault();$('log').replaceChildren()}else if(e.ctrlKey&&e.key==='c'&&c.selectionStart===c.selectionEnd){e.preventDefault();line(ansi(L.prompt().pop()),document.createTextNode(c.value+'^C'));c.value='';L.ask=null;prompt()}});
const tab=()=>{const c=$('cmd'),r=L.complete(c.value);if(r.c.length>1&&r.text===c.value){line(document.createTextNode(r.c.join('  ')));$('scr').scrollTop=1e9}c.value=r.text;c.focus()};
const hist=d=>{hi=Math.max(0,Math.min(L.hist.length,hi+d));const c=$('cmd');c.value=L.hist[hi]||'';c.focus();c.setSelectionRange(1e6,1e6)};
$('scr').addEventListener('click',()=>{if(!String(getSelection()))$('cmd').focus({preventScroll:true})});
$('keys').innerHTML=['Tab','↑','|','$',"'",'"','{','}','\\','Clear'].map(k=>`<button data-k="${esc(k)}"${k==='↑'?' aria-label="Previous command"':''}>${esc(k)}</button>`).join('')+'<button data-k="reset">Reset files</button>';
$('keys').addEventListener('click',e=>{const k=e.target.dataset.k,c=$('cmd');if(!k)return;if(k==='Tab')return tab();if(k==='↑')return hist(-1);if(k==='Clear'){$('log').replaceChildren();return}if(k==='reset')return fresh('Files are back to the start.');c.setRangeText(k,c.selectionStart,c.selectionEnd,'end');c.focus()});
/* nano */
const openEd=()=>{$('edn').textContent=L.editor.path;$('edt').value=L.editor.text;$('edm').textContent='';$('ed').hidden=false;$('edt').focus()},closeEd=()=>{$('ed').hidden=true;$('cmd').focus()};
$('eds').onclick=()=>{const m=L.editor.save($('edt').value);if(m)$('edm').textContent=m;else closeEd()};$('edc').onclick=closeEd;$('ed').addEventListener('keydown',e=>{if(e.key==='Escape')closeEd()});
const tabs=e=>{if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey){e.preventDefault();e.target.setRangeText('  ',e.target.selectionStart,e.target.selectionEnd,'end');e.target.dispatchEvent(new Event('input'))}};$('edt').addEventListener('keydown',tabs);

/* grading */
const msg=(c,h)=>{const m=$('msg');if(!m)return;m.className=c;m.innerHTML=h;m.scrollIntoView({block:'nearest'})};
const passed=()=>{if(mockOn()){st.mock.ok[q.id]=1}else if(!shown)st.done[q.id]=Date.now();save();msg('ok','Correct. It also works on a second set of files.'+(shown?' You looked at the answer, so it stays in Weak spots for now.':'')+(mockOn()?'':` <button class="go" id="nx">Next question</button><details><summary>Compare with the model answer</summary><pre>${esc(q.sol)}</pre><p style="color:var(--ink);font-weight:400">${esc(WHY[q.id])}</p></details>`));const b=$('nx');if(b){b.onclick=next;}head()};
const EXPLORE=/^\s*(ls|cat|cd|pwd|man|help|clear|less|more|history|nano|vim|vi|file|which|type)\b/;
function grade(s,r){let j;try{j=judge(q,s,L)}catch(e){j={ok:false}}if(j.ok)return passed();
  if(j.need&&EXPLORE.test(s))return;if(j.need){msg('bad','That does not use the tool this question asks for.');return}if(j.hard){msg('bad','The output fits these files, but not a second set with other names and numbers. Do not type fixed values; let the command find them.');return}
  if(EXPLORE.test(s)||r.err){if(r.err)msg('bad','Not yet. Read the error in the terminal: it usually names the problem.');return}
  if(q.after){msg('bad',md(`Not yet. After your command, \`${q.after}\` should show what is under "Expected result".`));return}
  const a=expected(q).replace(/\s+$/,'').split('\n'),b=r.out.replace(/\s+$/,'').split('\n');let i=0;while(i<a.length&&i<b.length&&a[i].trimEnd()===b[i].trimEnd())i++;
  msg('bad',`Not yet. First difference, on line ${i+1}:<pre>expected: ${esc(a[i]??'(nothing)')}\nyours:    ${esc(b[i]??'(nothing)')}</pre>`)}
function runScript(){const s=$('code').value,j=judge(q,s,L);L.write('/home/student/script.sh',nl(s));L.look('/home/student/script.sh').m=0o755;if(j.ok)return passed();if(j.need)return msg('bad','The script does not use what this question asks for.');
  const f=j.R.find(r=>!r.ok),n=j.R.filter(r=>r.ok).length;msg('bad',`${n} of ${j.R.length} tests pass. First one that fails${f.v?' (with a second set of files)':''}:<pre>$ ${esc(f.cmd)}\nexpected:\n${esc(f.want)}yours:\n${esc(f.got||'(nothing)')}${f.gc!==f.wc&&q.code?`exit code: expected ${f.wc}, yours ${f.gc}`:''}</pre>`)}
const next=()=>{const T=EX.filter(e=>e.t===q.t),i=T.indexOf(q),n=[...T.slice(i+1),...T.slice(0,i)].find(e=>!st.done[e.id]);location.hash=n?'q-'+n.id:q.t};

/* pages */
const P=$('pane'),cnt=t=>{const E=EX.filter(e=>!t||e.t===t);return[E.filter(e=>st.done[e.id]).length,E.length]};
const qrow=e=>`<a href="#q-${e.id}"><i class="${st.done[e.id]?'d':st.peek[e.id]?'m':''}">${st.done[e.id]?'Done':st.peek[e.id]?'Redo':LV[e.lvl]}</i><span>${md(e.q)}</span></a>`;
function head(){const d=daysLeft();$('left').textContent=mockOn()?clock():d>1?`${d} days to the exam`:d===1?'Exam tomorrow':d===0?'Exam today':'';const h=location.hash.slice(1)||'home';for(const a of $('nav').children)a.hash.slice(1)===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
function home(){const[a,b]=cnt(),i=Math.min(PLAN.length-1,Math.max(0,PLAN.length-1-daysLeft())),T=PLAN[i];
  P.innerHTML=`<h1>Practise until it is automatic</h1><p>Read a short lesson, then type real commands in the terminal. Every answer is checked on two sets of files. ${a} of ${b} questions done.</p>
  <div class="today"><p><b>Today, ${T[0]}:</b> ${T[1]}</p><div class="row"><button class="go" id="st">Start</button></div></div>
  ${TOPICS.map(([t,n])=>{const[x,y]=cnt(t);return`<a class="top" href="#${t}"><b>${n}</b><span>${x} of ${y}</span><span class="bar"><i style="width:${x/y*100}%"></i></span></a>`}).join('')}
  <details><summary>Full plan to 10 January</summary><table>${PLAN.map((p,k)=>`<tr class="${k===i?'now':''}"><td>${p[0]}</td><td><a href="#${p[2]}">${p[1]}</a></td></tr>`).join('')}</table></details>
  <p class="dim">Progress is saved in this browser only. If your course gave a syllabus, follow that first: this plan is a general one.</p>`;$('st').onclick=()=>location.hash=T[2]}
const out0=x=>{const r=newLab(0).run(x);return(r.items.map(i=>strip(i[1])).join('')).replace(/\n+$/,'')||'(prints nothing)'};
function topic(t){const E=EX.filter(e=>e.t===t),T=LESSONS[t];P.innerHTML=`<h1>${name(t)}</h1><p>${md(T.i)}</p><div class="row"><button class="go" id="tq">Go to the questions</button></div>${T.s.map(S=>`<h2>${esc(S.h)}</h2>${S.p.map(p=>`<p>${md(p)}</p>`).join('')}<table class="parts">${S.parts.map(([a,b])=>`<tr><td><code>${esc(a)}</code></td><td>${esc(b)}</td></tr>`).join('')}</table>${S.ex.map(([x,w])=>`<figure><div class="ex"><pre>${esc(x)}</pre><button data-run="${esc(x)}">Run</button></div><p>${esc(w)}</p><pre class="out" aria-label="Output">${esc(out0(x))}</pre></figure>`).join('')}${S.trap?`<p class="trap"><b>Common mistake.</b> ${md(S.trap)}</p>`:''}`).join('')}<h2 id="qh">Questions</h2><div class="qs">${E.map(qrow).join('')}</div>`;$('tq').onclick=()=>$('qh').scrollIntoView()}
function question(e){q=e;shown=false;const m=mockOn(),D=DATA(0),F=Object.keys(D).filter(f=>(e.q+' '+(e.sc?e.sol+e.sc.join(' '):'')).includes(f));fresh();
  const M=m?st.mock.ids:null,i=m?M.indexOf(e.id):0;
  P.innerHTML=`<p class="dim">${m?`Mock exam, question ${i+1} of ${M.length}`:`<a href="#${e.t}">${name(e.t)}</a> · ${LV[e.lvl]}`}</p><h1 style="font-size:24px;line-height:1.35;font-weight:400">${md(e.q)}</h1>
  ${e.sc?`<textarea id="code" spellcheck="false" autocapitalize="off" aria-label="script.sh">${esc(st.code[e.id]||'#!/bin/bash\n')}</textarea><div class="row"><button class="go" id="rt">Run the tests</button><span class="dim">Saved as script.sh, so you can also run it in the terminal.</span></div>`:'<p class="dim">Type your command in the terminal. Every command you enter is checked.</p>'}
  <div id="msg" aria-live="polite"></div>
  <details ${e.sc||m?'open':''}><summary>${e.sc?'Example runs':'Expected result'}</summary><pre>${esc(expected(e))}</pre></details>
  ${F.map(f=>`<details><summary>${f}</summary><pre>${esc(D[f])}</pre></details>`).join('')}
  ${m?`<div class="row">${i?'<button data-go="-1">Previous</button>':''}${i<M.length-1?'<button data-go="1">Next</button>':''}<button id="fin">Finish the exam</button></div>`:`<div class="row"><button id="hint">Hint</button><button id="ans">Show the answer</button><button id="skip">Skip</button></div><div id="help"></div>`}`;
  if(e.sc){$('code').oninput=()=>{st.code[e.id]=$('code').value;save();try{L.write('/home/student/script.sh',nl($('code').value));L.look('/home/student/script.sh').m=0o755}catch{}};$('code').addEventListener('keydown',tabs);$('rt').onclick=runScript;if(st.code[e.id]){L.write('/home/student/script.sh',nl(st.code[e.id]))}}
  if(m){P.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>location.hash='q-'+M[i+ +b.dataset.go]);$('fin').onclick=finish;if(st.mock.ok[e.id])msg('ok','Already answered correctly.')}
  else{$('hint').onclick=()=>$('help').innerHTML=`<p>${esc(e.hint)}</p>`;$('skip').onclick=next;$('ans').onclick=()=>{shown=true;st.peek[e.id]=1;delete st.done[e.id];save();$('help').innerHTML=`<pre>${esc(e.sol)}</pre><p><b>Why it works.</b> ${esc(WHY[e.id])}</p><p class="dim">Type it yourself rather than copying. It stays in Weak spots until you open this question again and solve it without looking.</p>`}}
  if(innerWidth>860)(e.sc?$('code'):$('cmd')).focus({preventScroll:true})}
/* mock exam */
const clock=()=>{const s=Math.max(0,Math.round((st.mock.until-Date.now())/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} left`};
const pick=(t,n)=>EX.filter(e=>e.t===t&&e.lvl>1).map(e=>[Math.random(),e.id]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
function finish(){const m=st.mock;m.end=Date.now();st.mocks.push({d:m.end,s:Object.keys(m.ok).length,n:m.ids.length});for(const i of m.ids)m.ok[i]?st.done[i]=m.end:(st.peek[i]=1,delete st.done[i]);save();location.hash==='#mock'?route():location.hash='mock'}
function mock(){if(mockOn()){location.hash='q-'+st.mock.ids[0];return}const m=st.mock;
  P.innerHTML=`<h1>Mock exam</h1>${m?`<p style="font-size:20px"><b>${Object.keys(m.ok).length} of ${m.ids.length} correct.</b></p>${m.ids.map(i=>`<details><summary><b style="color:var(--${m.ok[i]?'ok':'bad'})">${m.ok[i]?'Right':'Missed'}</b> ${md(byId[i].q)}</summary><pre>${esc(byId[i].sol)}</pre><p>${esc(WHY[i])}</p></details>`).join('')}`:''}
  <p>10 questions in 45 minutes: 1 on files, 1 on grep, 2 on cut and sort, 2 on sed, 2 on awk, 2 scripts. No hints and no answers until the end.</p><div class="row"><button class="go" id="ms">${m?'Start a new one':'Start'}</button></div>
  ${st.mocks.length?`<h2>Earlier results</h2><table>${st.mocks.slice(-8).reverse().map(x=>`<tr><td>${new Date(x.d).toLocaleDateString()}</td><td>${x.s} of ${x.n}</td></tr>`).join('')}</table>`:''}`;
  $('ms').onclick=()=>{st.mock={ids:[...pick('files',1),...pick('grep',1),...pick('pipes',2),...pick('sed',2),...pick('awk',2),...pick('script',2)],ok:{},until:Date.now()+45*6e4};for(const i of st.mock.ids)delete st.code[i];save();location.hash='q-'+st.mock.ids[0]}}
setInterval(()=>{if(mockOn()){if(Date.now()>st.mock.until)finish();head()}},1000);
function review(){const E=EX.filter(e=>st.peek[e.id]&&!st.done[e.id]);P.innerHTML=`<h1>Weak spots</h1><p>${E.length?'Questions where you looked at the answer or missed it in a mock exam. Solve each one from memory.':'Nothing here yet. Questions land here when you show the answer or miss them in a mock exam.'}</p><div class="qs">${E.map(qrow).join('')}</div>`}
function sheet(){P.innerHTML=`<h1>Cheat sheet</h1><input class="find" id="find" type="search" placeholder="Search, for example: sort or permission" aria-label="Search commands"><div id="res"></div>`;
  const K='sed awk grep cut sort uniq tr head tail wc paste join comm diff find xargs chmod chown ls cp mv rm mkdir cat echo printf read test declare local export set shift source seq basename dirname bc expr tee'.split(' '),A=[...K,...Object.keys(DOC).filter(k=>DOC[k]&&!K.includes(k)&&/^\w/.test(k)&&!/^(gawk|mawk|nawk|vi|vim)$/.test(k)).sort()].filter(k=>DOC[k]);
  const show=()=>{const s=$('find').value.toLowerCase();const R=A.filter(k=>(k+DOC[k].join(' ')).toLowerCase().includes(s)).sort((x,y)=>(y===s)-(x===s));$('res').innerHTML=R.map(k=>`<h2><code>${esc(k)}</code></h2><p>${esc(DOC[k][0])}</p><pre>${esc(DOC[k].slice(1).join('\n'))}</pre>`).join('')||'<p>No command matches that.</p>'};$('find').oninput=show;show()}
P.addEventListener('click',e=>{const r=e.target.dataset?.run;if(r!==undefined)run(r)});
function route(){const h=location.hash.slice(1)||'home';q=null;if(h.startsWith('q-')&&byId[h.slice(2)]&&!(mockOn()&&!st.mock.ids.includes(h.slice(2))))question(byId[h.slice(2)]);else if(LESSONS[h])topic(h);else(({mock,review,sheet})[h]||home)();P.scrollTop=0;head()}
addEventListener('hashchange',route);
line(ansi("Practice terminal. Nothing here can harm your computer.\nTry: ls   then: cat emp.csv   'help' lists every command.",'c33'));prompt();const keep=$('log').cloneNode(true);route();if(!q)$('log').replaceChildren(...keep.childNodes);
}
