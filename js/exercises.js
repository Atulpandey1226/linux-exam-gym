// Practice files (two versions, so an answer cannot be hard-coded), lessons and questions.
const DATA=v=>{const p=(a,b)=>v?b:a;return{
'emp.csv':'id,name,dept,salary,city\n'+p('101,Asha,HR,42000,Pune\n102,Ravi,IT,55000,Delhi\n103,Meera,IT,61000,Kochi\n104,Sam,Sales,38000,Delhi\n105,Lina,HR,47000,Pune\n106,Omar,Sales,52000,Mumbai\n107,Tara,IT,49000,Delhi\n','201,Nina,IT,39000,Goa\n202,Arun,HR,58000,Delhi\n203,Zoya,Sales,64000,Pune\n204,Dev,IT,71000,Delhi\n205,Kiran,Sales,45000,Goa\n206,Isha,Ops,50500,Kochi\n'),
'marks.txt':p('Asha 78 85 91\nRavi 45 52 38\nMeera 92 88 95\nSam 60 71 66\nLina 33 41 29\n','Nina 55 61 70\nArun 90 97 89\nZoya 20 35 31\nDev 74 68 80\n'),
'story.txt':p('The quick brown fox jumps over the lazy dog.\nLinux is fun and linux is free.\n\nThe the error was fixed on 2026-12-20.\nCall 98765-43210 or mail help@example.com today.\n\nThis line has   extra    spaces.\nEnd of the story.\n','Linux was born in 1991.\n\nthe shell is the heart of linux.\nWe met on 2025-01-15 and again on 2025-02-28.\nWrite to asha@test.org or ravi@test.org now.\nToo   many  spaces  here.\n\n\nThe end.\n'),
'access.log':p('10.0.0.1 GET /index.html 200 512\n10.0.0.2 GET /login 404 90\n10.0.0.1 POST /login 500 120\n10.0.0.3 GET /index.html 200 2048\n10.0.0.2 GET /about 200 300\n10.0.0.1 GET /about 200 310\n10.0.0.4 GET /admin 403 45\n10.0.0.2 POST /login 404 90\n','10.0.0.9 GET /home 200 700\n10.0.0.8 GET /home 500 20\n10.0.0.9 GET /cart 200 650\n10.0.0.7 POST /cart 404 80\n10.0.0.9 GET /pay 500 33\n10.0.0.8 GET /pay 404 71\n'),
'config.ini':p('# server settings\nhost=localhost\nport=8080\n\n# database\ndb_user=admin\ndb_pass=secret\ndebug=true\n','# main\nhost=example.org\nport=9000\ndebug=false\n\n\n# db part\ndb_user=root\n'),
'numbers.txt':p('10\n9\n25\n9\n3\n40\n10\n9\n','7\n100\n7\n12\n5\n5\n88\n'),
'passwd.txt':'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\n'+p('asha:x:1000:1000:Asha:/home/asha:/bin/bash\nravi:x:1001:1001:Ravi:/home/ravi:/bin/zsh\nwww:x:33:33:www:/var/www:/usr/sbin/nologin\n','nina:x:1000:1000:Nina:/home/nina:/bin/zsh\narun:x:1005:1005:Arun:/home/arun:/bin/bash\ndev:x:1007:1007:Dev:/home/dev:/bin/bash\n'),
'phones.txt':p('Asha 98765\nMeera 91234\nTara 90000\n','Dev 98111\nNina 95555\n')}};
const newLab=(v=0,script)=>{const c=Object.fromEntries(Object.entries(DATA(v)).map(([k,d])=>[k,F(d,0o644,'student')]));
  c.project=D({src:D({'main.sh':F('#!/bin/bash\necho main\n',0o644,'student'),'util.sh':F('#!/bin/bash\n# TODO: tidy up\necho util\n',0o644,'student')},0o755,'student'),docs:D({'readme.txt':F('Read me first\n',0o644,'student'),'notes.txt':F(v?'':'TODO: write notes\n',0o644,'student')},0o755,'student'),'old.log':F(v?'x\n':'',0o644,'student'),'run.log':F('started\nTODO rotate\n',0o644,'student')},0o755,'student');
  if(script!==undefined)c['script.sh']=F(nl(script),0o755,'student');
  return new Lab({user:'student',fs:D({home:D({student:D(c,0o755,'student')}),tmp:D({},0o1777),etc:D({hosts:F('127.0.0.1 localhost\n')}),root:D({},0o700),usr:D({bin:D()}),var:D({log:D()})}),users:{root:{uid:0,home:'/root',groups:['root']},student:{uid:1000,home:'/home/student',groups:['student','sudo']}}})};
