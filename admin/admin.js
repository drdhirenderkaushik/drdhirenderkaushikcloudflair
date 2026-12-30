const $=id=>document.getElementById(id),SITE='https://drdhirenderkaushik.gurugramuniversity.workers.dev';
const b64=b=>{if(typeof b==='string')b=new TextEncoder().encode(b);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const parse=t=>new DOMParser().parseFromString(t,'text/html'),out=d=>'<!doctype html>\n'+d.documentElement.outerHTML;
let timer;const say=(t,bad)=>{clearTimeout(timer);$('msg').hidden=false;$('msg').textContent=t;$('msg').className='notice'+(bad?' danger':'');if(!bad)timer=setTimeout(()=>$('msg').hidden=true,7000)};
function show(on){$('login').hidden=on;$('app').hidden=!on}
async function api(u,method='GET',data){const r=await fetch('/api/'+u,{method,cache:'no-store',headers:{'content-type':'application/json'},body:data&&JSON.stringify(data)});const d=await r.json().catch(()=>({error:'Server error. Check the Cloudflare setup.'}));if(r.status===401&&u!=='login')show(false);if(!r.ok)throw new Error(d.error);return d}
const get=async p=>{const f=await api('file?path='+encodeURIComponent(p));return{text:unb64(f.content),sha:f.sha}};
const put=(path,text,sha)=>api('file','PUT',{path,content:b64(text),sha});
const del=async p=>api('file','DELETE',{path:p,sha:(await get(p)).sha});
const guard=fn=>async e=>{e?.preventDefault();const b=e?.submitter||e?.currentTarget;if(b)b.disabled=true;try{await fn(e)}catch(x){say(x.message,true)}if(b)b.disabled=false};
const DONE='Saved. The live website updates in 1–2 minutes.';
const META={description:'meta[name=description]',keywords:'meta[name=keywords]',robots:'meta[name=robots]',canonical:'link[rel=canonical]',schema:'script[type="application/ld+json"]'};
const isPost=p=>/^blog\/(?!index\.).+\.html$/.test(p),name=p=>p==='index.html'?'Home':p==='blog/index.html'?'Blog page':p.replace(/^blog\/|\.html$/g,'').replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const urlOf=p=>SITE+'/'+p.replace(/(index)?\.html$/,'');
let files=[],pages=[],page=null,post=null,code=null,dirty=false,picked=null,range=null;
async function list(){files=await api('files');show(true);
 pages=files.filter(p=>p.endsWith('.html')&&!p.startsWith('admin/')&&!isPost(p)).sort((a,b)=>(b==='index.html')-(a==='index.html'));
 const tile=p=>`<button class="tile" data-open="${esc(p)}"><b>${esc(name(p))}</b><br>Edit</button>`;
 $('pages').innerHTML=pages.map(tile).join('');$('posts').innerHTML=files.filter(isPost).map(tile).join('');
 $('sel').innerHTML=pages.map(p=>`<option value="${esc(p)}">${esc(name(p))}</option>`).join('');
 $('file').innerHTML='<option value="">Choose a file…</option>'+files.filter(p=>!p.startsWith('admin/')&&!/\.(webp|png|jpe?g|pdf)$/i.test(p)).map(p=>`<option>${esc(p)}</option>`).join('');
 $('media').innerHTML=files.filter(p=>/\.(webp|png|jpe?g|svg|pdf)$/i.test(p)).map(p=>`<button class="tile" data-copy="/${esc(p)}">${/pdf$/i.test(p)?'📄 '+esc(p):`<img src="/${esc(p)}" alt="">`}<br>Copy link</button>`).join('')}
function tab(id){['dash','page','blog','up','code'].forEach(i=>$(i).hidden=i!==id);document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===id))}
const leave=()=>!dirty||confirm('Discard unsaved changes?');

async function openPage(p){const f=await get(p),doc=parse(f.text);page={path:p,sha:f.sha};$('sel').value=p;picked=null;
 $('s_title').value=doc.title;for(const k in META){const el=doc.querySelector(META[k]);$('s_'+k).value=el?(k==='schema'?el.textContent:el.getAttribute(k==='canonical'?'href':'content')):''}
 doc.head.insertAdjacentHTML('beforeend','<style data-adm>.reveal{opacity:1!important;transform:none!important}[data-adm-pick]{outline:3px solid #f2b84b!important}.header{position:static!important}</style>');
 doc.body.setAttribute('contenteditable','true');
 $('frame').onload=()=>{const d=$('frame').contentDocument;d.addEventListener('input',()=>dirty=true);d.addEventListener('click',e=>{e.preventDefault();d.querySelector('[data-adm-pick]')?.removeAttribute('data-adm-pick');picked=e.target.closest('img,a');picked?.setAttribute('data-adm-pick','')})};
 $('frame').srcdoc=out(doc);dirty=false}
