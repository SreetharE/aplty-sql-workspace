importScripts('sql-asm.js','lessons.js')
const ready=initSqlJs()
onmessage=async({data:{code,a,check,example}})=>{
try{
const SQL=await ready,t=task(a),write=t.type==='write'&&!example
function run(q,hidden){
let db=new SQL.Database()
try{
db.run(schema+(hidden?extra:''))
if(!write)db.run('PRAGMA query_only=ON')
if(!q.trim())throw Error('Enter a SQL statement first.')
if(!/^\s*(select|with|insert|update|delete)\b/i.test(q))throw Error('Begin with SELECT, WITH, INSERT, UPDATE or DELETE.')
let count=0,output
for(let stmt of db.iterateStatements(q)){
if(++count>1)throw Error('Run one statement at a time.')
let columns=stmt.getColumnNames(),values=[]
while(stmt.step()){if(values.length>=200)throw Error('More than 200 rows. Check your join condition.');values.push(stmt.get())}
output={columns,values}
}
if(write&&!check&&output?.columns.length)return [output,output]
if(write)return ['students','offers','departments'].map(x=>db.exec('SELECT * FROM '+x+' ORDER BY 1')[0]||{columns:[],values:[]})
if(!output?.columns.length)throw Error('Return the requested columns using SELECT.')
return [output]
}finally{db.close()}}
const norm=rows=>JSON.stringify(rows.map(({columns,values})=>[columns.length,t.type==='order'?values:values.map(x=>JSON.stringify(x)).sort()]))
let result=run(code,false),i=write&&a.id===15?1:0,out={result:result[i]}
if(check){
let expected=run(t.sql,false)
out.expected=expected[i]
out.equal=norm(result)===norm(expected)
out.ok=out.equal&&norm(run(code,true))===norm(run(t.sql,true))
}
postMessage(out)
}catch(e){postMessage({error:e.message})}}
