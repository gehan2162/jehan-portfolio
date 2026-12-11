function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function getProjectVideos(project){const files=Array.isArray(project.videoUrls)?project.videoUrls:[];return [...files,...(project.videoUrl?[project.videoUrl]:[])].filter(Boolean);}
function videoMarkup(src,title){const safe=escapeHtml(String(src).trim());const ext=safe.split('?')[0].split('.').pop().toLowerCase();const mime=ext==='webm'?'video/webm':'video/mp4';return '<video controls playsinline preload="metadata" aria-label="فيديو '+escapeHtml(title)+'"><source src="'+safe+'" type="'+mime+'">المتصفح لا يدعم تشغيل الفيديو.</video>';}
function renderVideoGallery(){const gallery=document.getElementById('videoGallery');if(!gallery)return;const entries=projects.flatMap(project=>getProjectVideos(project).map((src,index)=>({project,src,index})));if(!entries.length){gallery.innerHTML='<div class="video-empty"><span>VIDEO ARCHIVE</span><p>ستظهر فيديوهات الأعمال هنا بمجرد رفعها من لوحة إدارة الموقع.</p></div>';return;}gallery.innerHTML=entries.map(({project,src})=>'<article class="video-card reveal"><div class="video-card-player">'+videoMarkup(src,project.name)+'</div><div class="video-card-meta"><span>'+escapeHtml(project.name)+'</span><small>'+escapeHtml(project.category)+'</small></div></article>').join('');observeReveals();}
let projects = [];
async function loadProjects(){
  try {
    const response = await fetch('projects.json', {cache:'no-store'});
    if(!response.ok) throw new Error('Could not load projects.json');
    projects = await response.json();
  } catch(error) {
    console.error('Portfolio projects could not be loaded:', error);
    const gridEl = document.getElementById('projectGrid');
    if(gridEl) gridEl.innerHTML = '<p class="project-load-error">تعذر تحميل المشروعات حاليًا. يرجى تحديث الصفحة لاحقًا.</p>';
  }
}

const grid=document.getElementById('projectGrid');
const modal=document.getElementById('projectModal');
const modalContent=document.getElementById('modalContent');
const lightbox=document.getElementById('lightbox');
const lightboxImage=document.getElementById('lightboxImage');
function cardTemplate(p){return `<article class="project-card reveal" data-id="${p.id}" data-filter="${p.filter}" tabindex="0" role="button" aria-label="تفاصيل مشروع ${p.name}"><div class="project-cover"><img src="${p.images[0]}" alt="نماذج أعمال ${p.name}" loading="lazy"><span class="project-no">${p.number}</span><span class="project-open">↗</span></div><div class="project-info"><div class="project-meta">${p.tag}</div><h3>${p.name}</h3><p>${p.category}</p><div class="project-tags">${p.focus.slice(0,2).map(t=>`<span>${t}</span>`).join('')}</div></div></article>`}
function render(filter='all'){const visible=projects.filter(p=>filter==='all'||p.filter===filter);grid.innerHTML=visible.map(cardTemplate).join('');const count=String(projects.length).padStart(2,'0');const headerCount=document.querySelector('.work-heading .project-count');if(headerCount)headerCount.innerHTML=`${count} <small>PROJECTS</small>`;const allCount=document.querySelector('[data-filter="all"] span');if(allCount)allCount.textContent=count;grid.querySelectorAll('.project-card').forEach(card=>{card.addEventListener('click',()=>openProject(card.dataset.id));card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProject(card.dataset.id)}})});observeReveals()}
function openProject(id){const p=projects.find(x=>x.id===id);if(!p)return;modalContent.innerHTML=`<div class="modal-head"><div><div class="project-meta">PROJECT ${p.number} / ${p.tag}</div><h2 id="modalTitle">${p.name}</h2><p>${p.category}</p></div><div class="project-count">${p.number}<small>${String(projects.length).padStart(2,'0')}</small></div></div><p class="modal-copy">${p.description}</p><div class="modal-role">الدور في المشروع: ${p.role}</div><div class="project-tags">${p.focus.map(t=>`<span>${t}</span>`).join('')}</div>${getProjectVideos(p).map(src=>`<div class="project-video-player">${videoMarkup(src,p.name)}</div>`).join("")}<div class="modal-gallery">${p.images.map((src,i)=>`<img src="${src}" alt="نموذج ${i+1} من مشروع ${p.name}" loading="lazy" data-lightbox="${src}">`).join('')}</div>`;modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';modalContent.querySelectorAll('[data-lightbox]').forEach(img=>img.addEventListener('click',()=>openLightbox(img.dataset.lightbox)))}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}
function openLightbox(src){lightboxImage.src=src;lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false')}
function closeLightbox(){lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');lightboxImage.src=''}
document.getElementById('modalClose').addEventListener('click',closeModal);modal.querySelector('[data-close]').addEventListener('click',closeModal);document.getElementById('lightboxClose').addEventListener('click',closeLightbox);lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeLightbox();closeModal()}});
document.getElementById('filters').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');render(btn.dataset.filter)}));
const menuToggle=document.getElementById('menuToggle'),nav=document.getElementById('mainNav');menuToggle.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(isOpen))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}));
function observeReveals(){const els=document.querySelectorAll('.reveal:not(.visible)');if(!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('visible'));return}const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');io.unobserve(entry.target)}}),{threshold:.08});els.forEach(e=>io.observe(e))}
loadProjects().then(()=>{render();renderVideoGallery();observeReveals();});
