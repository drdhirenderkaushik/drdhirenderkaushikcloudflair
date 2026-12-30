
const menu=document.querySelector('.menu-btn'),links=document.querySelector('.links');
if(menu&&links)menu.addEventListener('click',()=>{links.classList.toggle('mobile-open');menu.setAttribute('aria-expanded',links.classList.contains('mobile-open'))});
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>links?.classList.remove('mobile-open')));
document.querySelectorAll('#year').forEach(el=>el.textContent=new Date().getFullYear());
const items=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.1});items.forEach(el=>io.observe(el))}else items.forEach(el=>el.classList.add('visible'));
