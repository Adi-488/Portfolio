const $ = (s) => document.querySelector(s);

// A procedural canvas version of the recurring Circuit–Neuron motif.
const canvas = $('#motif'), ctx = canvas.getContext('2d');
let pointer = { x: .5, y: .5 }, phase = 0, calm = false;
const points = Array.from({ length: 170 }, (_, i) => ({
  a: Math.random() * Math.PI * 2, r: 45 + Math.random() * 270, z: Math.random() * 2 - 1,
  s: .25 + Math.random() * .75, signal: i % 2 === 0
}));
function drawMotif(){
  const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2; ctx.clearRect(0,0,w,h);
  const breathe = calm ? 1 : 1 + Math.sin(phase)*.035;
  ctx.save();ctx.translate(cx,cy);ctx.scale(breathe,breathe);
  // Printed-ink lattice hemisphere
  ctx.lineWidth=1.3; for(let lat=-4;lat<=4;lat++){ctx.beginPath(); for(let x=-250;x<=10;x+=8){let yy=lat*55+Math.sin((x+phase*18)/46)*5; let bend=Math.sqrt(Math.max(0,250*250-x*x))*.08;ctx.lineTo(x,yy+bend)}ctx.strokeStyle=`rgba(255,92,53,${.22+Math.abs(lat)*.018})`;ctx.stroke()}
  for(let x=-230;x<=0;x+=38){ctx.beginPath();ctx.moveTo(x,-220);ctx.lineTo(x+Math.sin(phase)*6,220);ctx.strokeStyle='rgba(23,34,31,.28)';ctx.stroke()}
  // Painted seam
  const g=ctx.createLinearGradient(-8,0,10,0);g.addColorStop(0,'rgba(255,92,53,.1)');g.addColorStop(.5,'#315bd6');g.addColorStop(1,'rgba(255,213,74,.1)');ctx.fillStyle=g;ctx.fillRect(-7,-245,14,490);
  // signal particle hemisphere
  points.forEach((p,i)=>{let a=p.a+phase*(.3+p.s*.6), r=p.r*(.9+p.z*.08);let x=60+Math.cos(a)*r*.7, y=Math.sin(a)*r*.86 + Math.sin(phase*2+p.a)*8; if(x<0)return;let size=p.s*2.8;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fillStyle=`hsla(${i%2?220:154},72%,${i%2?50:37}%,${.32+p.s*.55})`;ctx.fill(); if(i%4===0){ctx.strokeStyle='rgba(49,91,214,.17)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-Math.cos(a)*p.r*.18,y-Math.sin(a)*p.r*.18);ctx.stroke()}});
  ctx.restore(); if(!calm){phase+=.014;requestAnimationFrame(drawMotif)}
}
drawMotif();
window.addEventListener('pointermove', e=>{if(calm)return;pointer.x=e.clientX/innerWidth;pointer.y=e.clientY/innerHeight;canvas.style.transform=`translate(${(pointer.x-.5)*10}px,${(pointer.y-.5)*10}px)`});

let progress=0; const loader=$('.loader'), number=$('#load-number');
const loading=setInterval(()=>{progress+=Math.ceil(Math.random()*12); if(progress>=100){progress=100;clearInterval(loading);setTimeout(()=>loader.style.opacity='0',180);setTimeout(()=>loader.remove(),520)} number.textContent=String(progress).padStart(2,'0')+'%'},55);

const sections=[...document.querySelectorAll('[data-section]')], rail=[...document.querySelectorAll('.rail a')];
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const index=sections.indexOf(entry.target);rail.forEach((a,i)=>a.classList.toggle('active',i===index))}}),{threshold:.45});sections.forEach(s=>observer.observe(s));

$('#motion-toggle').addEventListener('click',()=>{calm=!calm;document.body.classList.toggle('calm',calm);$('#motion-toggle').textContent=`MOTION: ${calm?'CALM':'FULL'}`;$('#motion-toggle').setAttribute('aria-pressed',calm);if(!calm)drawMotif()});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)$('#motion-toggle').click();