const TOPICS=[['files','Files and permissions'],['grep','grep and regex'],['pipes','cut, sort, uniq, tr'],['sed','sed'],['awk','awk'],['bash','bash one-liners'],['script','bash scripts']];
const EX=[];let _t='';const T=t=>_t=t,Q=(id,lvl,q,sol,hint,o={})=>EX.push({id,t:_t,lvl,q,sol,hint,...o});

T('files');
Q('f1',1,'List **all** files in the current folder, including hidden ones, in long format.','ls -la','Two letters after one dash: l for long, a for all.',{need:/\bls\b/});
Q('f2',1,'Make the folders `exam/jan/day10` with **one** command.','mkdir -p exam/jan/day10','There is an option that also makes the missing parents.',{after:'find exam | sort'});
Q('f3',1,'Copy `emp.csv` to `emp.bak`, then rename `numbers.txt` to `nums.txt`.','cp emp.csv emp.bak; mv numbers.txt nums.txt','cp copies. mv both moves and renames.',{after:'ls; cat emp.bak nums.txt'});
Q('f4',1,'Print only the **3rd** line of `emp.csv` using `head` and `tail`.','head -n 3 emp.csv | tail -n 1','Take the first three lines, then keep the last one of those.',{need:/head|tail/});
Q('f5',2,'Give `project/src/main.sh` these permissions: owner read, write, run; group read and run; others nothing.','chmod 750 project/src/main.sh','4 = read, 2 = write, 1 = run. Add them for each of the three groups.',{after:'stat -c %a project/src/main.sh'});
Q('f6',2,'Using **letters**, not numbers, add run permission for the owner only on `project/src/util.sh`.','chmod u+x project/src/util.sh','who + what: u is the owner (user), x is run.',{after:'stat -c %a project/src/util.sh',need:/chmod\s+\S*[ugoa]/});
Q('f7',2,'Find every file ending in `.sh` inside `project`.','find project -name "*.sh"','Put the pattern in quotes so the shell does not expand it.',{need:/\bfind\b/,any:1});
Q('f8',2,'Find all **empty files** (not folders) inside `project`.','find project -type f -empty','Combine two tests: one for the type, one for being empty.',{need:/\bfind\b/,any:1});
Q('f9',3,'With one `find` command, delete every `.log` file inside `project`.','find project -name "*.log" -delete','Either -delete at the end, or -exec rm {} \\;',{after:'find project | sort',need:/\bfind\b/});
Q('f10',3,'Count how many **files** (not folders) are inside `project`, at any depth. Print only the number.','find project -type f | wc -l','One result per line, so count the lines.');

T('grep');
Q('g1',1,'Show the lines of `story.txt` that contain `linux`, in any mix of capital and small letters.','grep -i linux story.txt','i for ignore case.',{need:/grep/});
Q('g2',1,'**Count** the lines of `access.log` that contain `404`.','grep -c 404 access.log','grep can count by itself.',{need:/grep/});
Q('g3',1,'Show the lines of `config.ini` that are **not** comments (do not start with `#`).',"grep -v '^#' config.ini",'^ means start of line. One option turns the match around.',{need:/grep/});
Q('g4',2,'Show `config.ini` without comments **and** without empty lines.',"grep -Ev '^(#|$)' config.ini",'An empty line is ^$ . With -E you can write (a|b).',{need:/grep/});
Q('g5',2,'Show the lines of `story.txt` containing the whole word `the` (small letters only), with line numbers.','grep -nw the story.txt','w = whole word, n = numbers.',{need:/grep/});
Q('g6',2,'Print only the **dates** (like 2026-12-20) found in `story.txt`, one per line.',"grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' story.txt",'-o prints only the match. {4} means exactly four times.',{need:/grep/});
Q('g7',2,'Print only the **email addresses** found in `story.txt`.',"grep -oE '[A-Za-z0-9._]+@[A-Za-z0-9.]+[a-z]' story.txt",'letters, then @, then letters and dots.',{need:/grep/});
Q('g8',2,'List only the **names of files** inside `project` that contain `TODO`.','grep -rl TODO project','r = go into folders, l = list names.',{need:/grep/,any:1});
Q('g9',3,'Show the users in `passwd.txt` whose line **ends** with `/bin/bash`.',"grep '/bin/bash$' passwd.txt",'$ means end of line.',{need:/grep/});
Q('g10',3,'Show lines of `story.txt` where the **same word appears twice in a row** (any case, such as `The the`).',"grep -iE '\\b([a-z]+) \\1\\b' story.txt",'( ) remembers a match and \\1 asks for it again.',{need:/grep/});

