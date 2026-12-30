
const $=id=>document.getElementById(id);
const slugify=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const safe=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('preview').onclick=()=>{$('previewbox').innerHTML='<h2>'+safe($('title').value)+'</h2>'+$('body').value};
$('generate').onclick=()=>{
 const title=$('title').value.trim(),keyword=$('keyword').value.trim(),category=$('category').value,excerpt=$('excerpt').value.trim(),meta=$('meta').value.trim(),body=$('body').value.trim();
 if(!title||!excerpt||!body){$('result').innerHTML='<div class="notice danger">Please enter title, short description and article content.</div>';return}
 const slug=slugify(title),date=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
 const data={slug,title,category,date,excerpt,art:category};
 const postHtml=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(title)} | Prof. (Dr.) Dhirender Kaushik</title><meta name="description" content="${safe(meta||excerpt)}"><meta name="keywords" content="${safe(keyword)}"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fx.css"></head><body><div class="topline"><div class="wrap"><span>Independent professional profile</span><span>Pharmaceutical Sciences · Research · Education</span></div></div><header class="header"><div class="wrap nav"><a class="brand" href="/"><span class="brand-mark">DK</span><span><strong>Prof. (Dr.) Dhirender Kaushik</strong><small>Academic & Research Profile</small></span></a><a class="nav-cta" href="/blog/">All articles</a></div></header><main><section class="section"><div class="wrap article"><div class="post-meta">${safe(category)} · ${date}</div><h1>${safe(title)}</h1><p class="lead">${safe(excerpt)}</p><div class="article-body">${body}<p><b>Note:</b> This article is for general educational information.</p><a class="text-link" href="/blog/">← Back to all articles</a></div></div></section></main><footer class="footer"><div class="wrap"><p>© ${new Date().getFullYear()} Prof. (Dr.) Dhirender Kaushik · Independent informational website</p></div></footer><script src="/fx.js"></script></body></html>`;
 const dl=(name,content,type)=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 dl(slug+'.html',postHtml,'text/html');
 const instruction=`New blog post generated: ${slug}.html\n\nNext steps:\n1. Upload this HTML file inside the /blog/ folder.\n2. Open blog-data.js in the website root.\n3. Add this object to the BLOG_POSTS array:\n${JSON.stringify(data,null,2)}\n4. Save and redeploy the website on Cloudflare Pages.\n`;
 dl(slug+'-publish-notes.txt',instruction,'text/plain');
 $('result').innerHTML='<div class="notice">Blog HTML and publishing notes downloaded. Add the HTML file to /blog/, add the supplied object to blog-data.js, then redeploy. This static site does not publish automatically.</div>';
};
