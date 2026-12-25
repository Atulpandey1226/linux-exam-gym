// Files, folders, users and permissions.
const now=()=>{const d=new Date();return d.toLocaleString('en-US',{month:'short'})+' '+String(d.getDate()).padStart(2)+' '+d.toTimeString().slice(0,5)};
const mode=n=>{let s=n.t==='d'?'d':'-';for(const b of[6,3,0]){const v=(n.m>>b)&7;s+=(v&4?'r':'-')+(v&2?'w':'-');
  const sp=b===6?n.m&0o4000:b===3?n.m&0o2000:0;s+=sp?(v&1?'s':'S'):b===0&&n.m&0o1000?(v&1?'t':'T'):(v&1?'x':'-')}return s};
const size=n=>n.size??(n.t==='d'?4096:n.d.length);
const human=b=>b<1024?String(b):b<1048576?(b/1024).toFixed(1)+'K':(b/1048576).toFixed(1)+'M';
// split args into flags and the rest. val lists the flags that take a value
function opts(a,val=''){const o={},r=[];for(let i=0;i<a.length;i++){const x=a[i];
  if(x==='--'){r.push(...a.slice(i+1));break}
  if(/^--./.test(x)){const[k,v]=x.slice(2).split(/=(.*)/s);o[k]=v??true}
  else if(/^-[^\d]/.test(x)||(/^-\d/.test(x)&&val.includes('#')))for(let j=1;j<x.length;j++){
    if(/\d/.test(x[j])&&val.includes('#')){o.n=x.slice(j);break}
    if(val.includes(x[j])){o[x[j]]=x.slice(j+1)||a[++i];break}o[x[j]]=true}
  else r.push(x)}return[o,r]}
const def=(n,d,f)=>{for(const k of n.split(' ')){CMDS[k]=f;if(d)DOC[k]=d}};
function manText(k){const[d,u,...o]=DOC[k];return`${col(1,'NAME')}\n    ${k} - ${d}\n\n${col(1,'USAGE')}\n    ${u}\n`+(o.length?`\n${col(1,'COMMON OPTIONS')}\n${o.map(x=>'    '+x).join('\n')}\n`:'')}
// read files named in r, or stdin
function input(sh,r,io,name){if(!r.length)return[['',io.in.s]];return r.flatMap(f=>{try{return[[f,f==='-'?io.in.s:sh.read(f)]]}catch(e){io.err(`${name}: ${f}: ${e.message}\n`);sh.bad=1;return[]}})}

/* ---------- everyday commands ---------- */
def('pwd',['print the folder you are in','pwd'],function(a,io){io.out(this.S.cwd+'\n')});
def('cd',['change folder','cd [folder]','cd ..      go up one level','cd ~       go to your home folder','cd -       go back to the previous folder'],function(a,io){
  let p=a[0]??this.S.env.HOME;if(p==='-'){p=this.S.old||this.S.cwd;io.out(p+'\n')}const n=this.look(p);if(n.t!=='d')fail(p+': Not a directory');if(!this.can(n,1))fail(p+': Permission denied');this.S.old=this.S.cwd;this.S.cwd=this.abs(p)});