T('pipes');
Q('p1',1,'Print only the **names** (column 2) from `emp.csv`, without the header.','tail -n +2 emp.csv | cut -d, -f2','tail -n +2 starts at line 2. cut needs a separator and a field.');
Q('p2',1,'Sort `numbers.txt` from **largest to smallest**.','sort -nr numbers.txt','Without n, sort compares text and puts 9 after 10.',{need:/sort/});
Q('p3',1,'Print `numbers.txt` sorted by number with **no duplicates**.','sort -nu numbers.txt','Two options: numeric and unique.');
Q('p4',2,'Count how many times each number appears in `numbers.txt`, with the most frequent first (count then number; for a tie, the larger number first).','sort numbers.txt | uniq -c | sort -k1,1nr -k2,2nr','uniq only merges neighbours, so sort first.',{need:/uniq/,ws:1});
Q('p5',2,'Print the **IP address with the most requests** in `access.log`. Only the address.',"cut -d' ' -f1 access.log | sort | uniq -c | sort -nr | head -1 | awk '{print $2}'",'cut, sort, uniq -c, sort -nr, head: the classic chain.');
Q('p6',2,'Print `story.txt` in **capital letters**.',"tr 'a-z' 'A-Z' < story.txt",'tr does not take a file name. Feed it with < or a pipe.',{need:/\btr\b/});
Q('p7',2,'Squeeze repeated spaces in `story.txt` down to one space.',"tr -s ' ' < story.txt",'s for squeeze.',{need:/\btr\b/});
Q('p8',2,'Sort `emp.csv` (without the header) by **salary, highest first**.','tail -n +2 emp.csv | sort -t, -k4,4nr','-t sets the separator, -k4,4 picks only column 4.',{need:/sort/});
Q('p9',3,'Sort the employees (no header) by **department A to Z**, and inside each department by **salary, highest first**.','tail -n +2 emp.csv | sort -t, -k3,3 -k4,4nr','You can give -k twice. The options nr can belong to one key only.',{need:/sort/});
Q('p10',3,'Join all numbers of `numbers.txt` into one line separated by `+` (like `10+9+25`).','paste -sd+ numbers.txt','paste has -s (one line) and -d (separator).');
Q('p11',3,'Print the **3 most common words** of `story.txt` (ignore case, only letters count; for a tie, A to Z). Format: count then word.',"tr 'A-Z' 'a-z' < story.txt | tr -cs 'a-z' '\\n' | grep . | sort | uniq -c | sort -k1,1nr -k2 | head -3",'Turn everything that is not a letter into a new line, then count.',{ws:1});