function pageDoc(){const d=parse(out($('frame').contentDocument));d.querySelectorAll('[data-adm]').forEach(e=>e.remove());d.querySelectorAll('[data-adm-pick]').forEach(e=>e.removeAttribute('data-adm-pick'));d.body.removeAttribute('contenteditable');
 const schema=$('s_schema').value.trim();if(schema)JSON.parse(schema);d.title=$('s_title').value;
 for(const k in META){const v=$('s_'+k).value.trim();let el=d.querySelector(META[k]);if(!v){el?.remove();continue}
  if(!el){el=d.createElement(k==='schema'?'script':k==='canonical'?'link':'meta');if(k==='schema')el.type='application/ld+json';else if(k==='canonical')el.rel=k;else el.name=k;d.head.append(el)}
  if(k==='schema')el.textContent=v.replace(/</g,'\\u003c');else el.setAttribute(k==='canonical'?'href':'content',v)}
 return d}
async function upload(file){if(file.size>5e6)throw new Error('Files must be 5 MB or smaller.');const path=`assets/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-')}`;await api('file','PUT',{path,content:b64(new Uint8Array(await file.arrayBuffer()))});return'/'+path}
const dataUrl=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
function choose(fn){$('chooser').value='';$('chooser').onchange=guard(async()=>{const f=$('chooser').files[0];if(f)await fn(f)});$('chooser').click()}

async function index(change){const d=await get('blog-data.js');const a=change(JSON.parse(d.text.slice(d.text.indexOf('['),d.text.lastIndexOf(']')+1)));await put('blog-data.js','window.BLOG_POSTS = '+JSON.stringify(a,null,2)+';\n',d.sha)}
async function sitemap(url,add){const s=await get('sitemap.xml');let t=s.text.replace(`<url><loc>${url}</loc></url>`,'');if(add)t=t.replace('</urlset>',`<url><loc>${url}</loc></url></urlset>`);if(t!==s.text)await put('sitemap.xml',t,s.sha)}
function clean(html){const d=parse(html);d.querySelectorAll('script,style,meta,link,iframe,object,form,title').forEach(e=>e.remove());d.body.querySelectorAll('*').forEach(e=>{for(const a of [...e.attributes])if(/^on|^class$|^id$/i.test(a.name)||/^\s*javascript:/i.test(a.value))e.removeAttribute(a.name)});return d.body.innerHTML}
function newPost(){post=null;$('bh').textContent='New post';['title','excerpt','meta','keyword'].forEach(i=>$(i).value='');$('ed').innerHTML='<p><br></p>';$('delpost').hidden=true;$('publish').textContent='Publish post';dirty=false}
async function openPost(p){const f=await get(p),d=parse(f.text);post={path:p,sha:f.sha,doc:d};
 const [cat,date]=d.querySelector('.post-meta').textContent.split(' · ');const body=d.querySelector('.article-body').cloneNode(true);
 body.querySelector(':scope > a.text-link')?.remove();const last=body.lastElementChild;if(last&&/^Note:/.test(last.textContent))last.remove();
 post.date=date;post.note=last&&/^Note:/.test(last.textContent)?last.outerHTML:'';
 $('bh').textContent='Edit post';$('title').value=d.querySelector('.article h1').textContent;$('category').value=cat;$('excerpt').value=d.querySelector('.lead').textContent;$('meta').value=d.querySelector(META.description)?.content||'';$('keyword').value=d.querySelector(META.keywords)?.content||'';
 $('ed').innerHTML=body.innerHTML;$('delpost').hidden=false;$('publish').textContent='Update post';dirty=false}