def('ls',['list the contents of a folder','ls [options] [path]','-l   long format: permissions, owner, size, date','-1   one name per line','-a   include hidden files (names starting with a dot)','-h   human-readable sizes','-d   show the folder itself, not its contents','-R   go into subfolders too'],function(a,io){
  const one=a.some(x=>/^-[a-zA-Z]*1[a-zA-Z]*$/.test(x));const[o,r]=opts(a.map(x=>/^-[a-zA-Z1]+$/.test(x)?x.replace(/1/g,''):x).filter(x=>x!=='-'));if(one)o['1']=true;let code=0;const paint=(k,n)=>!io.tty?k:n.t==='d'?col('1;34',k):n.m&0o4000?col('37;41',k):n.m&0o111?col('1;32',k):k;
  const row=(k,n)=>o.l?`${mode(n)} ${n.t==='d'?2:1} ${n.o.padEnd(5)} ${n.g.padEnd(5)} ${(o.h?human(size(n)):String(size(n))).padStart(7)} ${n.mt||'Dec 20 09:14'} ${paint(k,n)}`:paint(k,n);
  const P=r.length?r:['.'];const show=(p,head)=>{let n;try{n=this.look(p)}catch(e){io.err(`ls: cannot access '${p}': ${e.message}\n`);code=2;return}
    if(n.t==='f'||o.d){io.out(row(p,n)+'\n');return}if(!this.can(n,4)){io.err(`ls: cannot open directory '${p}': Permission denied\n`);code=2;return}
    if(head)io.out(p+':\n');let k=Object.keys(n.c).filter(x=>o.a||o.A||x[0]!=='.').sort((x,y)=>x.replace(/^\./,'').localeCompare(y.replace(/^\./,'')));
    let E=k.map(x=>[x,n.c[x]]);if(o.S)E.sort((x,y)=>size(y[1])-size(x[1]));if(o.a)E=[['.',n],['..',n],...E];
    if(o.l)io.out(`total ${E.length*4}\n`);
    if(E.length)io.out(E.map(([x,m])=>row(x,m)).join(o.l||!io.tty||o['1']?'\n':'  ')+'\n');
    if(o.R)for(const[x,m]of E)if(m.t==='d'&&x!=='.'&&x!=='..'){io.out('\n');show((p==='/'?'':p)+'/'+x,true)}};
  const isD=p=>!o.d&&this.has(p)?.t==='d';[...P.filter(p=>!this.has(p)),...P.filter(p=>this.has(p)&&!isD(p)),...P.filter(isD)].forEach((p,i)=>{if(i&&isD(p))io.out('\n');show(p,P.length>1||o.R)});return code});
def('cat',['print files to the screen','cat file [file2 ...]','-n   number the lines'],function(a,io){const[o,r]=opts(a);this.bad=0;const s=input(this,r,io,'cat').map(x=>x[1]).join('');io.out(o.n?lines(s).map((l,i)=>String(i+1).padStart(6)+'  '+l).join('\n')+'\n':s);if(io.tty&&s&&!s.endsWith('\n')&&!o.n)io.out('\n');return this.bad});
def('mkdir',['make a new folder','mkdir [-p] folder','-p   also make any missing parent folders'],function(a,io){const[o,r]=opts(a);if(!r.length)fail('missing operand');let c=0;for(const p of r){const parts=this.abs(p).split('/').filter(Boolean);
  for(let i=o.p?1:parts.length;i<=parts.length;i++){const q='/'+parts.slice(0,i).join('/');if(this.has(q)){if(!o.p){io.err(`mkdir: cannot create directory '${p}': File exists\n`);c=1}continue}
    const bad=m=>{io.err(`mkdir: cannot create directory '${p}': ${m}\n`);c=1};let d,k;try{[d,k]=this.parent(q)}catch(e){bad(e.message);break}
    if(!this.can(d,2)){bad('Permission denied');break}d.c[k]=Object.assign(D({},0o755,this.S.user),{mt:now()})}}return c});
def('touch',['create an empty file, or update its time','touch file'],function(a){if(!a.length)fail('missing file operand');for(const p of a)if(p[0]!=='-'){const n=this.has(p);if(n)n.mt=now();else this.write(p,'')}});
const clone=(sh,n)=>{const c=JSON.parse(JSON.stringify(n));const f=x=>{x.o=x.g=sh.S.user;x.m&=0o777;x.mt=now();if(x.c)Object.values(x.c).forEach(f)};f(c);return c};
def('cp',['copy files or folders','cp [-r] source destination','-r   copy a folder and everything in it'],function(a){const[o,r]=opts(a);if(r.length<2)fail('missing destination file operand');const d=r.pop(),T=this.has(d);if(r.length>1&&T?.t!=='d')fail(`target '${d}': Not a directory`);
  for(const s of r){const n=this.look(s);if(n.t==='d'&&!(o.r||o.R||o.a))fail(`-r not specified; omitting directory '${s}'`);if(!this.can(n,4))fail(`cannot open '${s}' for reading: Permission denied`);
    const p=T?.t==='d'?d+'/'+this.abs(s).split('/').pop():d,[dir,k]=this.parent(p),e=dir.c[k];if(e?.t==='f'&&n.t==='f'){this.write(p,n.d);continue}if(!this.can(dir,2))fail(`cannot create '${p}': Permission denied`);const c=clone(this,n);if(o.p)c.m=n.m;dir.c[k]=c}});