T('sed');
Q('s1',1,'Print `config.ini` with the first `=` on each line replaced by ` : `.',"sed 's/=/ : /' config.ini",'s/old/new/ changes the first match on each line.',{need:/\bsed\b/});
Q('s2',1,'Replace **every** `the` with `THE` in `story.txt`.',"sed 's/the/THE/g' story.txt",'Add g at the end for all matches.',{need:/\bsed\b/});
Q('s3',1,'Print only lines **2 to 4** of `emp.csv`.',"sed -n '2,4p' emp.csv",'-n silences sed, p prints.',{need:/\bsed\b/});
Q('s4',1,'Print `emp.csv` without its **first line**.',"sed '1d' emp.csv",'d deletes the lines you address.',{need:/\bsed\b/});
Q('s5',2,'Delete all **empty lines** from `story.txt`.',"sed '/^$/d' story.txt",'Address lines with /pattern/ instead of a number.',{need:/\bsed\b/});
Q('s6',2,'Remove comment lines **and** empty lines from `config.ini`.',"sed '/^#/d;/^$/d' config.ini",'Separate two commands with ;',{need:/\bsed\b/});
Q('s7',2,'Change the port to `3000` **inside the file** `config.ini` (whatever the port is now).',"sed -i 's/^port=.*/port=3000/' config.ini",'-i edits the file itself. .* matches the old value.',{need:/\bsed\b/,after:'cat config.ini'});
Q('s8',2,'Put double quotes around **every line** of `numbers.txt`.',"sed 's/.*/\"&\"/' numbers.txt",'& stands for everything that matched.',{need:/\bsed\b/});
Q('s9',2,'Print the **last line** of `emp.csv`.',"sed -n '$p' emp.csv",'$ as an address means the last line.',{need:/\bsed\b/});
Q('s10',2,'In `emp.csv`, replace `Delhi` with `New Delhi`, but **only on lines that contain** `IT`.',"sed '/IT/s/Delhi/New Delhi/' emp.csv",'Put an address in front of s.',{need:/\bsed\b/});
Q('s11',3,'Swap the first two columns of `emp.csv` (so `name,id,…`).',"sed -E 's/^([^,]*),([^,]*)/\\2,\\1/' emp.csv",'[^,]* is "anything but a comma". Groups come back as \\1 and \\2.',{need:/\bsed\b/});
Q('s12',3,'Change dates in `story.txt` from `2026-12-20` to `20/12/2026`.',"sed -E 's/([0-9]{4})-([0-9]{2})-([0-9]{2})/\\3\\/\\2\\/\\1/g' story.txt",'Three groups. Use another separator such as s|…|…| to avoid \\/ .',{need:/\bsed\b/});
Q('s13',3,'Insert the line `# checked` **above** every line of `config.ini` that starts with `port`.',"sed '/^port/i # checked' config.ini",'i inserts before, a appends after.',{need:/\bsed\b/});
Q('s14',3,'Print the lines of `config.ini` from the one starting `host` **up to** the one starting `debug`.',"sed -n '/^host/,/^debug/p' config.ini",'An address can be a range: /start/,/end/',{need:/\bsed\b/});
Q('s15',3,'Make the **first letter of every line** of `story.txt` a capital.',"sed 's/^./\\U&/' story.txt",'GNU sed: \\U turns what follows into capitals.',{need:/\bsed\b/});