$('#authenticate').addEventListener('click',()=>{const t=$('#tumbler'),status=$('#auth-status');t.style.transform='rotate(180deg) scale(.92)';t.style.borderColor='var(--cyan)';status.innerHTML='<span style="background:var(--cyan);box-shadow:0 0 12px var(--cyan)"></span> KEY VERIFIED — STREAM RELEASED';document.querySelector('.stream-right').style.opacity='1';setTimeout(()=>{t.style.transform='rotate(0)';status.innerHTML='<span></span> READY FOR AUTHENTICATION';document.querySelector('.stream-right').style.opacity='.2'},2800)});

// Contact form — Formspree submission via fetch
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const note = $('#form-note');
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  note.textContent = 'TRANSMITTING...';
  note.style.color = 'var(--muted)';
  fetch(form.action, {
    method: 'POST',
    body: new FormData(form),
    headers: { 'Accept': 'application/json' }
  }).then(response => {
    if (response.ok) {
      note.textContent = 'TRANSMISSION RECEIVED — THANK YOU.';
      note.style.color = 'var(--green)';
      form.reset();
    } else {
      note.textContent = 'TRANSMISSION FAILED — PLEASE TRY AGAIN.';
      note.style.color = 'var(--orange)';
    }
    btn.disabled = false;
  }).catch(() => {
    note.textContent = 'NETWORK ERROR — CHECK YOUR CONNECTION.';
    note.style.color = 'var(--orange)';
    btn.disabled = false;
  });
});

// Mobile hamburger menu
const hamburger = $('#hamburger'), mobileMenu = $('#mobile-menu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('is-open');
    mobileMenu.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', open);
    mobileMenu.setAttribute('aria-hidden', !open);
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    hamburger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }));
}

// Featured case-study deck: filter-aware, swipeable, and keyboard-operable.
const projectRail = $('.project-list');
const projectCards = [...document.querySelectorAll('.project-card')];
const currentProject = $('#carousel-current'), totalProjects = $('#carousel-total'), projectTitle = $('#carousel-title');
const previousProject = $('#carousel-previous'), nextProject = $('#carousel-next');
let activeProject = 0;
const visibleProjects = () => projectCards.filter(card => !card.classList.contains('is-hidden'));
function renderProjectDeck(index, shouldScroll = false) {
  const cards = visibleProjects();
  if (!cards.length) return;
  activeProject = (index + cards.length) % cards.length;
  const card = cards[activeProject];
  projectCards.forEach(item => item.classList.toggle('is-current', item === card));
  currentProject.textContent = String(activeProject + 1).padStart(2, '0');
  currentProject.dataset.step = String(Math.min(activeProject + 1, 3));
  totalProjects.textContent = String(cards.length).padStart(2, '0');
  projectTitle.textContent = card.querySelector('h3').textContent.toUpperCase();
  if (shouldScroll) card.scrollIntoView({behavior: calm ? 'auto' : 'smooth', inline: 'start', block: 'nearest'});
}
function browseProject(direction) { renderProjectDeck(activeProject + direction, true); }
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  document.querySelectorAll('.filter').forEach(item => item.classList.toggle('is-selected', item === button));
  projectCards.forEach(card => card.classList.toggle('is-hidden', category !== 'all' && card.dataset.category !== category));
  projectRail.scrollTo({left:0, behavior:calm ? 'auto' : 'smooth'});
  renderProjectDeck(0, false);
}));
previousProject.addEventListener('click', () => browseProject(-1));
nextProject.addEventListener('click', () => browseProject(1));
projectRail.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  browseProject(event.key === 'ArrowRight' ? 1 : -1);
});
let deckTicking = false;
projectRail.addEventListener('scroll', () => {
  if (deckTicking) return;
  deckTicking = true;
  requestAnimationFrame(() => {
    const cards = visibleProjects(), railBox = projectRail.getBoundingClientRect();
    let closest = 0, distance = Infinity;
    cards.forEach((card, index) => {
      const box = card.getBoundingClientRect();
      const delta = Math.abs((box.left + box.width / 2) - (railBox.left + railBox.width / 2));
      if (delta < distance) { closest = index; distance = delta; }
    });
    renderProjectDeck(closest, false);
    deckTicking = false;
  });
});
renderProjectDeck(0);