async function publish(){const [title,category,excerpt,meta,kw]=['title','category','excerpt','meta','keyword'].map(i=>$(i).value.trim());
 if(!title||!category||!excerpt||!($('ed').textContent.trim()||$('ed').querySelector('img,table')))throw new Error('Title, category, description and article are required.');
 const slug=post?post.path.slice(5,-5):slugify(title)||'post-'+Date.now(),path=`blog/${slug}.html`,url=urlOf(path);
 if(!post&&files.includes(path))throw new Error('A post with this title already exists.');
 for(const im of $('ed').querySelectorAll('img[src^="data:"]')){const blob=await(await fetch(im.src)).blob();im.src=await upload(new File([blob],'blog.'+blob.type.split('/')[1].replace('+xml',''),{type:blob.type}))}
 const d=post?post.doc:parse((await get('about.html')).text),date=post?post.date:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
 const set=(s,v,a='content')=>d.querySelector(s)?.setAttribute(a,v),desc=meta||excerpt;
 d.title=`${title} | Dr Dhirender Kaushik`;set(META.description,desc);set(META.keywords,kw||'Dr Dhirender Kaushik');set(META.canonical,url,'href');set('meta[property="og:title"]',d.title);set('meta[property="og:description"]',desc);set('meta[property="og:url"]',url);set('meta[property="og:type"]','article');
 const ld=d.querySelector(META.schema);if(ld)ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:title,description:desc,mainEntityOfPage:url,author:{'@type':'Person',name:'Dr Dhirender Kaushik',url:SITE+'/'}}).replace(/</g,'\\u003c');
 d.querySelector('main').innerHTML=`<section class="section"><div class="wrap article"><div class="post-meta">${esc(category)} · ${esc(date)}</div><h1>${esc(title)}</h1><p class="lead">${esc(excerpt)}</p><div class="article-body">${clean($('ed').innerHTML)}${post?post.note:'<p><b>Note:</b> This article is for general educational information.</p>'}<a class="text-link" href="/blog/">← Back to all articles</a></div></div></section>`;
 await put(path,out(d),post?.sha);
 const item={slug,title:esc(title),category:esc(category),date,excerpt:esc(excerpt),art:esc(category)};
 await index(a=>a.some(x=>x.slug===slug)?a.map(x=>x.slug===slug?{...item,art:x.art}:x):[item,...a]);await sitemap(url,true);
 await list();await openPost(path);say(DONE)}

$('login').onsubmit=guard(async()=>{await api('login','POST',{password:$('pw').value});$('pw').value='';$('msg').hidden=true;await list();tab('dash')});
$('logout').onclick=guard(async()=>{if(!leave())return;await api('logout','POST',{});dirty=false;location.reload()});
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=guard(async()=>{const t=b.dataset.tab;if(t==='page'&&!page)await openPage('index.html');if(t==='blog'&&!post&&!$('ed').innerHTML)newPost();tab(t)}));
document.addEventListener('click',guard0);
function guard0(e){const o=e.target.closest('[data-open]'),c=e.target.closest('[data-copy]');
 if(c)navigator.clipboard.writeText(c.dataset.copy).then(()=>say('Link copied: '+c.dataset.copy));
 if(o&&leave()){const p=o.dataset.open;(isPost(p)?openPost(p).then(()=>tab('blog')):openPage(p).then(()=>tab('page'))).catch(x=>say(x.message,true))}}
$('sel').onchange=guard(async()=>{if(leave())await openPage($('sel').value);else $('sel').value=page.path});
['s_title','s_description','s_keywords','s_robots','s_canonical','s_schema','title','category','excerpt','meta','keyword','ed','src'].forEach(i=>$(i).addEventListener('input',()=>dirty=true));
$('savepage').onclick=guard(async()=>{await put(page.path,out(pageDoc()),page.sha);page.sha=(await get(page.path)).sha;dirty=false;say(DONE)});
$('img').onclick=()=>{if(picked?.tagName!=='IMG')return say('Click an image in the page first.',true);const im=picked;choose(async f=>{const src=await upload(f);im.setAttribute('src',src);dirty=true;say('Image uploaded. Press Save. It appears in 1–2 minutes.')})};
$('link').onclick=()=>{const a=picked?.closest('a');if(!a)return say('Click a link or button in the page first.',true);const v=prompt('Link address',a.getAttribute('href'));if(v&&!/^\s*javascript:/i.test(v)){a.setAttribute('href',v);dirty=true}};
$('shared').onclick=guard(async()=>{if(!confirm('Save this page and copy its header, menu and footer to every other page and post?'))return;const src=pageDoc();await put(page.path,out(src),page.sha);
 for(const p of files.filter(p=>p.endsWith('.html')&&!p.startsWith('admin/')&&p!==page.path)){const f=await get(p),d=parse(f.text);for(const s of ['.topline','header.header','footer.footer']){const a=src.querySelector(s),b=d.querySelector(s);if(!a||!b)continue;const n=d.importNode(a,true),keep=b.querySelector('.links a.active')?.getAttribute('href');
   if(s==='header.header'){if(!b.querySelector('.links'))continue;n.querySelectorAll('.links a').forEach(l=>l.classList.toggle('active',l.getAttribute('href')===keep))}b.replaceWith(n)}
  await put(p,out(d),f.sha)}
 await openPage(page.path);say(DONE)});