T('awk');
Q('a1',1,'Print the **name and last mark** from each line of `marks.txt`.',"awk '{print $1, $NF}' marks.txt",'$1 is the first field, $NF the last.',{need:/awk/});
Q('a2',1,'From `emp.csv`, print only the **name and city** columns with a space between (no header).',"awk -F, 'NR>1 {print $2, $5}' emp.csv",'-F, sets the separator. NR>1 skips the header.',{need:/awk/});
Q('a3',1,'Print the names of employees who earn **more than 50000**.',"awk -F, 'NR>1 && $4>50000 {print $2}' emp.csv",'A condition goes before the { }. Join two with &&.',{need:/awk/});
Q('a4',1,'Print the **number of lines** in `story.txt` using awk.',"awk 'END{print NR}' story.txt",'END runs after the last line.',{need:/awk/});
Q('a5',2,'Print the **total of all salaries** in `emp.csv`.',"awk -F, 'NR>1{s+=$4} END{print s}' emp.csv",'Add up in the main block, print in END.',{need:/awk/});
Q('a6',2,'For each student in `marks.txt` print the name and **average with 2 decimals** (like `Asha 84.67`).',"awk '{printf \"%s %.2f\\n\", $1, ($2+$3+$4)/3}' marks.txt",'printf does not add a new line for you.',{need:/awk/});
Q('a7',2,'Print each department and its **number of employees** (`HR 2`). Any order.',"awk -F, 'NR>1{c[$3]++} END{for(d in c) print d, c[d]}' emp.csv",'Use an array with the department as the key.',{need:/awk/,any:1});
Q('a8',2,'Print the **name of the highest paid** employee.',"awk -F, 'NR>1 && $4>m {m=$4; n=$2} END{print n}' emp.csv",'Remember the best salary so far and its name.',{need:/awk/});
Q('a9',2,'For each student print the name and `PASS` if **every** mark is 40 or more, otherwise `FAIL`.',"awk '{r=\"PASS\"; for(i=2;i<=NF;i++) if($i<40) r=\"FAIL\"; print $1, r}' marks.txt",'Loop over fields 2 to NF.',{need:/awk/});
Q('a10',2,'Print the **total bytes** (last column) for status `200` lines in `access.log`.',"awk '$4==200{s+=$5} END{print s+0}' access.log",'Status is field 4.',{need:/awk/});
Q('a11',3,'Print each department with its **average salary, 2 decimals**, sorted A to Z.',"awk -F, 'NR>1{s[$3]+=$4;c[$3]++} END{for(d in s) printf \"%s %.2f\\n\", d, s[d]/c[d]}' emp.csv | sort",'Two arrays with the same key: a sum and a count.',{need:/awk/});
Q('a12',3,'Remove **repeated lines** from `numbers.txt` but keep the original order.',"awk '!seen[$0]++' numbers.txt",'Print a line only when its counter was still 0.',{need:/awk/});
Q('a13',3,'Print the lines of `numbers.txt` in **reverse order** using awk.',"awk '{a[NR]=$0} END{for(i=NR;i>0;i--) print a[i]}' numbers.txt",'Store every line in an array, then count down.',{need:/awk/});
Q('a14',3,'Using both `phones.txt` and `emp.csv`, print **name, city, phone** separated by spaces for employees that have a phone, in the order of `emp.csv`.',"awk 'NR==FNR{p[$1]=$2;next} $2 in p{print $2,$5,p[$2]}' phones.txt FS=, emp.csv",'NR==FNR is true only for the first file. You can change FS between the files.',{need:/awk/});
Q('a15',3,'Print each `config.ini` setting as `key -> value`, skipping comments and empty lines.',"awk -F= '!/^#/ && NF==2 {print $1, \"->\", $2}' config.ini",'NF tells you whether the line really had a =.',{need:/awk/});
Q('a16',3,'Print `emp.csv` (no header) as a table: name padded to **10 characters on the right**, then salary **right-aligned in 8**.',"awk -F, 'NR>1{printf \"%-10s%8d\\n\", $2, $4}' emp.csv",'%-10s pads on the right, %8d on the left.',{need:/awk/});

