(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const add=(tag,cls,parent=document.body)=>{const e=document.createElement(tag);e.className=cls;parent.appendChild(e);return e};
const bar=add('i','',add('div','fx-progress'));
const scroll=()=>{const m=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${m>0?scrollY/m:1})`};
addEventListener('scroll',scroll,{passive:true});scroll();

const ECG='<svg class="fx-ecg" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35H420l20-12 18 12h30l15 14 22-45 24 58 18-27h38q22-28 44 0H1200"/></svg>';
document.querySelectorAll('.intro-band,.footer').forEach(el=>el.insertAdjacentHTML('afterbegin',ECG));
const FLASK='<svg class="fx-flask" viewBox="0 0 90 110" aria-hidden="true"><path d="M33 40h24M36 40v22L14 100q-3 7 5 7h52q8 0 5-7L54 62V40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M27 80h36l11 22H16z" fill="#3fbf9b" opacity=".6"/><circle cx="40" cy="80" r="4"/><circle cx="51" cy="86" r="3" style="animation-delay:.8s"/><circle cx="45" cy="78" r="5" style="animation-delay:1.5s"/></svg>';
document.querySelectorAll('.cta-inner,.admin-hero').forEach(el=>el.insertAdjacentHTML('beforeend',FLASK));

// count-up stats
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,n=parseInt(el.textContent,10),suf=el.textContent.replace(/^\d+/,'');if(!n||calm)return;const t0=performance.now();const step=t=>{const k=Math.min((t-t0)/1500,1);el.textContent=Math.round(n*k)+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.5});
document.querySelectorAll('.stat strong').forEach(el=>io.observe(el));

// pill burst on buttons
const burst=(x,y,n)=>{if(calm)return;for(let i=0;i<n;i++){const p=add('span','fx-pop');p.style.cssText=`left:${x}px;top:${y}px;background:linear-gradient(90deg,${['#b85d43','#315f59','#f2b84b'][i%3]} 50%,#3fbf9b 50%)`;const a=Math.random()*6.28,d=40+Math.random()*80;p.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+40}px) rotate(${a*120}deg)`,opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>p.remove()}};
document.addEventListener('click',e=>{const b=e.target.closest('.btn,.nav-cta');if(b)burst(e.clientX,e.clientY,14)});

// floating capsules, tablets and molecules
if(!calm)document.querySelectorAll('.hero,.page-hero,.intro-band,.cta-band,.admin-hero,.article-cover').forEach(host=>{
 host.classList.add('fx-host');const c=add('canvas','fx-bg',host);host.prepend(c);const g=c.getContext('2d');let w,h,on=false,items=[];
 const size=()=>{w=c.width=host.clientWidth;h=c.height=host.clientHeight;items=Array.from({length:Math.min(22,Math.round(w/65))},(_,i)=>({x:Math.random()*w,y:Math.random()*h,s:8+Math.random()*10,v:.2+Math.random()*.5,a:Math.random()*6,t:i%3}))};
 const draw=()=>{if(!on)return;g.clearRect(0,0,w,h);for(const p of items){p.y-=p.v;p.a+=.008;if(p.y<-30){p.y=h+30;p.x=Math.random()*w}g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=.34;const s=p.s;g.lineWidth=2;
  if(p.t===0){g.beginPath();g.roundRect(-s*1.4,-s*.6,s*2.8,s*1.2,s);g.save();g.clip();g.fillStyle='#b85d43';g.fillRect(-s*2,-s,s*2,s*2);g.fillStyle='#3fbf9b';g.fillRect(0,-s,s*2,s*2);g.restore()}
  else if(p.t===1){g.fillStyle='#f2b84b';g.beginPath();g.arc(0,0,s*.8,0,7);g.fill();g.strokeStyle='#fff';g.beginPath();g.moveTo(-s*.6,0);g.lineTo(s*.6,0);g.stroke()}
  else{g.strokeStyle='#3fbf9b';g.beginPath();for(let k=0;k<=6;k++)g.lineTo(Math.cos(k*1.047)*s,Math.sin(k*1.047)*s);g.lineTo(s*1.8,0);g.stroke()}
  g.restore()}requestAnimationFrame(draw)};
 size();addEventListener('resize',size);
 new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)draw()}).observe(host);
});

// admin: fill meter
const panel=document.querySelector('.admin-panel');
if(panel){const m=add('div','fx-dose',panel);panel.prepend(m);m.innerHTML='<span></span><div><i></i></div>';
 const f=['title','keyword','excerpt','meta','body'].map(id=>document.getElementById(id));
 const upd=()=>{const p=f.filter(x=>x.value.trim()).length*20;m.querySelector('span').textContent=`💊 Article taiyaar: ${p}%`;m.querySelector('i').style.width=p+'%'};
 panel.addEventListener('input',upd);upd()}
})();