def('mv',['move or rename files','mv source destination'],function(a){const[,r]=opts(a);if(r.length<2)fail('missing destination file operand');const d=r.pop(),T=this.has(d);
  for(const s of r){const n=this.look(s),[sd,sk]=this.parent(s),[dd,dk]=this.parent(T?.t==='d'?d+'/'+sk:d);if(!this.can(sd,2)||!this.can(dd,2))fail(`cannot move '${s}': Permission denied`);if(T===n)fail(`'${s}' and '${d}' are the same file`);delete sd.c[sk];dd.c[dk]=n}});
def('rm',['delete files. There is no recycle bin','rm [options] file','-r   delete a folder and everything in it','-f   never ask, ignore missing files','-i   ask before each delete'],function(a,io){const[o,r]=opts(a);if(!r.length)fail('missing operand');let c=0;for(const p of r){const bad=m=>{io.err(`rm: cannot remove '${p}': ${m}\n`);c=1};
  if(this.abs(p)==='/'){io.err("rm: it is dangerous to operate recursively on '/'\n");return 1}let n;try{n=this.look(p)}catch(e){if(!o.f)bad(e.message);continue}
  if(n.t==='d'&&!(o.r||o.R)){bad('Is a directory');continue}const[d,k]=this.parent(p);if(!this.can(d,2)||(d.m&0o1000&&![n.o,'root'].includes(this.S.user))){bad('Permission denied');continue}delete d.c[k]}return c});