T('bash');
Q('b1',1,'Print the numbers **1 to 5**, one per line, with a `for` loop.','for i in {1..5}; do echo $i; done','for … in …; do …; done',{need:/\bfor\b/});
Q('b2',1,'Print the sum `17 + 25` using shell arithmetic.','echo $((17+25))','Double brackets after a dollar sign.',{need:/\$\(\(|expr|let/});
Q('b3',1,'Print `The file has N lines` where N is the line count of `emp.csv`.','echo "The file has $(wc -l < emp.csv) lines"','$( ) puts the output of a command into text.');
Q('b4',2,'If `config.ini` exists print `yes`, otherwise print `no`.','if [ -f config.ini ]; then echo yes; else echo no; fi','Mind the spaces inside [ ].',{need:/-[fe]\b|test/});
Q('b5',2,'For every `.txt` file in this folder print its name **without** `.txt`.','for f in *.txt; do echo "${f%.txt}"; done','${f%.txt} cuts the ending off.');
Q('b6',2,'Set `s="hello world"`, then print its **length** and its **first 5 characters**, on two lines, using only bash.','s="hello world"; echo ${#s}; echo ${s:0:5}','${#s} and ${s:start:count}',{need:/\$\{/});
Q('b7',2,'Read `numbers.txt` with a `while read` loop and print the **sum**.','t=0; while read n; do t=$((t+n)); done < numbers.txt; echo $t','Use < file after done. With a pipe the total would be lost.',{need:/while/});
Q('b8',2,'Write the **normal** output of `ls emp.csv nofile` to `out.txt` and the **errors** to `/dev/null`.','ls emp.csv nofile > out.txt 2> /dev/null','1 is normal output, 2 is errors.',{after:'cat out.txt',need:/2>/});
Q('b9',3,'Make an array with `red green blue`, then print **how many items** it has and the **last item**, on two lines.','a=(red green blue); echo ${#a[@]}; echo ${a[-1]}','${#a[@]} counts. Index -1 is the last.',{need:/=\(/});
Q('b10',3,'Using a `for` loop, make a copy of every `.txt` file here ending in `.txt.bak`.','for f in *.txt; do cp "$f" "$f.bak"; done','Put "$f" in quotes.',{after:'ls',need:/\bfor\b/});

T('script');
Q('x1',1,'Print `Hello, NAME!` using the first argument. If there is **no** argument, use `World`.','#!/bin/bash\nname=${1:-World}\necho "Hello, $name!"','${1:-World} gives a default.',{sc:['Asha','','"Ravi Kumar"']});
Q('x2',1,'The script gets **two whole numbers**. Print the larger one.','#!/bin/bash\nif [ "$1" -gt "$2" ]; then\n  echo "$1"\nelse\n  echo "$2"\nfi','Use -gt for numbers, not >.',{sc:['3 9','10 9','-5 -2','7 7']});
Q('x3',1,'The script gets one number. Print `even` or `odd`.','#!/bin/bash\nif (( $1 % 2 == 0 )); then echo even; else echo odd; fi','% gives the remainder.',{sc:['4','7','0','101']});
Q('x4',2,'Print the **factorial** of the first argument.','#!/bin/bash\nr=1\nfor ((i=2;i<=$1;i++)); do r=$((r*i)); done\necho $r','Start at 1 and multiply in a loop.',{sc:['5','0','1','10']});
Q('x5',2,'The argument is a path. Print `file`, `folder` or `missing`.','#!/bin/bash\nif [ -f "$1" ]; then echo file\nelif [ -d "$1" ]; then echo folder\nelse echo missing\nfi','-f, then elif -d, then else.',{sc:['emp.csv','project','nope.txt']});
Q('x6',2,'If the number of arguments is **not exactly 2**, print `Usage: script.sh A B` and exit with code **1**. Otherwise print their sum.','#!/bin/bash\nif [ $# -ne 2 ]; then\n  echo "Usage: script.sh A B"\n  exit 1\nfi\necho $(($1+$2))','$# is the number of arguments.',{sc:['1 2','5','','1 2 3'],code:1});
Q('x7',2,'Print the **sum of all arguments**, however many there are (0 if none).','#!/bin/bash\ns=0\nfor n in "$@"; do s=$((s+n)); done\necho $s','Loop over "$@".',{sc:['1 2 3','10','','5 -5 20 7']});
Q('x8',2,'Use `case`: for a file name ending in `.txt` print `text`, `.sh` print `script`, `.jpg` or `.png` print `image`, otherwise `unknown`.','#!/bin/bash\ncase "$1" in\n  *.txt) echo text;;\n  *.sh) echo script;;\n  *.jpg|*.png) echo image;;\n  *) echo unknown;;\nesac','Each branch ends in ;; and two patterns are joined with |.',{sc:['a.txt','run.sh','pic.png','me.jpg','data.csv'],need:/\bcase\b/});
Q('x9',2,'Print the argument **reversed**, using a loop (no `rev`).','#!/bin/bash\ns=$1\nr=""\nfor ((i=${#s}-1;i>=0;i--)); do r="$r${s:i:1}"; done\necho "$r"','Walk from the last index down to 0 with ${s:i:1}.',{sc:['linux','a','"ab cd"']});
Q('x10',3,'Print `prime` or `not prime` for the number given (1 is not prime).','#!/bin/bash\nn=$1\nif (( n < 2 )); then echo "not prime"; exit; fi\nfor ((i=2;i*i<=n;i++)); do\n  if (( n % i == 0 )); then echo "not prime"; exit; fi\ndone\necho prime','Try dividing by every i while i*i <= n.',{sc:['7','1','9','2','97','100']});
Q('x11',3,'The argument is a **department**. Read `emp.csv` and print the names of its employees, then `Total: N`.','#!/bin/bash\nc=0\nwhile IFS=, read -r id name dept sal city; do\n  if [ "$dept" = "$1" ]; then echo "$name"; c=$((c+1)); fi\ndone < emp.csv\necho "Total: $c"','while IFS=, read -r a b c …; do …; done < emp.csv',{sc:['IT','HR','Sales','None']});
Q('x12',3,'Read lines from **standard input** and print the longest one (the first, if there is a tie).','#!/bin/bash\nbest=""\nwhile IFS= read -r l; do\n  if [ ${#l} -gt ${#best} ]; then best=$l; fi\ndone\necho "$best"','Keep the best line so far and compare lengths.',{sc:['< story.txt','< emp.csv','< numbers.txt']});
Q('x13',3,'Write a **function** `is_leap` that returns 0 for a leap year. The script prints `leap` or `common` for the year given.','#!/bin/bash\nis_leap() {\n  (( ($1 % 4 == 0 && $1 % 100 != 0) || $1 % 400 == 0 ))\n}\nif is_leap "$1"; then echo leap; else echo common; fi','Divisible by 4 but not 100, or divisible by 400.',{sc:['2024','2023','1900','2000'],need:/is_leap\s*\(\)|function\s+is_leap/});
Q('x14',3,'The argument is a folder. For each `.sh` file **directly inside** it print `NAME LINES`, where NAME has no folder part. If it is not a folder, print `not a folder` and exit with code 2.','#!/bin/bash\nif [ ! -d "$1" ]; then echo "not a folder"; exit 2; fi\nfor f in "$1"/*.sh; do\n  echo "$(basename "$f") $(wc -l < "$f")"\ndone','basename removes the folder. wc -l < file gives only the number.',{sc:['project/src','emp.csv'],code:1});
Q('x15',3,'Write it as an **awk script inside bash**: print each IP in `access.log` with its number of requests and total bytes (`IP COUNT BYTES`), sorted by bytes, highest first.',"#!/bin/bash\nawk '{c[$1]++; b[$1]+=$5} END{for(i in c) print i, c[i], b[i]}' access.log | sort -k3,3nr",'Two arrays, printed in END, then sort -k3,3nr.',{sc:[''],need:/awk/});

const _c=(s,o)=>{let L=s.replace(/\s+$/,'').split('\n').map(l=>o.ws?l.trim().replace(/\s+/g,' '):l.replace(/\s+$/,''));if(o.any)L.sort();return L.join('\n')};
const testLine=(e,a)=>`bash script.sh ${a}`.trim();
// answer: a typed line, or the text of a script. live: the terminal, for tasks solved in several steps
function judge(e,ans,live){
  if(e.need&&!e.need.test(ans.replace(/^\s*#(?!!).*$/gm,'')))return{ok:false,need:true};
  if(e.sc){const R=[];for(const v of[0,1])for(const a of e.sc){const x=newLab(v,ans).run(testLine(e,a)),y=newLab(v,e.sol).run(testLine(e,a));R.push({cmd:testLine(e,a),v,ok:_c(x.out,e)===_c(y.out,e)&&(!e.code||x.code===y.code),got:x.out+(x.err?x.err:''),want:y.out,gc:x.code,wc:y.code})}return{ok:R.every(r=>r.ok),R}}
  const g=(v,s)=>{const L=newLab(v),r=L.run(s);return e.after?L.run(e.after).out:r.out},same=v=>_c(g(v,ans),e)===_c(g(v,e.sol),e);
  if(same(0))return{ok:same(1),hard:!same(1)};
  if(e.after&&live){const c=live.S.cwd,u=live.S;live.S={...u,cwd:'/home/student',env:{...u.env},args:[]};const o=live.run(e.after).out;live.hist.pop();live.S=u;live.S.cwd=c;if(_c(o,e)===_c(g(0,e.sol),e))return{ok:true}}
  return{ok:false}}
const expected=e=>{if(e.sc)return e.sc.slice(0,3).map(a=>`$ ${testLine(e,a)}\n${newLab(0,e.sol).run(testLine(e,a)).out}`).join('');const L=newLab(0),r=L.run(e.sol);return e.after?`$ ${e.after}\n${L.run(e.after).out}`:r.out};
