// A bash interpreter over an in-memory file system. Nothing touches a real computer.
const D=(c={},m=0o755,o='root',g=o)=>({t:'d',m,o,g,c}),F=(d='',m=0o644,o='root',g=o,x={})=>({t:'f',m,o,g,d,...x});
const strip=s=>s.replace(/\x1b\[[\d;]*m/g,''),col=(n,s)=>`\x1b[${n}m${s}\x1b[0m`;
const CMDS={},DOC={};
class ShErr extends Error{}
class Sig{constructor(k,n){this.k=k;this.n=n}}
const fail=m=>{throw new ShErr(m)};
const lines=s=>{const a=s.split('\n');if(a[a.length-1]==='')a.pop();return a},nl=s=>s===''||s.endsWith('\n')?s:s+'\n';
class Arr{constructor(assoc){this.m=new Map;this.assoc=!!assoc}
  keys(){return this.assoc?[...this.m.keys()]:[...this.m.keys()].sort((a,b)=>a-b)}vals(){return this.keys().map(k=>this.m.get(k))}
  copy(){const a=new Arr(this.assoc);a.m=new Map(this.m);return a}}
const KW=/^(if|then|elif|else|fi|for|while|until|do|done|case|esac|function|in|\{|\}|\[\[)$/;

class Parser{
  constructor(s){this.s=s;this.i=0;this.hd=[]}
  sp(){for(;;){const c=this.s[this.i];if(c===' '||c==='\t'||c==='\r')this.i++;else if(c==='\\'&&this.s[this.i+1]==='\n')this.i+=2;
    else if(c==='#'){while(this.i<this.s.length&&this.s[this.i]!=='\n')this.i++}else return}}
  at(x){return this.s.startsWith(x,this.i)}
  end(){return this.i>=this.s.length}
  syn(){const m=/^\S+/.exec(this.s.slice(this.i));fail(m?`syntax error near unexpected token '${m[0]}'`:'syntax error: unexpected end of file')}
  newline(){this.i++;for(const h of this.hd.splice(0)){let b='';for(;;){if(this.end())break;let e=this.s.indexOf('\n',this.i);if(e<0)e=this.s.length;let l=this.s.slice(this.i,e);this.i=e+1;if(h.dash)l=l.replace(/^\t+/,'');if(l===h.end)break;b+=l+'\n'}
    h.r.w=h.lit?[{k:'q',s:b}]:new Parser(b).dq(null)}}
  nls(){for(;;){this.sp();if(this.s[this.i]==='\n')this.newline();else return}}
  kw(){const m=/^[^\s;&|<>()'"\\$`]+/.exec(this.s.slice(this.i));return m&&KW.test(m[0])&&/^($|[\s;&|<>()])/.test(this.s.slice(this.i+m[0].length))?m[0]:null}
  need(k){this.nls();if(this.kw()!==k)this.end()?fail(`syntax error: unexpected end of file (missing '${k}')`):this.syn();this.i+=k.length}
  list(stop=[]){const L=[];for(;;){this.nls();if(this.end()){if(stop.length)fail(`syntax error: unexpected end of file (missing '${stop[0]}')`);break}
      if(stop.includes(this.kw()))break;if(stop.includes(this.s[this.i])||(stop.includes(';;')&&this.at(';;')))break;
      let n=this.andor();this.sp();if(this.s[this.i]==='&'&&this.s[this.i+1]!=='&'){this.i++;n={k:'bg',n}}
      else if(this.s[this.i]===';'&&!this.at(';;'))this.i++;else if(this.s[this.i]!=='\n'&&!this.end()&&!stop.includes(this.s[this.i])&&!this.at(';;')&&!stop.includes(this.kw()))this.syn();
      L.push(n)}return{k:'list',L}}
  body(stop){const l=this.list(stop);if(!l.L.length)this.syn();return l}
  andor(){let a=this.pipe();for(;;){this.sp();const o=this.at('&&')?'&&':this.at('||')?'||':0;if(!o)return a;this.i+=2;this.nls();a={k:o,a,b:this.pipe()}}}
  pipe(){this.sp();let neg=false;if(/^!\s/.test(this.s.slice(this.i,this.i+2))){neg=true;this.i++}
    const P=[this.cmd()];for(;;){this.sp();if(this.s[this.i]==='|'&&this.s[this.i+1]!=='|'){this.i++;let e=false;if(this.s[this.i]==='&'){this.i++;e=true}if(e)P[P.length-1]={k:'group',b:P[P.length-1],R:[{o:'>&',fd:2,w:[{k:'r',s:'1'}]}]};this.nls();P.push(this.cmd())}else break}
    const n=P.length>1?{k:'pipe',P}:P[0];return neg?{k:'!',n}:n}
  redir(){const m=/^(\d*)(<<<|<<-?|&>>|&>|>>|>&|<&|>\||>|<)/.exec(this.s.slice(this.i));if(!m)return null;this.i+=m[0].length;this.sp();const r={o:m[2],fd:m[1]?+m[1]:m[2][0]==='<'?0:1};
    const a=this.i,w=this.word();if(!w)this.syn();if(/^<<-?$/.test(r.o)){const t=this.s.slice(a,this.i);this.hd.push({r,dash:r.o==='<<-',lit:/['"\\]/.test(t),end:t.replace(/['"\\]/g,'')})}else r.w=w;return r}
  redirs(n){n.R=n.R||[];for(;;){this.sp();const r=this.redir();if(!r)return n;n.R.push(r)}}
  cmd(){this.sp();const k=this.kw();
    if(this.at('((')){const j=this.closeAr(this.i+2);const n={k:'arith',s:this.s.slice(this.i+2,j)};this.i=j+2;return this.redirs(n)}
    if(this.s[this.i]==='('){this.i++;const b=this.body([')']);this.i++;return this.redirs({k:'sub',b})}
    if(k==='{'){this.i++;const b=this.body(['}']);this.need('}');return this.redirs({k:'group',b})}
    if(k==='if'){this.i+=2;const A=[];let e=null;for(;;){const c=this.body(['then']);this.need('then');const b=this.body(['elif','else','fi']);A.push([c,b]);const q=this.kw();this.i+=q.length;if(q==='elif')continue;if(q==='else'){e=this.body(['fi']);this.need('fi')}break}return this.redirs({k:'if',A,e})}
    if(k==='while'||k==='until'){this.i+=5;const c=this.body(['do']);this.need('do');const b=this.body(['done']);this.need('done');return this.redirs({k:'while',until:k==='until',c,b})}
    if(k==='for'){this.i+=3;this.sp();if(this.at('((')){const j=this.closeAr(this.i+2),e=this.s.slice(this.i+2,j).split(';');if(e.length!==3)fail('syntax error: for (( start; test; step ))');this.i=j+2;this.sp();if(this.s[this.i]===';')this.i++;this.need('do');const b=this.body(['done']);this.need('done');return this.redirs({k:'cfor',e,b})}
      const m=/^[A-Za-z_]\w*/.exec(this.s.slice(this.i));if(!m)fail('syntax error: for needs a variable name');this.i+=m[0].length;this.nls();let W=null;if(this.kw()==='in'){this.i+=2;W=[];for(;;){this.sp();const w=this.word();if(!w)break;W.push(w)}}this.sp();if(this.s[this.i]===';')this.i++;this.need('do');const b=this.body(['done']);this.need('done');return this.redirs({k:'for',v:m[0],W,b})}
    if(k==='case'){this.i+=4;this.sp();const w=this.word()||this.syn();this.need('in');const C=[];for(;;){this.nls();if(this.kw()==='esac'){this.i+=4;break}if(this.end())fail("syntax error: unexpected end of file (missing 'esac')");if(this.s[this.i]==='(')this.i++;const p=[];for(;;){this.sp();p.push(this.word()||this.syn());this.sp();if(this.s[this.i]==='|'){this.i++;continue}if(this.s[this.i]===')'){this.i++;break}this.syn()}
        const b=this.list(['esac',';;']);C.push([p,b]);if(this.at(';;')){this.i+=2}}return this.redirs({k:'case',w,C})}
    if(k==='[['){this.i+=2;const e=this.cor();this.sp();if(!this.at(']]'))this.syn();this.i+=2;return this.redirs({k:'cond',e})}
    let f;if(k==='function'){this.i+=8;f=/^\s+([\w-]+)\s*(\(\s*\))?/.exec(this.s.slice(this.i))}else f=/^([A-Za-z_][\w-]*)[ \t]*\([ \t]*\)/.exec(this.s.slice(this.i));
    if(f){this.i+=f[0].length;this.nls();return{k:'fn',name:f[1],b:this.cmd()}}
    if(k)this.syn();
    const n={k:'cmd',A:[],W:[],R:[]};
    for(;;){this.sp();const r=this.redir();if(r){n.R.push(r);continue}
      const m=!n.W.length||/^(declare|local|export|readonly|typeset)$/.test(n.W[0][0]?.s)?/^([A-Za-z_]\w*)(\[[^\]]*\])?(\+?)=/.exec(this.s.slice(this.i)):null;
      if(m){this.i+=m[0].length;const a={n:m[1],i:m[2]?.slice(1,-1),add:!!m[3]};if(this.s[this.i]==='('){this.i++;a.L=[];for(;;){this.nls();if(this.s[this.i]===')'){this.i++;break}const q=/^\[([^\]]*)\]=/.exec(this.s.slice(this.i));if(q)this.i+=q[0].length;const w=this.word()||(q?[]:this.syn());a.L.push([q?.[1],w])}}else a.w=this.word()||[];
        if(n.W.length)n.W.push({as:a});else n.A.push(a);continue}
      const w=this.word();if(!w)break;n.W.push(w)}
    if(!n.W.length&&!n.R.length&&!n.A.length)this.syn();return n}
  cor(){let a=this.cand();for(;;){this.nls();if(!this.at('||'))return a;this.i+=2;a={o:'||',a,b:this.cand()}}}
  cand(){let a=this.cun();for(;;){this.nls();if(!this.at('&&'))return a;this.i+=2;a={o:'&&',a,b:this.cun()}}}
  cun(){this.nls();if(/^!\s/.test(this.s.slice(this.i,this.i+2))){this.i++;return{o:'!',a:this.cun()}}if(this.s[this.i]==='('){this.i++;const a=this.cor();this.sp();if(this.s[this.i++]!==')')this.syn();return a}
    const u=/^-[a-zA-Z](?=\s)/.exec(this.s.slice(this.i));if(u){this.i+=2;this.sp();return{o:u[0],w:this.word()||this.syn()}}
    const l=this.word()||this.syn();this.sp();const m=/^(==|=~|!=|=|<|>|-(eq|ne|lt|gt|le|ge|nt|ot)(?=\s))/.exec(this.s.slice(this.i));if(!m)return{o:'-n',w:l};this.i+=m[0].length;this.sp();return{o:m[0],l,r:this.word(m[0]==='=~')||this.syn()}}
  closeAr(i){let d=0;for(;i<this.s.length;i++){const c=this.s[i];if(c==='(')d++;else if(c===')'){if(!d&&this.s[i+1]===')')return i;d--}}fail('syntax error: missing ))')}
  word(re){const P=[];const raw=s=>{const l=P[P.length-1];if(l?.k==='r')l.s+=s;else P.push({k:'r',s})};let depth=0;
    while(!this.end()){const c=this.s[this.i];
      if(re&&c==='(')depth++;if(re&&c===')'&&depth--<=0)break;
      if(/\s/.test(c)||(!re&&/[;&|<>()]/.test(c)))break;
      if(c==='\\'){if(this.s[this.i+1]==='\n'){this.i+=2;continue}P.push({k:'q',s:this.s[this.i+1]??'\\'});this.i+=2;continue}
      if(c==="'"){const j=this.s.indexOf("'",this.i+1);if(j<0)fail("a single quote ' was opened but never closed");P.push({k:'q',s:this.s.slice(this.i+1,j)});this.i=j+1;continue}
      if(c==='$'&&this.s[this.i+1]==="'"){let j=this.i+2;while(this.s[j]!=="'"&&j<this.s.length)j+=this.s[j]==='\\'?2:1;P.push({k:'q',s:unesc(this.s.slice(this.i+2,j))});this.i=j+1;continue}
      if(c==='"'){this.i++;P.push({k:'q',s:''},...this.dq('"'));if(this.s[this.i]!=='"')fail('a double quote " was opened but never closed');this.i++;continue}
      if(c==='$'||c==='`'){const p=this.dollar(false);if(p){P.push(p);continue}}
      raw(c);this.i++}
    return P.length?P:null}
  dq(q){const P=[];let b='';const fl=()=>{if(b){P.push({k:'q',s:b});b=''}};
    while(!this.end()&&this.s[this.i]!==q){const c=this.s[this.i];
      if(c==='\\'){const d=this.s[this.i+1];if(d==='\n'){this.i+=2;continue}if(d&&('$`\\'.includes(d)||d===q)){b+=d;this.i+=2;continue}}
      if(c==='$'||c==='`'){const p=this.dollar(true);if(p){fl();P.push(p);continue}}
      b+=c;this.i++}fl();return P}
  dollar(q){const s=this.s,i=this.i;
    if(s[i]==='`'){let j=i+1;while(j<s.length&&s[j]!=='`')j+=s[j]==='\\'?2:1;if(j>=s.length)fail('missing closing `');this.i=j+1;return{k:'c',a:new Parser(s.slice(i+1,j).replace(/\\([`\\$])/g,'$1')).list(),q}}
    if(s.startsWith('$((',i)){const j=this.closeAr(i+3);this.i=j+2;return{k:'a',s:s.slice(i+3,j),q}}
    if(s[i+1]==='('){this.i=i+2;const a=this.list([')']);this.i++;return{k:'c',a,q}}
    if(s[i+1]==='{'){let d=1,j=i+2;for(;j<s.length;j++){if(s[j]==='\\'){j++;continue}if(s[j]==="'"&&!q){j=s.indexOf("'",j+1);if(j<0)break;continue}if(s[j]==='{'&&s[j-1]==='$')d++;else if(s[j]==='}'&&!--d)break}if(j<0||j>=s.length)fail('missing closing }');this.i=j+1;return{k:'v',s:s.slice(i+2,j),q}}
    const m=/^\$([A-Za-z_]\w*|[\d?#@*$!-])/.exec(s.slice(i));if(!m)return null;this.i+=m[0].length;return{k:'v',s:m[1],q}}
}
const parse=s=>{const p=new Parser(s),l=p.list();if(p.hd.length)p.newline();return l};
const unesc=s=>s.replace(/\\(n|t|r|a|b|f|v|e|\\|'|"|0?[0-7]{1,3}|x[0-9a-fA-F]{1,2})/g,(m,c)=>({n:'\n',t:'\t',r:'\r',a:'\x07',b:'\b',f:'\f',v:'\v',e:'\x1b','\\':'\\',"'":"'",'"':'"'})[c]??String.fromCharCode(c[0]==='x'?parseInt(c.slice(1),16):parseInt(c,8)));
const gesc=s=>s.replace(/[*?\[\]\\]/g,'\\$&');
function globRe(p,anch=true){let o='';for(let i=0;i<p.length;i++){const c=p[i];if(c==='\\'){o+=(p[++i]??'\\').replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}else if(c==='*')o+='[^]*';else if(c==='?')o+='[^]';
    else if(c==='['){let j=i+1;if(/[!^]/.test(p[j]))j++;if(p[j]===']')j++;while(j<p.length&&p[j]!==']'){if(p[j]==='['&&p[j+1]===':'){j=p.indexOf(':]',j)+1}j++}if(j>=p.length)o+='\\[';else{o+='['+p.slice(i+1,j).replace(/^!/,'^').replace(/\[:(\w+):\]/g,(m,k)=>POSIX[k]||m).replace(/\\(?![dws\\\]-])/g,'\\\\')+']';i=j}}
    else o+=c.replace(/[.+^${}()|\\\/\]]/g,'\\$&')}return new RegExp(anch?'^'+o+'$':o)}
const POSIX={digit:'0-9',alpha:'A-Za-z',alnum:'A-Za-z0-9',upper:'A-Z',lower:'a-z',space:'\\s',blank:' \\t',punct:'!-\\/:-@\\[-`{-~',xdigit:'0-9A-Fa-f',word:'\\w'};

class Lab{
  constructor(st){this.st=st;this.stack=[];this.ask=null;this.hist=[];this.S=this.session('kali',st.user||'student');this.S.cwd=st.cwd||this.S.cwd;this.steps=0;this.t0=0}
  session(host,user){const u=this.st.users[user];return{host,user,cwd:u.home,env:{HOME:u.home,USER:user,PATH:'/usr/local/bin:/usr/bin:/bin',SHELL:'/bin/bash',IFS:' \t\n'},ex:new Set(['HOME','USER','PATH','SHELL']),fn:{},frames:[],code:0,args:[]}}
  get fs(){return this.st.fs}
  users(){return this.st.users}
  push(host,user){this.stack.push(this.S);this.S=this.session(host,user)}
  pop(){const S=this.stack.pop();if(!S)return false;this.S=S;return true}
  abs(p,cwd=this.S.cwd){const o=[];for(const x of(p.startsWith('/')?p:cwd+'/'+p).split('/')){if(!x||x==='.')continue;if(x==='..')o.pop();else o.push(x)}return'/'+o.join('/')}
  can(n,bit,user=this.S.user){if(user==='root')return bit!==1||n.t==='d'||(n.m&0o111)>0;const g=this.users()[user]?.groups||[],s=n.o===user?6:g.includes(n.g)?3:0;return((n.m>>s)&bit)>0}
  look(p){let n=this.fs;for(const x of this.abs(p).split('/').filter(Boolean)){if(n.t!=='d')fail('Not a directory');if(!this.can(n,1))fail('Permission denied');if(!Object.hasOwn(n.c,x))fail('No such file or directory');n=n.c[x]}return n}
  has(p){if(p==='')return null;try{return this.look(p)}catch(e){if(e instanceof ShErr)return null;throw e}}
  parent(p){const a=this.abs(p),i=a.lastIndexOf('/');return[this.look(a.slice(0,i)||'/'),a.slice(i+1)]}
  read(p){if(this.abs(p)==='/dev/null')return'';const n=this.look(p);if(n.t==='d')fail('Is a directory');if(!this.can(n,4))fail('Permission denied');return n.d}
  write(p,d,append){if(this.abs(p)==='/dev/null')return{d:''};const n=this.has(p);if(n){if(n.t==='d')fail('Is a directory');if(!this.can(n,2))fail('Permission denied');n.d=append?n.d+d:d;n.mt=now();return n}
    const[dir,name]=this.parent(p);if(dir.t!=='d')fail('Not a directory');if(!this.can(dir,2))fail('Permission denied');return dir.c[name]=Object.assign(F(d,0o644,this.S.user),{mt:now()})}
  /* variables */
  get(k){const S=this.S;switch(k){case'?':return String(S.code);case'#':return String(S.args.length);case'$':return'2042';case'!':return'';case'-':return'himBH';case'0':return S.script||'bash';case'PWD':return S.cwd;case'RANDOM':return String(Math.floor(Math.random()*32768));case'LINENO':return'1';case'SECONDS':return'0';case'UID':return String(this.users()[S.user].uid);case'HOSTNAME':return S.host}
    if(/^\d+$/.test(k))return S.args[k-1];const v=S.env[k];return v instanceof Arr?v.m.get(v.assoc?'0':0):v}
  setv(k,v){if(this.S.ro?.has(k))fail(`${k}: readonly variable`);const o=this.S.env[k];if(o instanceof Arr&&!(v instanceof Arr))o.m.set(o.assoc?'0':0,v);else this.S.env[k]=v}
  idx(a,i){return a?.assoc?this.str(new Parser(i).dq(null)).replace(/^(["'])(.*)\1$/,'$2'):(n=>n<0&&a?Math.max(-1,...a.m.keys())+1+n:n)(this.arith(i))}
  setIdx(k,i,v){let a=this.S.env[k];if(!(a instanceof Arr)){const o=a;a=this.S.env[k]=new Arr;if(o!==undefined)a.m.set(0,o)}a.m.set(this.idx(a,i),v)}
  assign(a){if(a.L){let x=a.add&&this.S.env[a.n]instanceof Arr?this.S.env[a.n]:new Arr(this.S.env[a.n]?.assoc);let n=Math.max(-1,...(x.assoc?[]:x.m.keys()))+1;for(const[i,w]of a.L){if(i!==undefined){const k=this.idx(x,i);x.m.set(k,this.str(w));if(!x.assoc)n=k+1}else for(const f of this.expand(w))x.m.set(n++,f)}this.setv(a.n,x);return}
    const v=this.str(a.w);if(a.i!==undefined){const o=this.S.env[a.n];this.setIdx(a.n,a.i,a.add&&o instanceof Arr?(o.m.get(this.idx(o,a.i))??'')+v:v)}else this.setv(a.n,a.add?this.S.int?.has(a.n)?String(this.arith((this.get(a.n)||'0')+'+'+v)):(this.get(a.n)??'')+v:this.S.int?.has(a.n)?String(this.arith(v||'0')):v)}
  /* ${...} : returns a string, undefined, or {L:[...],star} */
  param(c){const S=this.S;let m;
    if(c==='#'||c==='?'||c==='$')return this.get(c);
    const NAME='([A-Za-z_]\\w*|\\d+|[?@*#$!-])';
    if((m=new RegExp('^#'+NAME+'(?:\\[(.*)\\])?$').exec(c))){if(m[1]==='@'||m[1]==='*')return String(S.args.length);const v=S.env[m[1]];if(m[2]==='@'||m[2]==='*')return String(v instanceof Arr?v.m.size:v===undefined?0:1);return String([...((m[2]!==undefined?(v instanceof Arr?v.m.get(this.idx(v,m[2])):v):this.get(m[1]))??'')].length)}
    if((m=/^!(\w+)\[([@*])\]$/.exec(c))){const v=S.env[m[1]];return{L:v instanceof Arr?v.keys().map(String):[],star:m[2]==='*'}}
    if((m=/^!(\w+)$/.exec(c)))return this.get(this.get(m[1])||'');
    m=new RegExp('^'+NAME+'(?:\\[((?:[^\\[\\]]|\\[[^\\]]*\\])*)\\])?([^]*)$').exec(c);if(!m)fail(`\${${c}}: bad substitution`);
    const[,n,i,op]=m;let v;if(n==='@'||n==='*')v={L:[...S.args],star:n==='*'};else if(i==='@'||i==='*'){const a=S.env[n];v={L:a instanceof Arr?a.vals():a===undefined?[]:[a],star:i==='*'}}else if(i!==undefined){const a=S.env[n];v=a instanceof Arr?a.m.get(this.idx(a,i)):this.arith(i)===0?a:undefined}else v=this.get(n);
    if(!op)return v;const word=s=>{const p=new Parser(s);const P=[];while(!p.end()){const w=p.word();if(w)P.push(...w);else P.push({k:'q',s:p.s[p.i++]})}return P};
    if((m=/^(:?)([-=+?])([^]*)$/.exec(op))){const e=v===undefined||(v.L&&!v.L.length)||(m[1]&&v==='');if(m[2]==='+')return e?'':this.str(word(m[3]));if(!e)return v;if(m[2]==='?')fail(`${n}: ${this.str(word(m[3]))||'parameter null or not set'}`);const d=this.str(word(m[3]));if(m[2]==='=')this.setv(n,d);return d}
    const pat=s=>this.pattern(word(s));const each=f=>v?.L?{L:v.L.map(f),star:v.star}:f(v??'');
    if((m=/^(##?|%%?)([^]*)$/.exec(op))){const re=globRe(pat(m[2]));return each(x=>{const N=x.length,big=m[1].length===2;for(let q=0;q<=N;q++){const l=big?N-q:q;if(m[1][0]==='#'?re.test(x.slice(0,l)):re.test(x.slice(N-l)))return m[1][0]==='#'?x.slice(l):x.slice(0,N-l)}return x})}
    if(op[0]==='/'){let s=op.slice(1),all=false,an='';if(s[0]==='/'){all=true;s=s.slice(1)}else if(/^[#%]/.test(s)){an=s[0];s=s.slice(1)}let j=0;while(j<s.length&&s[j]!=='/')j+=s[j]==='\\'?2:s[j]==="'"||s[j]==='"'?Math.max(1,s.indexOf(s[j],j+1)-j+1):1;const p=globRe(pat(s.slice(0,j)),false).source.replace(/\[\^\]\*(?!$)/g,'[^]*'),to=this.str(word(s.slice(j+1)));const re=new RegExp(an==='#'?'^'+p:an==='%'?p+'$':p,all?'g':'');return each(x=>x.replace(re,()=>to))}
    if((m=/^(\^\^?|,,?)$/.exec(op))){const f=m[1][0]==='^'?'toUpperCase':'toLowerCase';return each(x=>m[1].length===2?x[f]():x.slice(0,1)[f]()+x.slice(1))}
    if((m=/^:([^:]*)(?::([^]*))?$/.exec(op))){let a=this.arith(m[1]),l=m[2]===undefined?undefined:this.arith(m[2]);const av=S.env[n];if(v?.L&&av instanceof Arr&&!av.assoc&&a>=0){const q=av.keys().filter(k=>k>=a).map(k=>av.m.get(k));return{L:l===undefined?q:q.slice(0,l),star:v.star}}if(v?.L){let L=n==='@'||n==='*'?[S.script||'bash',...v.L]:v.L;if(a<0)a+=L.length;return{L:L.slice(a,l===undefined?undefined:a+l),star:v.star}}v=v??'';if(a<0)a=Math.max(0,a+v.length);return l===undefined?v.slice(a):l<0?v.slice(a,l):v.slice(a,a+l)}
    fail(`\${${c}}: bad substitution`)}
  part(p){if(p.k==='v')return this.param(p.s);if(p.k==='a')return String(this.arith(p.s));if(p.k==='c')return this.capture(p.a).replace(/\n+$/,'');return p.s}
  str(w){return w.map((p,i)=>{if(p.k==='r')return i===0?p.s.replace(/^~(?=\/|$)/,this.S.env.HOME):p.s;const v=this.part(p);return v?.L?v.L.join(v.star?(this.S.env.IFS??' ')[0]||'':' '):v??''}).join('')}
  pattern(w){return w.map(p=>{const v=this.part(p),s=v?.L?v.L.join(' '):v??'';return p.k==='r'||(!p.q&&p.k!=='q')?s:gesc(s)}).join('')}
  expand(w){
    for(let i=0;i<w.length;i++)if(w[i].k==='r'){const m=/\{([^{}\s]*,[^{}\s]*|-?\d+\.\.-?\d+(?:\.\.\d+)?|[A-Za-z]\.\.[A-Za-z])\}/.exec(w[i].s);if(m){const pre=w[i].s.slice(0,m.index),post=w[i].s.slice(m.index+m[0].length);let a;
      if(m[1].includes(','))a=m[1].split(',');else{const[x,y,st]=m[1].split('..');a=[];if(/\d/.test(x)){const X=+x,Y=+y,s=Math.abs(+st)||1,pad=/^-?0\d|^-?0\d/.test(x)||/^0\d/.test(y)?Math.max(x.length,y.length):0;for(let k=X;X<=Y?k<=Y:k>=Y;k+=X<=Y?s:-s){a.push(String(k).padStart(pad,'0'));if(a.length>5000)break}}else{const X=x.charCodeAt(0),Y=y.charCodeAt(0);for(let k=X;X<=Y?k<=Y:k>=Y;k+=X<=Y?1:-1)a.push(String.fromCharCode(k))}}
      return a.flatMap(v=>this.expand([...w.slice(0,i),...(pre+v+post?[{k:'r',s:pre+v+post}]:[]),...w.slice(i+1)]))}}
    const out=[];let cur=null;const add=(s,q)=>{cur=cur||{s:'',p:'',g:false};cur.s+=s;if(q)cur.p+=gesc(s);else{cur.p+=s.replace(/\\/g,'\\\\');if(/[*?\[]/.test(s))cur.g=true}},brk=()=>{if(cur){out.push(cur);cur=null}};
    w.forEach((p,i)=>{if(p.k==='q'){add(p.s,true);return}if(p.k==='r'){add(i===0?p.s.replace(/^~(?=\/|$)/,this.S.env.HOME):p.s,false);return}
      const v=this.part(p);if(p.q){if(v?.L&&!v.star){if(!v.L.length&&w.length<=2&&w.every(x=>x===p||(x.k==='q'&&!x.s))){cur=null;return}v.L.forEach((x,j)=>{if(j)brk();add(x,true)})}else add(v?.L?v.L.join((this.S.env.IFS??' ')[0]||''):v??'',true);return}
      (v?.L||[v??'']).forEach((x,j)=>{if(j)brk();const F=this.split(x);if(F.lead)brk();F.f.forEach((y,k)=>{if(k)brk();add(y,false)});if(F.trail)brk()})});
    brk();return out.flatMap(f=>{if(!f.g)return[f.s];const g=this.glob(f.p);return g.length?g:[f.s]})}
  split(x){const I=this.S.env.IFS??' \t\n';if(!I)return{f:x?[x]:[]};const ws=[...I].filter(c=>/\s/.test(c)).join(''),nw=[...I].filter(c=>!/\s/.test(c)).join(''),E=s=>s.replace(/[\]\\^-]/g,'\\$&');if(!x)return{f:[]};
    const lead=ws&&new RegExp(`^[${E(ws)}]`).test(x),trail=ws&&new RegExp(`[${E(ws)}]$`).test(x);let s=ws?x.replace(new RegExp(`^[${E(ws)}]+|[${E(ws)}]+$`,'g'),''):x;if(!s)return{f:[],lead,trail};
    const W=ws?`[${E(ws)}]`:'(?!)';const f=s.split(new RegExp(nw?`${W}*[${E(nw)}]${W}*|${W}+`:`${W}+`));if(nw&&f[f.length-1]==='')f.pop();return{f,lead,trail}}
  glob(p){const seg=p.split('/');let P=[''];seg.forEach((s,i)=>{const last=i===seg.length-1;if(s===''){P=P.map(b=>b+(last?'':'/'));return}const N=[];for(const b of P){if(!/[*?\[]/.test(s.replace(/\\./g,''))){const q=b+s.replace(/\\(.)/g,'$1');if(this.has(q))N.push(q);continue}const d=this.has(b||'.');if(d?.t!=='d'||!this.can(d,4))continue;const re=globRe(s);for(const k of Object.keys(d.c).sort())if((k[0]!=='.'||s[0]==='.')&&re.test(k)&&(last||d.c[k].t==='d'))N.push(b+k)}P=last?N:N.map(x=>x+'/')});return P}
  arith(src){const s=this.str(new Parser(src).dq(null)),T=s.match(/0[xX][\da-fA-F]+|\d+#\w+|\d+|[A-Za-z_]\w*|\*\*=?|<<=?|>>=?|\+\+|--|[-+*\/%<>=!&|^]=|&&|\|\||[-+*\/%<>=!~?:,()&|^\[\]]|\S/g)||[];if(!T.length)return 0;let i=0;const me=this;
    const num=t=>/^0[xX]/.test(t)?parseInt(t,16):/#/.test(t)?parseInt(t.split('#')[1],+t.split('#')[0]):/^0\d/.test(t)?(/[89]/.test(t)?fail(`${t}: value too great for base (a leading 0 means octal)`):parseInt(t,8)):+t;
    const rd=r=>{const v=r.i===undefined?me.get(r.n):(a=>a instanceof Arr?a.m.get(r.i):undefined)(me.S.env[r.n]);if(v===undefined||v==='')return 0;return/^\s*[-+]?\d+\s*$/.test(v)?(/^0\d/.test(v.trim())?num(v.trim()):+v):v===r.n?0:me.arith(v)},wr=(r,v)=>{if(r.i===undefined)me.setv(r.n,String(v));else me.setIdx(r.n,String(r.i),String(v));return v},val=x=>typeof x==='object'?rd(x):x;
    const bad=()=>fail(`${s}: syntax error in expression${T[i]?` (error token is "${T.slice(i).join(' ')}")`:': operand expected'}`);
    const prim=()=>{const t=T[i++];if(t==='('){const v=val(comma());if(T[i++]!==')')bad();return v}if(t==='++'||t==='--'){const r=prim();return wr(r,rd(r)+(t==='++'?1:-1))}if(t==='-')return-val(prim());if(t==='+')return val(prim());if(t==='!')return+!val(prim());if(t==='~')return~val(prim());
      if(t===undefined){i--;bad()}if(/^\d/.test(t))return num(t);if(!/^[A-Za-z_]/.test(t)){i--;bad()}const r={n:t};if(T[i]==='['){i++;const a=me.S.env[t];if(a?.assoc){let k='';while(T[i]!==']'&&i<T.length)k+=T[i++];r.i=k}else r.i=val(comma());i++}if(T[i]==='++'||T[i]==='--'){const v=rd(r);wr(r,v+(T[i++]==='++'?1:-1));return v}return r};
    const pow=()=>{const a=prim();if(T[i]==='**'){i++;return val(a)**val(pow())}return a};
    const L=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
    const f={'||':(a,b)=>+(!!a||!!b),'&&':(a,b)=>+(!!a&&!!b),'|':(a,b)=>a|b,'^':(a,b)=>a^b,'&':(a,b)=>a&b,'==':(a,b)=>+(a===b),'!=':(a,b)=>+(a!==b),'<':(a,b)=>+(a<b),'>':(a,b)=>+(a>b),'<=':(a,b)=>+(a<=b),'>=':(a,b)=>+(a>=b),'<<':(a,b)=>a<<b,'>>':(a,b)=>a>>b,'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>b?Math.trunc(a/b):fail('division by 0'),'%':(a,b)=>b?a%b:fail('division by 0'),'**':(a,b)=>a**b};
    const bin=l=>{if(l===L.length)return pow();let a=bin(l+1);while(L[l].includes(T[i])){const o=T[i++];a=f[o](val(a),val(bin(l+1)))+0}return a};
    const asg=()=>{const a=bin(0);if(T[i]==='?'){i++;const x=val(asg());if(T[i++]!==':')bad();const y=val(asg());return val(a)?x:y}if(T[i]==='='||/^([-+*\/%&|^]|\*\*|<<|>>)=$/.test(T[i]||'')){if(typeof a!=='object')bad();const o=T[i++],v=val(asg());return wr(a,o==='='?v:f[o.slice(0,-1)](rd(a),v))}return a};
    const comma=()=>{let a=asg();while(T[i]===','){i++;a=asg()}return a};const r=val(comma());if(i<T.length)bad();return r===0?0:r}
  /* execution */
  capture(a){let o='';this.isolated(()=>this.exec(a,{in:this.io?.in||{s:''},out:s=>o+=s,err:this.io?.err||(()=>{}),piped:true}));return strip(o)}
  isolated(f){const S=this.S,cp=e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,v instanceof Arr?v.copy():v]));this.S={...S,env:cp(S.env),ex:new Set(S.ex),fn:{...S.fn},args:[...S.args],frames:[...S.frames]};let c=0;try{c=f()}catch(e){if(!(e instanceof Sig))throw e;c=e.k==='exit'?e.n:0}finally{this.S=S}S.code=c;return c}
  tick(){if(++this.steps>60000||(this.steps%256===0&&Date.now()>this.dead))fail('stopped: this ran for too long (is the loop endless?)')}
  exec(n,io){this.tick();const S=this.S,old=this.io;this.io=io;try{switch(n.k){
      case'list':{let c=0;for(const x of n.L)c=this.exec(x,io);return c}
      case'bg':return this.isolated(()=>this.exec(n.n,io)),S.code=0;
      case'!':return S.code=this.exec(n.n,io)?0:1;
      case'&&':{const c=this.exec(n.a,io);return c===0?this.exec(n.b,io):c}
      case'||':{const c=this.exec(n.a,io);return c!==0?this.exec(n.b,io):c}
      case'pipe':{let inp=io.in,c=0;n.P.forEach((x,i)=>{const last=i===n.P.length-1;let b='';c=this.isolated(()=>this.exec(x,{in:inp,out:last?io.out:s=>{b+=s;if(b.length>4e6)fail('stopped: too much output')},err:io.err,tty:last&&io.tty,piped:i>0||io.piped}));inp={s:strip(b)}});return S.code=c}
      case'fn':S.fn[n.name]=n.b;return S.code=0}
    return S.code=this.redir(n,io,io=>{this.io=io;const loop=f=>{try{f();return true}catch(e){if(e instanceof Sig&&(e.k==='break'||e.k==='continue')){if(e.n>1)throw new Sig(e.k,e.n-1);return e.k==='continue'}throw e}};
      switch(n.k){
        case'group':return this.exec(n.b,io);
        case'sub':return this.isolated(()=>this.exec(n.b,io));
        case'arith':return this.arith(n.s)?0:1;
        case'cond':return this.cond(n.e)?0:1;
        case'if':for(const[c,b]of n.A)if(this.exec(c,io)===0)return this.exec(b,io);return n.e?this.exec(n.e,io):0;
        case'for':{let c=0;for(const v of n.W?n.W.flatMap(w=>this.expand(w)):[...S.args]){this.tick();this.setv(n.v,v);if(!loop(()=>c=this.exec(n.b,io)))break}return c}
        case'cfor':{let c=0;if(n.e[0].trim())this.arith(n.e[0]);while(!n.e[1].trim()||this.arith(n.e[1])){this.tick();if(!loop(()=>c=this.exec(n.b,io)))break;if(n.e[2].trim())this.arith(n.e[2])}return c}
        case'while':{let c=0;while((this.exec(n.c,io)===0)!==n.until){this.tick();if(!loop(()=>c=this.exec(n.b,io)))break}return c}
        case'case':{const v=this.str(n.w);for(const[P,b]of n.C)if(P.some(p=>globRe(this.pattern(p)).test(v)))return this.exec(b,io);return 0}
        case'cmd':{const A=[];for(const w of n.W){if(w.as){A.push(w);continue}A.push(...this.expand(w))}
          if(!A.length){S.code=0;for(const a of n.A)this.assign(a);return n.A.some(a=>a.w?.some(p=>p.k==='c'))?S.code:0}
          const sv=n.A.map(a=>[a.n,S.env[a.n],S.ex.has(a.n)]);for(const a of n.A){this.assign(a);S.ex.add(a.n)}
          try{return this.argv(A,io)}finally{for(const[k,v,e]of sv){if(v===undefined)delete S.env[k];else S.env[k]=v;if(!e)S.ex.delete(k)}}}
      }})}finally{this.io=old}}
  cond(e){switch(e.o){case'||':return this.cond(e.a)||this.cond(e.b);case'&&':return this.cond(e.a)&&this.cond(e.b);case'!':return!this.cond(e.a)}
    if(e.w)return testUn(this,e.o,this.str(e.w));const l=this.str(e.l);if(e.o==='=='||e.o==='='||e.o==='!=')return globRe(this.pattern(e.r)).test(l)===(e.o!=='!=');
    if(e.o==='=~'){const src=e.r.map(p=>{const v=this.part(p)??'';return p.k==='r'||(!p.q&&p.k!=='q')?v:v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('');const m=reJS(src,true).exec(l),a=new Arr;if(m)m.forEach((x,i)=>a.m.set(i,x??''));this.S.env.BASH_REMATCH=a;return!!m}
    if(e.o==='<')return l<this.str(e.r);if(e.o==='>')return l>this.str(e.r);const q=s=>this.arith(s||'0');return testNum(e.o,q(l),q(this.str(e.r)))}
  redir(n,io,run){let o=io;const say=(f,m)=>{io.err(`bash: ${f}: ${m}\n`);return 1};
    for(const r of n.R||[]){const f=this.str(r.w||[]);
      if(/^<<-?$/.test(r.o)){o={...o,in:{s:f},piped:true};continue}if(r.o==='<<<'){o={...o,in:{s:f+'\n'},piped:true};continue}
      if(r.o==='>&'&&/^[12]$/.test(f)){const t=f==='1'?o.out:o.err;o=r.fd===2?{...o,err:t}:{...o,out:t,tty:false};continue}
      if(!f)return say('',r.w?'ambiguous redirect':'No such file or directory');
      if(r.o==='<'){try{o={...o,in:{s:this.read(f)},piped:true}}catch(e){if(e instanceof ShErr)return say(f,e.message);throw e}continue}
      let node;try{node=this.write(f,'',r.o.endsWith('>>'))}catch(e){if(e instanceof ShErr)return say(f,e.message);throw e}
      const w=s=>{node.d+=strip(s);if(node.d.length>4e6)fail('stopped: too much output')};
      if(r.o[0]==='&'||r.o==='>&')o={...o,out:w,err:w,tty:false};else o=r.fd===2?{...o,err:w}:{...o,out:w,tty:false};
    }return run(o)}
  argv(A,io){const S=this.S,name=A[0];let args=A.slice(1);
    if(!/^(declare|local|export|readonly|typeset)$/.test(name))args=args.map(a=>a.as?`${a.as.n}=${this.str(a.as.w||[])}`:a);
    if(Object.hasOwn(S.fn,name)){if(S.frames.length>200)fail(`${name}: too many nested calls`);const o=S.args;S.args=args;S.frames.push({});try{return this.exec(S.fn[name],io)}catch(e){if(e instanceof Sig&&e.k==='return')return e.n;throw e}finally{S.args=o;const f=S.frames.pop();for(const k in f)if(f[k]===undefined)delete S.env[k];else S.env[k]=f[k]}}
    try{let k=name;
      if(name.includes('/')){const a=this.abs(name),b=a.slice(a.lastIndexOf('/')+1);if(/^(\/usr)?\/s?bin$/.test(a.slice(0,a.lastIndexOf('/')))&&Object.hasOwn(CMDS,b))k=b;
        else{let n;try{n=this.look(a)}catch(e){io.err(`bash: ${name}: ${e.message}\n`);return 127}if(n.t==='d'){io.err(`bash: ${name}: Is a directory\n`);return 126}if(!this.can(n,1)){io.err(`bash: ${name}: Permission denied\n`);return 126}
          const sb=/^#!\s*(\S+)(?:\s+(\S+))?/.exec(n.d);if(sb&&/awk$/.test(sb[1]))return CMDS.awk.call(this,['-f',name,...args],io);if(sb&&/sed$/.test(sb[1]))return CMDS.sed.call(this,[...(sb[2]&&sb[2]!=='-f'?[sb[2].replace('f','')]:[]),'-f',name,...args],io);return this.script(n.d,name,args,io)}}
      if(!Object.hasOwn(CMDS,k)){io.err(`${k}: command not found\n`);return 127}
      if(args.includes('--help')&&DOC[k]){io.out(manText(k));return 0}
      return CMDS[k].call(this,args,io)??0;
    }catch(e){if(e instanceof ShErr){io.err(`${name}: ${e.message}\n`);if(/^stopped:/.test(e.message))throw e;return /^(grep|egrep|awk|gawk|sort|ls)$/.test(name)?2:1}throw e}}
  script(src,name,args,io){const S=this.S;return this.isolated(()=>{const T=this.S;T.env=Object.fromEntries(Object.entries(T.env).filter(([k])=>T.ex.has(k)||k==='IFS'));T.fn={};T.frames=[];T.args=args;T.script=name;T.ro=null;try{return this.exec(parse(src),{...io,tty:false})}finally{S.user=T.user}})}
  prompt(){if(this.ask)return[this.ask.label];const{user,cwd,env}=this.S,h=cwd===env.HOME?'~':cwd.startsWith(env.HOME+'/')?'~'+cwd.slice(env.HOME.length):cwd,r=user==='root',a=r?34:32,b=r?'1;31':'1;34';
    return[`${col(a,'┌──(')}${col(b,user+'@kali')}${col(a,')-[')}${col(1,h)}${col(a,']')}`,`${col(a,'└─')}${col(b,r?'#':'$')} `]}
  run(line,stdin=''){const items=[];let out='',err='';this.steps=0;this.dead=Date.now()+4000;this.cleared=false;this.editor=null;const io={in:{s:stdin},tty:true,out:s=>{items.push(['o',s]);out+=s},err:s=>{items.push(['e',s]);err+=s}};if(stdin)io.piped=true;let code=0;
    try{if(this.ask){const a=this.ask;this.ask=null;code=a.cb(line,io)??0}else if(line.trim()){if(this.hist[this.hist.length-1]!==line)this.hist.push(line);code=this.exec(parse(line),io)}}
    catch(e){if(e instanceof ShErr){io.err('bash: '+e.message+'\n');code=2}else if(e instanceof Sig){code=e.n||0;if(e.k==='exit'&&!this.pop())items.push(['e','(this is your main practice shell, so it stays open)\n'])}else if(e instanceof RangeError){io.err('bash: stopped: too much nesting\n');code=2}else throw e}
    this.S.code=code;return{line,out:strip(out),err:strip(err),code,items,clear:this.cleared}}
  complete(text){const m=/([^\s|;&<>]*)$/.exec(text),w=m[1],before=text.slice(0,m.index),first=/(^|[|;&]\s*|sudo\s+)$/.test(before)&&!w.includes('/');let c;
    if(first)c=Object.keys(CMDS).filter(k=>/^\w/.test(k)&&k.startsWith(w)).sort();
    else{const i=w.lastIndexOf('/')+1,dir=w.slice(0,i),b=w.slice(i),d=this.has(dir?dir.replace(/^~(?=\/)/,this.S.env.HOME):'.');if(d?.t!=='d'||!this.can(d,4))return{text,c:[]};c=Object.keys(d.c).filter(k=>k.startsWith(b)&&(b||k[0]!=='.')).sort().map(k=>dir+k+(d.c[k].t==='d'?'/':''))}
    if(!c.length)return{text,c};let p=c[0];for(const x of c)while(!x.startsWith(p))p=p.slice(0,-1);return{text:before+(p.length>=w.length?p:w)+(c.length===1&&!p.endsWith('/')?' ':''),c}}
}
const testNum=(o,a,b)=>({'-eq':a===b,'-ne':a!==b,'-gt':a>b,'-lt':a<b,'-ge':a>=b,'-le':a<=b})[o];
function testUn(sh,o,x){const n=()=>sh.has(x);switch(o){case'-z':return x==='';case'-n':return x!=='';case'-f':return n()?.t==='f';case'-d':return n()?.t==='d';case'-e':case'-a':return!!n();case'-s':return!!n()&&(n().t==='d'||n().d.length>0);case'-r':return!!n()&&sh.can(n(),4);case'-w':return!!n()&&sh.can(n(),2);case'-x':return!!n()&&sh.can(n(),1);case'-L':case'-h':return false;case'-v':return sh.get(x)!==undefined}fail(`${o}: unary operator expected`)}
