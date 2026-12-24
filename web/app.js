'use strict';
const $=(s)=>document.querySelector(s);
const esc=(x)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(x)=>{if(typeof x!=='string')return '';try{const u=new URL(x,location.origin);return (u.protocol==='https:' || (u.origin===location.origin&&u.protocol==='http:'))?esc(x):''}catch{return ''}};
const text=(s,v)=>{const el=$(s);if(el)el.textContent=v||''};
const data=JSON.parse($('#initial-data').textContent);
const profile=data.profile;
function anchor(href,label,klass='',extra=''){return url(href)?'<a class="'+klass+'" href="'+url(href)+'" '+extra+'>'+esc(label)+'</a>':''}
document.title=profile.name+' — Portfolio';text('#portrait-name',profile.name.toUpperCase());text('#footer-name',profile.name);for(let i=1;i<=3;i++){text('#fact'+i,profile['fact'+i]);text('#fact'+i+'Label',profile['fact'+i+'Label'])}if(url(profile.bandPortrait))$('#band-portrait').src=profile.bandPortrait;text('#role',profile.role);text('#location',profile.location);text('#availability',profile.availability);$('#opportunity-types').innerHTML=(profile.opportunityTypes||'').split('•').map(x=>x.trim()).filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('');text('#intro',profile.intro);
$('#name').innerHTML=esc(profile.name.toUpperCase())+'<span>.</span>';
$('#headline').innerHTML=esc(profile.headline).replace(/\.\s+/g,'.<br>');
$('#cv-link').href=url(profile.cv)||'/assets/cv.pdf';
const portraitEl=$('#portrait');portraitEl.onerror=()=>{portraitEl.onerror=null;portraitEl.src='/assets/pose-1.webp'};portraitEl.src=url(profile.portrait)||'/assets/pose-3.webp';
let poses=(profile.poses||[]).filter(url);if(url(profile.portrait)&&!poses.includes(profile.portrait))poses.unshift(profile.portrait);
let pose=0;function changePose(){if(poses.length<2)return;pose=(pose+1)%poses.length;const image=$('#portrait');image.src=poses[pose];image.style.animation='none';requestAnimationFrame(()=>image.style.animation='portraitin .35s ease');}
$('#pose-toggle').addEventListener('click',changePose);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){setInterval(()=>{if(!document.hidden&&window.scrollY<innerHeight)changePose()},3600)}
poses.forEach(src=>{const im=new Image();im.src=src});
$('#menu').onclick=()=>{const active=$('.nav nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',active)};
$('.nav nav').addEventListener('click',()=>{$('.nav nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')});
const list=id=>(data[id]||[]).filter(x=>x.visible!==false);
const image=(src,alt)=>url(src)?'<img loading="lazy" src="'+url(src)+'" alt="'+esc(alt)+'">':'';
const head=(label,sub='')=>'<div class="section-head"><h2>'+esc(label.replace(/\.$/,''))+'<span>.</span></h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
const body=(s,html,sub='')=>'<section class="section" id="'+esc(s.id)+'"><div class="page">'+head(s.label,sub)+html+'</div></section>';
const detail=$('#detail');
function openDetail(item,kind){if(!item)return;detail.classList.toggle('gallery-modal',kind==='gallery');const tags=(item.stack||'').split(',').map(x=>x.trim()).filter(Boolean);$('#detail-content').innerHTML='<div class="eyebrow">'+esc(item.category||item.subtitle||kind)+'</div><h2 id="detail-title">'+esc(item.title)+'</h2>'+(item.image?image(item.image,item.title):'')+'<p><strong>'+esc(item.description)+'</strong></p>'+(item.detail?'<p>'+esc(item.detail)+'</p>':'')+(tags.length?'<div class="tags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'')+(item.status?'<p class="eyebrow">'+esc(item.status)+'</p>':'')+'<div class="detail-links">'+(anchor(item.demoUrl,'Live demo','btn primary','target="_blank" rel="noopener noreferrer"')+anchor(item.repoUrl,item.repoPrivate?'GitHub repo · private':'GitHub repository','btn outline','target="_blank" rel="noopener noreferrer"')||anchor(item.url,'View project','btn primary','target="_blank" rel="noopener noreferrer"'))+'</div>';detail.showModal();$('#close').focus()}
$('#close').onclick=()=>detail.close();detail.addEventListener('click',e=>{if(e.target===detail)detail.close()});
function projectCards(filter='all'){return list('projects').map((it,i)=>({it,i})).filter(({it})=>filter==='all'||filter==='featured'&&it.featured||it.category===filter).map(({it,i})=>'<button type="button" class="project" data-kind="projects" data-index="'+i+'"><div class="project-art">'+(image(it.image,it.title)||'<span class="art-mark">'+esc(it.title[0]||'')+'</span><span class="project-art-text'+(it.title.length>23?' long':'')+'">'+esc(it.title)+'</span>')+'</div><div class="project-body"><span class="eyebrow">'+esc(it.category)+'</span><h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p><div class="status"><span>'+esc(it.status||'Project')+'</span><strong>View project</strong></div></div></button>').join('')}
function section(s){
let items=list(s.id),a='';
switch(s.id){
case 'about':
a='<div class="about-layout"><div><h3 class="about-title">'+esc(items[0]?.title||'Curious by nature. Ambitious by choice.')+'</h3>'+(profile.aboutPortrait?'<div class="about-personal">'+image(profile.aboutPortrait,profile.name)+'<span class="handwritten">A little more human.</span></div>':'')+'</div><div class="about-description">'+items.map((it,i)=>(i?'<h3>'+esc(it.title)+'</h3>':'')+'<p>'+esc(it.description)+'</p>').join('')+'</div></div>';
return body(s,a);
case 'timeline':
return body(s,'<div class="journey-controls"><span>Latest to earliest</span><div><button type="button" data-journey-step="-1" aria-label="Show more recent milestones">Latest milestones</button><button type="button" data-journey-step="1" aria-label="Show earlier milestones">Earlier milestones</button></div></div><ol class="journey-track" aria-label="Timeline from latest to earliest">'+items.map(it=>'<li class="journey-stop"><div class="journey-date">'+esc(it.subtitle)+'</div><div class="journey-copy"><h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p></div></li>').join('')+'</ol>','From my first lines of code to the projects I’m building today.');
case 'projects':
a='<div class="filterbar" aria-label="Filter projects">'+['all','featured',...new Set(items.map(p=>p.category).filter(Boolean))].map((f,i)=>'<button class="filter'+(!i?' active':'')+'" data-filter="'+esc(f)+'" aria-pressed="'+(!i)+'">'+esc(f==='all'?'All projects':f==='featured'?'Featured':f)+'</button>').join('')+'</div><div class="projects-grid" id="project-cards">'+projectCards()+'</div>';
return body(s,a,'Selected work in software, AI and campus technology.');
case 'education':
return body(s,'<div class="education-grid">'+items.map(it=>'<article class="paper-note"><span class="eyebrow">'+esc(it.subtitle)+'</span><h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p></article>').join('')+'</div>','What I’m studying and what I’m exploring.');
case 'skills':
let groups=[...new Set(items.map(x=>x.category||'Other'))];
const artwork=profile.skillsArtwork?image(profile.skillsArtwork,'Editorial portrait of '+profile.name+' surrounded by software and robotics tools'):'';
return body(s,(artwork?'<figure class="skills-artwork">'+artwork+'</figure>':'')+'<div class="skills-grid">'+groups.map(g=>'<div class="skill-group"><h3>'+esc(g)+'</h3><div class="skill-list">'+items.filter(it=>(it.category||'Other')===g).map(it=>'<div class="skill-chip"><span class="skill-icon" aria-hidden="true">'+esc(it.description||it.title.slice(0,2))+'</span>'+esc(it.title)+'</div>').join('')+'</div></div>').join('')+'</div>','Tools, technologies and skills I’m developing.');
case 'leadership':
return body(s,'<div class="timeline">'+items.map(it=>'<article class="timeline-row"><h3>'+esc(it.title)+'</h3><p class="role-label">'+esc(it.subtitle)+'</p><p>'+esc(it.description)+'</p></article>').join('')+'</div>','University leadership and student initiatives.');
case 'achievements':{
const credentials=items.filter(it=>(it.category||'').toLowerCase()==='credentials'), awards=items.filter(it=>!credentials.includes(it));
const awardCards=awards.length?'<div class="award-grid recognition-grid">'+awards.map(it=>'<article class="award"><strong class="'+(it.title.length>7?'long':'')+'">'+esc(it.title)+'</strong><h3>'+esc(it.subtitle)+'</h3><p>'+esc(it.description)+'</p>'+image(it.image,it.subtitle)+'</article>').join('')+'</div>':'';
const credentialCards=credentials.length?'<h3 class="credentials-title">Credentials & scores</h3><div class="credential-grid">'+credentials.map(it=>'<article class="credential"><strong>'+esc(it.title)+'</strong><div><h4>'+esc(it.subtitle)+'</h4><p>'+esc(it.description)+'</p>'+image(it.image,it.subtitle)+'</div></article>').join('')+'</div>':'';
return body(s,awardCards+credentialCards,'Competition results, public speaking, professional learning and academic distinctions.');}
case 'gallery':{
const frames=items.map((it,i)=>({it,i})).filter(({it})=>url(it.image));
return body(s,frames.length?'<div class="gallery-grid">'+frames.map(({it,i})=>'<button type="button" class="gallery-frame" data-kind="gallery" data-index="'+i+'"><div class="gallery-picture">'+image(it.image,it.title)+'</div><div class="gallery-caption"><div><span class="eyebrow">'+esc(it.category)+'</span><h3>'+esc(it.title)+'</h3></div><span class="gallery-expand" aria-hidden="true">＋</span></div></button>').join('')+'</div>':'','A few frames from my life and creative projects.');}
case 'quests':
return body(s,'<div class="quest-grid">'+items.map(it=>'<article class="quest"><span class="qtag">'+esc(it.subtitle)+'</span><h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p>'+anchor(it.url,'Visit website','','target="_blank" rel="noopener noreferrer"')+'</article>').join('')+'</div>','A collection of ventures and experiments beyond the classroom.');
case 'studio':
a=items.length?'<div class="studio-grid">'+items.map(it=>'<article class="video-item">'+(url(it.video)&&(/\.(mp4|webm)(\?|$)/.test(it.video)||it.video.startsWith('/media/'))?'<video controls preload="metadata" '+(url(it.image)?'poster="'+url(it.image)+'"':'')+' src="'+url(it.video)+'"></video>':image(it.image,it.title)||'<div class="project-art"><span class="project-art-text">'+esc(it.category||'Video')+'</span></div>')+'<h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p>'+anchor(it.url||it.video,'Watch video','','target="_blank" rel="noopener noreferrer"')+'</article>').join('')+'</div>':'<div class="empty-studio"><strong>Content in the making.</strong><span>My video projects, ideas and creative experiments will live here.</span></div>';
return body(s,'<div class="studio-shell">'+a+'</div>','Videos, storytelling and creative work.');
case 'journal':
return body(s,items.length?'<div class="journal-list">'+items.map((it,i)=>'<article class="journal-entry"><span class="eyebrow">'+esc(it.category)+'</span><div><h3>'+esc(it.title)+'</h3><p>'+esc(it.description)+'</p></div><button type="button" data-kind="journal" data-index="'+i+'">Read note</button></article>').join('')+'</div>':'<p>New notes will appear here.</p>','Thoughts on technology, learning and building.');
case 'contact':
return '<section id="contact" class="contact"><div class="page contact-grid"><div><h2>'+esc(s.label.replace(/\.$/,''))+'<span>.</span></h2><p>I’m interested in opportunities to learn, build and collaborate. Let’s connect.</p></div><div>'+((profile.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))?'<a class="contact-link" href="mailto:'+esc(profile.email)+'">'+esc(profile.email)+'<span>EMAIL</span></a>':'')+[['GitHub',profile.github],['LinkedIn',profile.linkedin],['Instagram',profile.instagram],['Download CV',profile.cv]].filter(([,link])=>url(link)).map(([label,link])=>'<a class="contact-link" href="'+url(link)+'" '+(label==='Download CV'?'download':'target="_blank" rel="noopener noreferrer"')+'>'+esc(label)+'<span>'+ (label==='Download CV'?'PDF':'CONNECT')+'</span></a>').join('')+'</div></div></section>';
default:return '';
}}
$('#sections').innerHTML=data.sections.map(section).join('');
const visible=new Set(data.sections.map(s=>s.id));
document.querySelectorAll('.nav a[href^="#"]').forEach(a=>{if(a.hash!=='#top'&&!visible.has(a.hash.slice(1)))a.hidden=true});
if(!visible.has('projects'))document.querySelector('.hero-actions a[href="#projects"]').hidden=true;
$('#sections').addEventListener('click',e=>{const timelineStep=e.target.closest('[data-journey-step]');if(timelineStep){const track=$('.journey-track');const card=track?.querySelector('.journey-stop');if(track)track.scrollBy({left:Number(timelineStep.dataset.journeyStep)*(card?.getBoundingClientRect().width||track.clientWidth*.75),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}const b=e.target.closest('[data-filter]');if(b){document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});$('#project-cards').innerHTML=projectCards(b.dataset.filter);return}const item=e.target.closest('[data-kind]');if(item)openDetail(list(item.dataset.kind)[Number(item.dataset.index)],item.dataset.kind)});
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}}),{threshold:.04});document.querySelectorAll('.section .page').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');observer.observe(el)}})}
fetch('/api/admin/status').then(r=>r.ok?r.json():{}).then(result=>{$('#admin-link').hidden=!(result.canEdit||result.canClaim)}).catch(()=>{});
