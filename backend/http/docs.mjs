import swagger from 'swagger-ui-dist'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const root=swagger.getAbsoluteFSPath()
const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8">
<title>Снаб · API</title><link rel="stylesheet" href="/docs/swagger-ui.css"></head>
<body><div id="swagger-ui"></div><script src="/docs/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({url:'/openapi.json',dom_id:'#swagger-ui',validatorUrl:null})</script></body></html>`
export function docs(assets){
  for(const path of ['/docs','/docs/'])assets.set(path,{type:'text/html',data:html})
  assets.set('/openapi.json',{type:'application/json',data:readFileSync(new URL('openapi.json',import.meta.url))})
  for(const [file,type] of [['swagger-ui.css','text/css'],['swagger-ui-bundle.js','text/javascript']]){
    assets.set('/docs/'+file,{type,data:readFileSync(join(root,file))})
  }
}
