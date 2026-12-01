const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t;
document.getElementById('tg').onclick=()=>{const d=document.documentElement;const n=d.dataset.theme==='light'?'dark':'light';d.dataset.theme=n;localStorage.setItem('theme',n)};
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('on')),{threshold:.1});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
