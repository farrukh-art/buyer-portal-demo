import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {openStore} from './storage.mjs'
import {api} from './api.mjs'

const store=await openStore(process.env.DATABASE_URL,process.env.DB_FILE||'buyer.sqlite')
const handle=api(store)
const assets=new Map()
for(const [path,file,type] of [
  ['/','index.html','text/html'],['/style.css','style.css','text/css'],
  ['/app.mjs','app.mjs','text/javascript'],['/model.mjs','model.mjs','text/javascript'],
  ['/vue.js','node_modules/vue/dist/vue.esm-browser.prod.js','text/javascript']
]){
  let data=readFileSync(new URL(file,import.meta.url))
  if(path==='/')data=Buffer.from(data.toString().replace('data-mode="static"','data-mode="api"'))
  assets.set(path,{data,type})
}
const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control','no-store')
  try {
    const origin=req.headers['x-forwarded-proto']==='https'?'https://portal.local':'http://portal.local'
    const path=new URL(req.url,origin).pathname
    if(req.method==='GET' && assets.has(path)){
      const {data,type}=assets.get(path)
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(data)
      return
    }
    if(!['GET','POST'].includes(req.method))return res.writeHead(405).end()
    let body=''
    if(req.method==='POST'){
      for await(const chunk of req){
        body+=chunk
        if(body.length>2048)return res.writeHead(413).end()
      }
    }
    const response=await handle(new Request(origin+path,{method:req.method,headers:req.headers,body:body||undefined}))
    res.writeHead(response.status,Object.fromEntries(response.headers)).end(Buffer.from(await response.arrayBuffer()))
  } catch {
    res.writeHead(500).end()
  }
})
server.listen(Number(process.env.PORT||8080),'0.0.0.0')
process.on('SIGTERM',()=>server.close(()=>store.close()))
