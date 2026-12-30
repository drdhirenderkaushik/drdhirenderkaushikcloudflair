const enc=new TextEncoder();
const json=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store',...h}});
async function sign(msg,key){const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(msg)))].map(b=>b.toString(16).padStart(2,'0')).join('')}
const cookie=(v,age)=>({'set-cookie':`dk=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`});
async function authed(req,env){const m=(req.headers.get('cookie')||'').match(/(?:^|; )dk=(\d+)\.([a-f0-9]+)/);return !!m&&+m[1]>Date.now()&&m[2]===await sign(m[1],env.ADMIN_PASSWORD+env.GITHUB_TOKEN)}
const editable=p=>typeof p==='string'&&!p.includes('..')&&!/^(\.|\/|worker\.js|wrangler)/.test(p)&&/\.(html|css|js|json|xml|txt|webp|png|jpe?g|svg|pdf)$|^_(headers|redirects)$/i.test(p);
export default{async fetch(req,env){
 const url=new URL(req.url),route=url.pathname;
 if(!route.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(!env.ADMIN_PASSWORD||!env.GITHUB_TOKEN)return json({error:'Cloudflare mein ADMIN_PASSWORD aur GITHUB_TOKEN secrets add karein.'},500);
 if(req.method!=='GET'&&req.headers.get('origin')!==url.origin)return json({error:'Blocked'},403);
 const body=req.method==='GET'?{}:await req.json().catch(()=>({}));
 if(route==='/api/login'&&req.method==='POST'){
  if(body.password!==env.ADMIN_PASSWORD){await new Promise(r=>setTimeout(r,2000));return json({error:'Galat password'},401)}
  const exp=String(Date.now()+4*3600e3);return json({ok:1},200,cookie(exp+'.'+await sign(exp,env.ADMIN_PASSWORD+env.GITHUB_TOKEN),14400))}
 if(route==='/api/logout')return json({ok:1},200,cookie('',0));
 if(!await authed(req,env))return json({error:'Login karein'},401);
 const gh=async(p,init={})=>{const r=await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/${p}`,{...init,headers:{authorization:`Bearer ${env.GITHUB_TOKEN}`,accept:'application/vnd.github+json','user-agent':'dk-admin'}});const d=await r.json();if(!r.ok)throw new Error(`GitHub ${r.status}: ${d.message}`);return d};
 try{
  if(route==='/api/files'){const t=await gh(`git/trees/${env.GITHUB_BRANCH}?recursive=1`);return json(t.tree.filter(f=>f.type==='blob'&&editable(f.path)).map(f=>f.path))}
  if(route==='/api/file'){
   const path=req.method==='GET'?url.searchParams.get('path'):body.path;
   if(!editable(path))return json({error:'Ye file edit nahi ho sakti'},400);
   const api='contents/'+path.split('/').map(encodeURIComponent).join('/');
   if(req.method==='GET'){const f=await gh(`${api}?ref=${env.GITHUB_BRANCH}`);return json({content:f.content,sha:f.sha})}
   if(req.method==='PUT'||req.method==='DELETE'){await gh(api,{method:req.method,body:JSON.stringify({message:`Admin: ${path}`,branch:env.GITHUB_BRANCH,content:body.content,sha:body.sha})});return json({ok:1})}
  }
  return json({error:'Not found'},404);
 }catch(e){return json({error:e.message},502)}
}};
