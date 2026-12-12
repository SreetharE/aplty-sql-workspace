const $=s=>document.querySelector(s),main=$('main'),levels=['Beginner','Intermediate','Advanced'],cats=['All topics','Fundamentals','Aggregation','Joins','Advanced SQL','Data changes']
let hist=JSON.parse(localStorage.sqlHistory||'[]'),id=+(localStorage.sqlId||0),level=0,cat=0,active=false,worker,timeout,start,set=[],pos,results=[],retryCode=''
function stop(){clearTimeout(timeout);worker?.terminate();worker=null}
const esc=x=>String(x??'NULL').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const paths={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',chart:'M4 20V12M11 20V4M18 20V8',retry:'M3 11a9 9 0 1 1 2 7M3 4v7h7',check:'M21 12a9 9 0 1 1-9-9q3 0 5 1M8 11l4 4L22 4',target:'M21 12a9 9 0 1 1-9-9q2 0 4 1M17 12a5 5 0 1 1-5-5M12 12l9-9M18 3v3h3',clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8v5l3 2M10 1h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6'}
function icon(k,w=19){return `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const topic=()=>bank[id],fmt=n=>+n.toFixed(2),btn=(name,fn,c='outline')=>`<button class="${c}" onclick="${fn}">${name}</button>`,time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
function page(html,i=0){
stop();active=false
$('nav').innerHTML=btn('<svg width="34" height="34" viewBox="0 0 34 34"><path fill="#008363" d="M0 29L14 5h7L7 29zm11 0 11-19 11 19h-8l-4-7-4 7z"/></svg>Aptly<em>SQL</em>','home()','logo')+['Practice','My progress','Mistakes'].map((x,j)=>btn(icon(['book','chart','retry'][j])+x,['home()','historyView()','historyView(true)'][j],j===i?'on':'')).join('')+'<span class="avatar">SE</span>'
main.innerHTML=html;window.scrollTo(0,0)}
function stats(h){
let n=h.length
return '<div class="card stats">'+['Queries checked','Accuracy','Avg. time'].map((x,j)=>`<div class="stat"><span class="ic ${['blue','','violet'][j]}">${icon(['check','target','clock'][j],24)}</span><div><small>${x}</small><b>${[n,n?Math.round(h.filter(a=>a.ok).length*100/n)+'%':'—',n?fmt(h.reduce((s,a)=>s+a.sec,0)/n)+'s':'—'][j]}</b></div></div>`).join('')+'</div>'}
function home(){cat=0;page(`<section class="hero"><div class="tag">CAMPUS PLACEMENT PREP</div><h1>Let’s practice SQL, Sreethar!</h1><p>Learn a concept, write a query, and check your results.</p><div class="row">${btn(topic().name+icon('down'),'library()','pick')}${btn('Start practice','lesson(Number(localStorage.sqlId||0))','primary')}</div></section>${stats(hist)}<div class="flex" id="library"><div class="row"><h2>Topic library</h2><b class="count"></b></div><label class="search">${icon('search')}<input type="search" placeholder="Search topics..." aria-label="Search topics" oninput="cards()"></label></div><div class="row filters"></div><div class="grid" id="cards"></div>`);filter(0)}
function library(){$('input').focus();$('#library').scrollIntoView({behavior:'smooth'})}
function filter(j){cat=j;$('.filters').innerHTML=cats.map((n,i)=>btn(n,'filter('+i+')','chip '+(i===j?'on':''))).join('');cards()}
function cards(){
let q=$('input').value.trim().toLowerCase(),count=0
$('#cards').innerHTML=bank.map((t,i)=>{
if(cat&&+t.group+1!==cat||!(t.name+' '+t.example+' '+t.why).toLowerCase().includes(q))return ''
count++
let h=hist.filter(a=>a.id===i)
return btn(`<span class="ic ${['blue','violet','orange','','pink','blue'][i%6]}">${t.icon}</span><span><b>${t.name}</b><small>${h.length?h.length+' answered · '+Math.round(h.filter(a=>a.ok).length*100/h.length)+'% correct':'3 levels'}</small></span>${icon('right')}`,'lesson('+i+')','card topic')
}).join('')||'<p>No matching topics.</p>';$('.count').textContent=count}
function plan(i){
let h=hist.filter(a=>a.id===i),l=h.at(-1)?.l||0,r=h.filter(a=>a.l===l).slice(-3),c=r.filter(a=>a.ok).length
if(r.length===3&&c>=2&&r.reduce((s,a)=>s+a.sec,0)<=3*goal(l))return Math.min(2,l+1)
return r.length===3&&c===0?Math.max(0,l-1):l}
function goal(l){return [90,150,240][l]}
const key=a=>[a.id,a.l,a.n].join('-'),pre=x=>'<pre>'+esc(x)+'</pre>'
function wrong(h=hist){
let m=new Map;for(let a of h)if(a.ok)m.delete(key(a));else m.set(key(a),a)
return [...m.values()].reverse()}
function table(r){return '<div class="scroll"><table><thead><tr>'+r.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+r.values.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><small>'+r.values.length+' rows</small>'}
function execute(code,a,check,example,done){
stop();worker=new Worker('engine.js')
let finish=data=>{stop();done(data)}
timeout=setTimeout(()=>finish({error:'Time limit reached. Check your joins or simplify the query.'}),6000)
worker.onmessage=e=>finish(e.data)
worker.onerror=()=>finish({error:'The SQL engine could not run this query. Try again.'})
worker.postMessage({code,a,check,example})}
function lesson(i,l=plan(i)){
localStorage.sqlId=id=i;level=l;let t=topic()
page(`<div class="panel">${btn('All topics','home();library()')}<h1>${t.name}</h1><div class="row">${levels.map((x,j)=>btn(x,'lesson('+i+','+j+')','chip '+(l===j?'on':''))).join('')}</div>
<div class="card stack"><div class="tag">PLACEMENT DATABASE · SQLITE</div><h2>How it works</h2><p>${t.why}</p><h3>Worked example</h3>${pre(t.example)}<div id="example">Loading example…</div><div class="box"><b>Shortcut</b><p>${t.tip}</p></div><details><summary>Tanglish explanation</summary><p>${t.ta}</p></details></div>
<div class="flex"><small>3 challenges · Aim for ${goal(l)}s each</small>${btn('Start timed set','begin()','primary')}</div></div>`)
execute(t.example,{id,l,n:0},false,false,r=>$('#example').innerHTML=r.error?esc(r.error):table(r.result))}
function begin(items){
let pool=variants.map((_,n)=>({id,n,l:level})),h=hist.filter(x=>x.id===id&&x.l===level)
pool.sort((a,b)=>h.findLastIndex(x=>x.n===a.n)-h.findLastIndex(x=>x.n===b.n))
set=items||pool;pos=0;results=[];question()}
function nextSet(){
let l=plan(id),h=hist.filter(a=>a.id===id),items=[]
function push(a){if(a&&items.length<3&&!items.some(x=>key(x)===key(a)))items.push(a)}
push(wrong(h)[0])
push(h.slice().reverse().find(a=>a.ok&&a.sec>goal(a.l)))
let pool=[0,1,2].map(n=>({id,l,n}))
pool.sort((a,b)=>h.findLastIndex(x=>key(x)===key(a))-h.findLastIndex(x=>key(x)===key(b)))
pool.forEach(push);begin(items)}
function samples(){
return schema.split('CREATE TABLE ').slice(1).map(x=>{
let name=x.split('(')[0],columns=x.split('(')[1].split(')')[0].split(',').map(s=>s.trim().split(' ')[0]),values=x.split('VALUES')[1].trim().slice(1,-2).split('),(').map(row=>row.split(',').map(s=>s.replaceAll("'","")))
return '<details><summary>'+name+'</summary>'+table({columns,values})+'</details><small>'+columns.join(', ')+'</small>'}).join('')}
function solution(a){let t=bank[a.id],q=task(a)
return `<h3>Step-by-step solution</h3><ol><li>${t.why}</li><li>${q.hint}</li><li>${q.type==='write'?'Check that only the intended rows changed.':'Return the requested columns in order, checking duplicates and ties.'}</li></ol>${pre(q.sql)}<p><b>Shortcut</b> · ${t.tip}</p><details><summary>Tanglish explanation</summary><p>${t.ta}</p></details>`}
function elapsed(){return Math.round((Date.now()-start)/1000)}
setInterval(()=>{if(active)$('#timer').textContent=time(elapsed())},250)
function question(){
let a=set[pos];id=a.id;level=a.l;let t=topic(),q=task(a)
page(`<div class="stack"><div class="flex">${btn('Exit set','home()')}<small>Challenge ${pos+1} of ${set.length} · ${levels[level]}</small><div class="row">${icon('clock')}<b id="timer">00:00</b> / ${goal(level)}s</div></div><div class="line"><div style="width:${100*pos/set.length}%"></div></div>
<div class="work"><section class="card stack"><div class="tag">${t.name}</div><h2>${q.prompt}</h2><p>${q.type==='write'?'Each run starts with fresh tables. Check the final table contents.':'Match the column order. '+(q.type==='order'?'Row order matters.':'Row order and column labels are ignored.')}</p><h3>Sample tables</h3>${samples()}<details><summary>Hint</summary>${q.hint}</details><details><summary>Tanglish explanation</summary>${t.ta}</details></section>
<section class="card stack"><div class="flex"><h2>SQL editor</h2><small>SQLite · Ctrl + Enter to run</small></div><textarea aria-label="SQL query" spellcheck="false" maxlength="6000" placeholder="Write your query here…">${esc(a.code||'')}</textarea><div class="row" id="actions">${btn('Run query','runSQL(false)')}${btn('Check answer','runSQL(true)','primary')}${btn('Clear',"$('textarea').value='';$('textarea').focus()",'')}</div><small>Run to preview. Check to record your answer and time.</small><div class="stack" id="out"></div></section></div></div>`)
$('textarea').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runSQL(false)}}
active=true;start=Date.now()}
function runSQL(check){
if(!active||worker)return
let a=set[pos],code=$('textarea').value,sec=Math.max(1,elapsed()),out=$('#out')
if(!code.trim()){out.textContent='Enter a query first.';return}
out.textContent='Running…';$('textarea').readOnly=true
execute(code,a,check,false,r=>{
$('textarea').readOnly=false
if(r.error){out.innerHTML='<div class="box bad error">'+esc(r.error)+'</div><p>Fix the query and try again. The timer is still running.</p>';return}
if(!check){out.innerHTML='<b>Query output</b>'+table(r.result);return}
active=false;$('#timer').textContent=time(sec);$('textarea').readOnly=true;$('#actions').innerHTML=''
let record={id,l:level,n:a.n,sec,code,date:Date.now(),ok:r.ok}
results.push(record);hist.push(record)
try{localStorage.sqlHistory=JSON.stringify(hist)}catch{alert('Browser storage is full. This attempt is only available until you reload.')}
out.innerHTML=`<div class="box ${r.ok?'good':'bad'}"><b>${r.ok?'Correct on both datasets':r.equal?'Different result on the second dataset. Check ties, filters and hard-coded values.':'Results differ from the expected output.'}</b> · ${sec}s</div><details ${r.ok?'':'open'}><summary>Your result</summary>${table(r.result)}</details>${!r.equal?'<details open><summary>Expected result</summary>'+table(r.expected)+'</details>':''}${solution(a)}${btn(pos+1===set.length?'View results':'Next challenge','advance()','primary')}`
out.scrollIntoView({block:'nearest'})})}
function advance(){
if(++pos<set.length){question();return}
let miss=wrong(results)
page(`<div class="panel"><h1>Set complete</h1><p>${topic().name} · ${results.length-miss.length} of ${results.length} correct</p>${stats(results)}<div class="card stack"><h2>Next set · ${levels[plan(id)]}</h2><p>Your next set revisits missed or slow queries and fills the remaining spots with practice at your recommended level. Two correct answers in three within the average time target move you up a level.</p><div class="row">${btn('Generate next set','nextSet()','primary')}${miss.length?btn('Retry mistakes','begin(wrong(results))'):''}${btn('Change topic','home()')}</div></div>${records(results)}</div>`)}
function records(h){return h.map(a=>`<details class="card stack"><summary>${bank[a.id].name} · ${levels[a.l]} · ${a.ok?'Correct':'Incorrect'} · ${a.sec}s<br><small>${new Date(a.date).toLocaleString()}</small></summary><b>${task(a).prompt}</b><p>Your query</p>${pre(a.code)}${solution(a)}${btn('Retry query','begin([hist['+hist.indexOf(a)+']])')}</details>`).join('')}
function historyView(m=false,i=-1){
let h=(m?wrong():hist.slice().reverse()).filter(a=>i<0||a.id===i)
page(`<div class="panel"><div class="flex"><h1>${m?'Mistakes':'My progress'}</h1><select aria-label="Filter topic" onchange="historyView(${m},+this.value)"><option value="-1">All topics</option>${bank.map((t,j)=>`<option value="${j}" ${i===j?'selected':''}>${t.name}</option>`).join('')}</select></div>${m?'<p>Correct a missed question to clear it from this list.</p>':stats(h)+'<small>All attempts, including retries, saved in this browser.</small>'}${h.length?(m&&i>=0?btn('Retry this topic','begin(wrong().filter(a=>a.id==='+i+'))','primary'):'')+records(h):'<div class="card stack"><p>'+(m?'No outstanding mistakes.':'No attempts yet.')+'</p>'+btn('Choose topic','home()','primary')+'</div>'}</div>`,m?2:1)}
home()
