const $=id=>document.getElementById(id),SITE='https://drdhirenderkaushik.gurugramuniversity.workers.dev';
const b64=s=>{const b=typeof s==='string'?new TextEncoder().encode(s):s;let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const say=(t,bad)=>{$('msg').hidden=false;$('msg').textContent=t;$('msg').className='notice'+(bad?' danger':'')};
async function api(u,method='GET',data){const r=await fetch('/api/'+u,{method,headers:{'content-type':'application/json'},body:data&&JSON.stringify(data)});const d=await r.json().catch(()=>({error:'Server error. Setup check karein.'}));if(r.status===401&&u!=='login')show(false);if(!r.ok)throw new Error(d.error);return d}
const get=async p=>{const f=await api('file?path='+encodeURIComponent(p));return{text:unb64(f.content),sha:f.sha}};
const put=(path,text,sha)=>api('file','PUT',{path,content:b64(text),sha});
const run=fn=>async e=>{e.preventDefault();const b=e.submitter||e.currentTarget;b.disabled=true;try{await fn()}catch(x){say(x.message,true)}b.disabled=false};
function show(on){$('login').hidden=on;$('app').hidden=!on}
let cur,doc,fields=[];
const META={description:'meta[name=description]',keywords:'meta[name=keywords]',robots:'meta[name=robots]',canonical:'link[rel=canonical]',schema:'script[type="application/ld+json"]'};
async function list(){const all=await api('files');$('file').innerHTML=all.filter(p=>!/\.(webp|png|jpe?g|pdf)$/i.test(p)).sort((a,b)=>(b==='index.html')-(a==='index.html')).map(p=>`<option>${esc(p)}</option>`).join('');show(true);await open_()}
async function open_(){const path=$('file').value;cur=null;const f=await get(path);cur={path,...f};$('code').value=f.text;const html=path.endsWith('.html')&&!path.startsWith('admin/');$('seo').hidden=!html;$('adv').open=!html;if(!html)return;
 doc=new DOMParser().parseFromString(f.text,'text/html');$('s_title').value=doc.title;
 for(const k in META){const el=doc.querySelector(META[k]);$('s_'+k).value=el?(k==='schema'?el.textContent:el.getAttribute(k==='canonical'?'href':'content')):''}
 $('texts').innerHTML='';fields=[...doc.querySelectorAll('main h1,main h2,main h3,main p,main li,main small,main .stat strong,main .stat span')].filter(el=>!el.querySelector('p,li,h3')).map(el=>{const t=document.createElement('textarea');t.style.cssText='min-height:60px;margin-bottom:8px';t.value=t.defaultValue=el.innerHTML;$('texts').append(t);return[el,t]})}
function build(){if($('seo').hidden||$('code').value!==cur.text)return $('code').value;
 const schema=$('s_schema').value.trim();if(schema)JSON.parse(schema);
 doc.title=$('s_title').value;
 for(const k in META){const v=$('s_'+k).value.trim();let el=doc.querySelector(META[k]);if(!v){el?.remove();continue}
  if(!el){el=doc.createElement(k==='schema'?'script':k==='canonical'?'link':'meta');if(k==='schema')el.type='application/ld+json';else if(k==='canonical')el.rel=k;else el.name=k;doc.head.append(el)}
  if(k==='schema')el.textContent=v.replace(/</g,'\\u003c');else el.setAttribute(k==='canonical'?'href':'content',v)}
 fields.forEach(([el,t])=>{if(t.value!==t.defaultValue)el.innerHTML=t.value});
 return '<!doctype html>\n'+doc.documentElement.outerHTML}
async function index(change){const d=await get('blog-data.js');const posts=change(JSON.parse(d.text.slice(d.text.indexOf('['),d.text.lastIndexOf(']')+1)));await put('blog-data.js','window.BLOG_POSTS = '+JSON.stringify(posts,null,2)+';\n',d.sha)}
async function sitemap(url,add){const s=await get('sitemap.xml');let t=s.text.replace(`<url><loc>${url}</loc></url>`,'');if(add)t=t.replace('</urlset>',`<url><loc>${url}</loc></url></urlset>`);await put('sitemap.xml',t,s.sha)}
const DONE='Save ho gaya. Website 1-2 minute mein update hogi.';
$('login').onsubmit=run(async()=>{await api('login','POST',{password:$('pw').value});$('pw').value='';$('msg').hidden=true;await list()});
$('logout').onclick=run(async()=>{await api('logout','POST',{});location.reload()});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>['edit','blog','up'].forEach(i=>$(i).hidden=i!==b.dataset.tab));
$('file').onchange=()=>open_().catch(x=>say(x.message,true));
$('save').onclick=run(async()=>{if(!cur)return;await put(cur.path,build(),cur.sha);await open_();say(DONE)});
$('del').onclick=run(async()=>{if(!cur||prompt('Delete karne ke liye DELETE likhein')!=='DELETE')return;const p=cur.path;await api('file','DELETE',{path:p,sha:cur.sha});const m=p.match(/^blog\/(?!index)(.+)\.html$/);if(m){await index(a=>a.filter(x=>x.slug!==m[1]));await sitemap(`${SITE}/blog/${m[1]}`)}await list();say('Delete ho gaya.')});
$('publish').onclick=run(async()=>{const [title,keyword,category,excerpt,meta,body]=['title','keyword','category','excerpt','meta','body'].map(i=>$(i).value.trim());
 const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!slug||!excerpt||!body)throw new Error('Title (English), short description aur article zaroori hain.');
 const url=`${SITE}/blog/${slug}`,date=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
 const d=new DOMParser().parseFromString((await get('blog/understanding-toxicology.html')).text,'text/html');
 const set=(s,v,a='content')=>d.querySelector(s)?.setAttribute(a,v);
 d.title=`${title} | Dr Dhirender Kaushik`;set(META.description,meta||excerpt);set(META.keywords,keyword||'Dr Dhirender Kaushik');set(META.canonical,url,'href');set('meta[property="og:title"]',d.title);set('meta[property="og:description"]',meta||excerpt);set('meta[property="og:url"]',url);
 d.querySelector(META.schema).textContent=JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:title,description:meta||excerpt,datePublished:new Date().toISOString().slice(0,10),mainEntityOfPage:url,author:{'@type':'Person',name:'Dr Dhirender Kaushik',url:SITE+'/'}}).replace(/</g,'\\u003c');
 d.querySelector('main').innerHTML=`<section class="section"><div class="wrap article"><div class="post-meta">${esc(category)} · ${date}</div><h1>${esc(title)}</h1><p class="lead">${esc(excerpt)}</p><div class="article-body">${body}<p><b>Note:</b> This article is for general educational information.</p><a class="text-link" href="/blog/">← Back to all articles</a></div></div></section>`;
 await put(`blog/${slug}.html`,'<!doctype html>\n'+d.documentElement.outerHTML);
 await index(a=>[{slug,title:esc(title),category,date,excerpt:esc(excerpt),art:category},...a]);await sitemap(url,true);await list();say('Blog publish ho gaya. 1-2 minute rukiye.')});
$('upload').onclick=run(async()=>{const f=$('pick').files[0];if(!f||f.size>5e6)throw new Error('5 MB tak ki file chunein.');const path=`assets/${Date.now()}-${f.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-')}`;await api('file','PUT',{path,content:b64(new Uint8Array(await f.arrayBuffer()))});say('Upload ho gayi. Link: /'+path)});
list().catch(()=>show(false));