def('rmdir',['delete an empty folder','rmdir folder'],function(a){for(const p of a){const n=this.look(p);if(n.t!=='d')fail(p+': Not a directory');if(Object.keys(n.c).length)fail(`failed to remove '${p}': Directory not empty`);const[d,k]=this.parent(p);if(!this.can(d,2))fail('Permission denied');delete d.c[k]}});
def('tee',['write to a file and to the screen','command | tee file','-a   add to the file instead of replacing it'],function(a,io){const[o,r]=opts(a);for(const f of r)this.write(f,io.in.s,o.a);io.out(io.in.s)});
def('seq',['print a sequence of numbers','seq 1 5'],function(a,io){const x=a.length>1?+a[0]:1,y=+a[a.length-1];let s='';for(let i=x;i<=y&&i<x+5000;i++)s+=i+'\n';io.out(s)});
def('find',['search for files by name, type, owner or permission','find where [tests]','-name "*.txt"   by name (-iname ignores case)','-type f | d     files or folders','-user name      by owner','-size +1M       bigger than 1 MB','-perm -4000     files with the SUID bit','-writable       files you can change','-exec cmd {} \\;  run a command on each result'],function(a,io){
  const P=[];while(a.length&&a[0][0]!=='-'&&a[0]!=='!')P.push(a.shift());if(!P.length)P.push('.');const T=[];let depth=99,quit=false,act=false,code=0;
  const wild=(p,i)=>new RegExp('^'+p.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$',i?'i':'');let neg=false;
  const add=f=>{const n=neg;neg=false;T.push(n?(...x)=>!f(...x):f)};
  while(a.length){const k=a.shift();if(k==='!'||k==='-not')neg=true;
    else if(k==='-name'||k==='-iname'){const re=wild(a.shift()||fail('missing argument to -name'),k==='-iname');add((p,n,b)=>re.test(b))}
    else if(k==='-type'){const t=a.shift();add((p,n)=>n.t===t)}else if(k==='-user'){const u=a.shift();add((p,n)=>n.o===u)}else if(k==='-group'){const u=a.shift();add((p,n)=>n.g===u)}
    else if(k==='-perm'){const v=a.shift(),m=v.includes('u=s')?0o4000:parseInt(v.replace(/^[-\/]/,''),8);add((p,n)=>v[0]==='-'?(n.m&m)===m:v[0]==='/'?(n.m&m)>0:n.m===m)}
    else if(k==='-size'){const m=/^([+-]?)(\d+)([ckMG]?)$/.exec(a.shift()||'')||fail('invalid -size'),u={c:1,k:1024,M:1048576,G:1073741824,'':512}[m[3]]*m[2];add((p,n)=>n.t==='f'&&(m[1]==='+'?size(n)>u:m[1]==='-'?size(n)<u:Math.ceil(size(n)/u)===1))}
    else if(k==='-maxdepth')depth=+a.shift();else if(k==='-writable')add((p,n)=>this.can(n,2));else if(k==='-readable')add((p,n)=>this.can(n,4));else if(k==='-executable')add((p,n)=>this.can(n,1));
    else if(k==='-empty')add((p,n)=>n.t==='f'?!n.d:!Object.keys(n.c).length);else if(k==='-print')act=false;else if(k==='-ls'){act=true;add((p,n)=>{io.out(`${mode(n)} ${n.o} ${n.g} ${size(n)} ${p}\n`);return true})}
    else if(k==='-delete'){act=true;add(p=>{CMDS.rm.call(this,['-rf',p],io);return true})}else if(k==='-quit'){add(()=>quit=true)}
    else if(k==='-exec'){act=true;const c=[];while(a.length&&a[0]!==';'&&a[0]!=='+')c.push(a.shift());if(!a.length)fail("missing argument to '-exec' (it must end with \\;)");a.shift();add(p=>this.argv(c.map(x=>x.replaceAll('{}',p)),io)===0)}
    else if(k==='-o'||k==='-mtime'||k==='-mmin')fail(k+' is not supported in this simulator');else fail('unknown predicate '+k)}
  const walk=(p,n,d)=>{if(quit||this.halt)return;const b=p.split('/').pop()||p;if(T.every(t=>t(p,n,b))&&!act)io.out(p+'\n');
    if(n.t==='d'&&d<depth&&!quit){if(!this.can(n,5)){io.err(`find: '${p}': Permission denied\n`);code=1;return}for(const k of Object.keys(n.c).sort())walk((p==='/'?'':p)+'/'+k,n.c[k],d+1)}};
  for(const p of P){let n;try{n=this.look(p)}catch(e){io.err(`find: '${p}': ${e.message}\n`);code=1;continue}walk(p.length>1?p.replace(/\/$/,''):p,n,0)}return code});
def('man',['read the manual of a command','man command'],function(a,io){const k=a[a.length-1];if(!k)fail('What manual page do you want?');if(!DOC[k])fail('No manual entry for '+k);io.out(manText(k))});
def('clear',['clear the screen','clear'],function(){this.cleared=true});
def('whoami',['print your user name','whoami'],function(a,io){io.out(this.S.user+'\n')});
def('groups',['list the groups you belong to','groups'],function(a,io){io.out((this.users()[a[0]||this.S.user]||fail('no such user')).groups.join(' ')+'\n')});
def('chmod',['change who may read, write or run a file','chmod mode file','chmod +x file    make it runnable','chmod 640 file   owner rw, group r, others nothing','4 = read, 2 = write, 1 = run; add them up for owner, group, others'],function(a,io){const R=a[0]==='-R';if(R)a.shift();const[M,...P]=a;if(!P.length)fail('missing operand');
  for(const p of P){const n=this.look(p);const one=n=>{if(![n.o,'root'].includes(this.S.user))fail(`changing permissions of '${p}': Operation not permitted`);if(/^[0-7]{3,4}$/.test(M))n.m=parseInt(M,8);
    else for(const x of M.split(',')){const m=/^([ugoa]*)([+\-=])([rwxs]*)$/.exec(x)||fail(`invalid mode: '${M}'`);let who=m[1]||'a';if(who.includes('a'))who='ugo';for(const w of who){const s={u:6,g:3,o:0}[w];let b=0;for(const c of m[3])b|=c==='s'?(w==='u'?0o4000:w==='g'?0o2000:0):({r:4,w:2,x:1})[c]<<s;if(m[2]==='+')n.m|=b;else if(m[2]==='-')n.m&=~b;else n.m=(n.m&~(7<<s))|b}}
    if(R&&n.c)Object.values(n.c).forEach(one)};one(n)}});
def('chown',['change the owner of a file (root only)','sudo chown user:group file','-R   include everything inside a folder'],function(a){const R=a[0]==='-R';if(R)a.shift();const[w,...P]=a;if(!P.length)fail('missing operand');const[u,g]=w.split(':');if(u&&!this.users()[u])fail(`invalid user: '${w}'`);for(const p of P){const n=this.look(p);if(this.S.user!=='root')fail(`changing ownership of '${p}': Operation not permitted`);const f=n=>{if(u)n.o=u;if(g||w.includes(':'))n.g=g||u;if(R&&n.c)Object.values(n.c).forEach(f)};f(n)}});
const root=sh=>{if(sh.S.user!=='root')fail('Permission denied (are you root? try sudo)')};
def('useradd adduser',['create a user (root only)','sudo useradd -m name','-m   also create the home folder'],function(a,io){root(this);const n=a.filter(x=>/^[a-z]/.test(x)&&!x.includes('/')).pop()||fail('missing user name'),U=this.users();if(U[n])fail(`user '${n}' already exists`);const id=Math.max(...Object.values(U).map(u=>u.uid).filter(x=>x<60000))+1;U[n]={uid:id,groups:[n],home:'/home/'+n,pw:''};this.look('/etc/passwd').d+=`${n}:x:${id}:${id}::/home/${n}:/bin/sh\n`;this.look('/etc/shadow').d+=`${n}:!:20442:0:99999:7:::\n`;this.fs.c.home.c[n]=D({},0o700,n)});
def('userdel',['delete a user (root only)','sudo userdel -r name'],function(a){root(this);const n=a.pop(),U=this.users();if(!U[n]||U[n].uid<1001)fail(`user '${n}' cannot be deleted here`);delete U[n];for(const f of['/etc/passwd','/etc/shadow']){const x=this.look(f);x.d=lines(x.d).filter(l=>!l.startsWith(n+':')).join('\n')+'\n'}if(a.includes('-r'))delete this.fs.c.home.c[n]});
def('usermod',['change a user, for example add a group','sudo usermod -aG group user'],function(a){root(this);const i=a.indexOf('-aG');if(i<0)fail('this simulator supports: usermod -aG group user');const u=this.users()[a[i+2]]||fail('no such user');if(!u.groups.includes(a[i+1]))u.groups.push(a[i+1])});
def('du',['show how big folders are','du -sh folder'],function(a,io){const[o,r]=opts(a);const s=n=>n.t==='f'?size(n):Object.values(n.c).reduce((x,y)=>x+s(y),4096);for(const p of r.length?r:['.'])io.out(`${o.h?human(s(this.look(p))):Math.ceil(s(this.look(p))/1024)}\t${p}\n`)});
def('base64',['encode or decode base64 text','base64 file','-d   decode'],function(a,io){const[o,r]=opts(a),s=input(this,r,io,'base64').map(x=>x[1]).join('');if(o.d||o.decode){try{io.out(atob(s.replace(/\s/g,'')))}catch{fail('invalid input')}}else io.out(btoa(unescape(encodeURIComponent(s)))+'\n')});
def('xxd hexdump',['show raw bytes','xxd file'],function(a,io){const s=input(this,a.filter(x=>x[0]!=='-'),io,'xxd')[0]?.[1].slice(0,256)||'';for(let i=0;i<s.length;i+=16){const p=s.slice(i,i+16);io.out(i.toString(16).padStart(8,'0')+': '+([...p].map(c=>(c.charCodeAt(0)&255).toString(16).padStart(2,'0')).join('').match(/.{1,4}/g)||[]).join(' ').padEnd(40)+' '+p.replace(/[^\x20-\x7e]/g,'.')+'\n')}});
def('nano vim vi',['edit a text file','nano file'],function(a,io){const p=a.find(x=>x[0]!=='-')||fail('name a file, for example: nano notes.txt');const n=this.has(p);if(n?.t==='d')fail(p+' is a directory');if(n&&!this.can(n,4))fail(p+': Permission denied');const user=this.S.user,S=this.S;
  this.editor={path:p,text:n?n.d:'',save:t=>{const u=S.user;S.user=user;try{this.write(p,nl(t));return''}catch(e){return e.message}finally{S.user=u}}}});