$('newpage').onclick=guard(async()=>{const t=prompt('New page name');if(!t||!leave())return;const p=slugify(t)+'.html';if(p==='.html'||files.includes(p))throw new Error('Use a different English name.');
 const d=parse((await get('about.html')).text);d.title=t+' | Dr Dhirender Kaushik';d.querySelector(META.canonical)?.setAttribute('href',urlOf(p));d.querySelector(META.schema)?.remove();d.querySelectorAll('meta[property^="og:"]').forEach(e=>e.remove());d.querySelector(META.description)?.setAttribute('content',t);d.querySelector('.links a.active')?.classList.remove('active');
 d.querySelector('main').innerHTML=`<section class="section"><div class="wrap content"><h1>${esc(t)}</h1><p>Write your content here.</p></div></section>`;
 await put(p,out(d));await sitemap(urlOf(p),true);await list();await openPage(p);tab('page');say('Page created. To show it in the menu, edit a link or the code.')});
$('delpage').onclick=guard(async()=>{const p=page.path;if(['index.html','about.html','blog/index.html'].includes(p))throw new Error('This page is required and cannot be deleted.');if(!confirm('Delete '+name(p)+'?'))return;await del(p);await sitemap(urlOf(p));page=null;dirty=false;await list();tab('dash')});
$('newpost').onclick=()=>{if(leave()){newPost();tab('blog')}};
$('publish').onclick=guard(publish);
$('delpost').onclick=guard(async()=>{if(!confirm('Delete this post?'))return;const p=post.path;await del(p);await index(a=>a.filter(x=>x.slug!==p.slice(5,-5)));await sitemap(urlOf(p));newPost();await list();tab('dash');say('Post deleted.')});
const exec=(c,v)=>{$('ed').focus();document.execCommand(c,false,v);dirty=true};
const remember=()=>{const s=getSelection();if(s.rangeCount&&$('ed').contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()};
const restore=()=>{$('ed').focus();if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}};
document.addEventListener('selectionchange',remember);
document.querySelectorAll('.tools button').forEach(b=>{b.type='button';b.onmousedown=e=>e.preventDefault()});
document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>exec(b.dataset.cmd));
$('block').onchange=()=>{restore();exec('formatBlock',$('block').value)};
$('color').onchange=()=>{restore();exec('foreColor',$('color').value)};
$('alink').onclick=()=>{const v=prompt('Link address','https://');if(v&&!/^\s*javascript:/i.test(v)){restore();exec('createLink',v)}};
$('aimg').onclick=()=>choose(async f=>{if(f.size>5e6)throw new Error('Images must be 5 MB or smaller.');const src=await dataUrl(f);restore();exec('insertHTML',`<img src="${src}" alt="">`)});
$('atable').onclick=()=>{const r=Math.min(+prompt('Rows',3)||0,50),c=Math.min(+prompt('Columns',3)||0,10);if(r&&c){restore();exec('insertHTML','<table style="border-collapse:collapse;width:100%">'+('<tr>'+'<td style="border:1px solid #999;padding:8px">&nbsp;</td>'.repeat(c)+'</tr>').repeat(r)+'</table><p><br></p>')}};
$('ed').addEventListener('paste',e=>{const h=e.clipboardData.getData('text/html');if(h){e.preventDefault();exec('insertHTML',clean(h.replace(/<!--[\s\S]*?-->/g,'')).replace(/<table/g,'<table border="1" style="border-collapse:collapse"'))}});
$('upload').onclick=guard(async()=>{const f=$('pick').files[0];if(!f)throw new Error('Choose a file first.');const p=await upload(f);await list();say('Uploaded: '+p)});
$('file').onchange=guard(async()=>{const p=$('file').value;code=null;$('src').value='';if(p){const f=await get(p);code={path:p,...f};$('src').value=f.text}});
$('savecode').onclick=guard(async()=>{if(!code)return;await put(code.path,$('src').value,code.sha);code.sha=(await get(code.path)).sha;dirty=false;say(DONE)});
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
list().then(()=>tab('dash')).catch(()=>show(false));
