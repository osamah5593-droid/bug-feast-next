// Single-node deployment. Keep the SQLite volume outside the static root.
const {createServer}=require('node:http')
const {DatabaseSync}=require('node:sqlite')
const {createHash,randomBytes}=require('node:crypto')
const fs=require('node:fs')
const F=require('./web/engine.js'),levels=require('./web/levels.json')
const hash=s=>createHash('sha256').update(s).digest('hex')
const integer=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const list=(x,f)=>Array.isArray(x)&&x.every(f)
const nums=x=>list(x,n=>integer(n,100))
const palettes=['classic','wood','ocean','candy','mint','night','gold','bee','star','ninja','crown','jade','aurora']
const moves=m=>list(m,n=>integer(n,3))&&m.length<=24
const byLevel=(x,fn)=>record(x)&&Object.entries(x).every(([k,v])=>/^(?:[1-9]\d?|100)$/.test(k)&&fn(v))
const fields=(x,schema)=>record(x)&&Object.entries(x).every(([k,v])=>Object.hasOwn(schema,k)&&schema[k](v))
function validSave(save){
 const bool=v=>typeof v==='boolean', num=n=>integer(n),item=s=>palettes.includes(s)
 const checks={level:n=>integer(n,101),coins:num,owned:a=>list(a,item),skin:item,frame:item,
   stars:a=>byLevel(a,n=>integer(n,3)),keys:num,lang:l=>l==='ar'||l==='en',milestones:nums,
   pu:p=>fields(p,{mag:num,shd:num,x2:num,queen:num}),opt:o=>fields(o,{music:bool,sfx:bool}),
   daily:d=>fields(d,{last:x=>typeof x==='string'&&x.length<30,streak:n=>integer(n,7)}),
   log:l=>fields(l,{run:num,day:num,week:num,perfect:nums,wins:nums,daily:bool,weekly:bool,claimed:bool,cup:x=>byLevel(x,moves)})}
 return record(save)&&Object.entries(save).every(([k,v])=>Object.hasOwn(checks,k)&&(v===null||checks[k](v)))
}
function makeServer(file=process.env.DB_FILE||'feast.sqlite'){
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, rev INTEGER DEFAULT 0, save TEXT); CREATE TABLE IF NOT EXISTS scores(id TEXT, week INTEGER, level INTEGER, PRIMARY KEY(id,week,level))')
 const allowed=new Map(fs.readdirSync(__dirname+'/web').filter(n=>/^[\w.-]+\.(html|css|js|png|json)$/.test(n)).map(n=>['/'+n,n]))
 const types={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',png:'image/png'}
 const rates=new Map()
 const timer=setInterval(()=>rates.clear(),60000);timer.unref()
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  const send=(status,payload={})=>{
   res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(payload))
  }
  try{
   const path=req.url.split('?')[0]
   if(req.method==='GET'||req.method==='HEAD'){
    const name=allowed.get(path==='/'?'/index.html':path)
    if(!name)return send(404)
    res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+(name.endsWith('png')?'':'; charset=utf-8'),'Cache-Control':'no-cache'})
    return fs.createReadStream(__dirname+'/web/'+name).pipe(res)
   }
   if(req.method!=='POST'||!path.startsWith('/api/'))return send(404)
   if(req.headers['content-type']!=='application/json')return send(415)
   const ip=req.socket.remoteAddress, hits=(rates.get(ip)||0)+1
   rates.set(ip,hits)
   if(hits>120)return send(429)
   let body=''
   for await(const part of req){body+=part;if(body.length>32768)return send(413)}
   const data=JSON.parse(body)
   if(!record(data))return send(400)
   const week=F.week()
   function ranks(id){
    const top=db.prepare('SELECT id, count(*) AS points FROM scores WHERE week=? GROUP BY id ORDER BY points DESC,id LIMIT 20').all(week)
    const alias=id=>'Bug-'+id.slice(0,8)
    return {top:top.map(row=>({name:alias(row.id),points:row.points})),me:id?alias(id):null}
   }
   if(path==='/api/ranks')return send(200,ranks())
   if(path==='/api/new'){
    const key=randomBytes(24).toString('base64url')
    db.prepare('INSERT INTO players(id) VALUES(?)').run(hash(key))
    return send(201,{key})
   }
   const token=req.headers.authorization?.match(/^Bearer ([a-zA-Z0-9_-]{32})$/)?.[1]
   const id=token&&hash(token),row=id&&db.prepare('SELECT rev,save FROM players WHERE id=?').get(id)
   if(!row)return send(401)
   if(path==='/api/load')return send(200,{rev:row.rev,save:JSON.parse(row.save)})
   if(path==='/api/save'){
    if(!validSave(data.save))return send(400)
    if(data.rev!==row.rev)return send(409)
    db.prepare('UPDATE players SET rev=rev+1,save=? WHERE id=?').run(JSON.stringify(data.save),id)
    return send(200,{rev:row.rev+1})
   }
   if(path==='/api/score'){
    if(data.week!==week||!byLevel(data.rounds,moves))return send(400)
    const all=Object.entries(data.rounds)
    if(!all.length||!all.every(([k,m])=>F.cup(week).includes(+k)&&F.verify(levels[k-1],m)))return send(422)
    const insert=db.prepare('INSERT OR IGNORE INTO scores(id,week,level) VALUES(?,?,?)')
    for(const [n] of all)insert.run(id,week,+n)
    return send(200,ranks(id))
   }
   send(404)
  }catch(e){if(!res.headersSent)send(e instanceof SyntaxError?400:500)}
 })
 server.on('close',()=>{clearInterval(timer);db.close()})
 return server
}
if(require.main===module)makeServer().listen(+process.env.PORT||3000,process.env.HOST||'127.0.0.1')
module.exports={makeServer,validSave}
