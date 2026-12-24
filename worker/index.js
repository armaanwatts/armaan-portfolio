// ASSETS, DEFAULT_CONTENT, and PAGE are embedded by scripts/embed.mjs.
const json=(val,status=200)=>new Response(JSON.stringify(val),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const common={'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin'};
const noCache={'cache-control':'no-store',...common};
const userId=req=>req.headers.get('oai-authenticated-user-id');
const modes=['academic','professional','founder'];
const categories=['about','timeline','projects','education','skills','leadership','achievements','gallery','quests','studio','journal','contact'];
function eqOrigin(req){return req.headers.get('origin')===new URL(req.url).origin}
// Apply the content corrections to existing saved portfolios without replacing unrelated edits.
function upgradeContent(content){
  if(Number(content.contentRevision||0)<16){
    const profile=content.profile;
    if(profile){
      if(profile.portrait==='/assets/pose-4.png')profile.portrait='/assets/pose-3.webp';
      if(Array.isArray(profile.poses))profile.poses=profile.poses.filter(src=>src!=='/assets/pose-4.png');
      if(profile.bandPortrait==='/assets/pose-4.png')profile.bandPortrait='/assets/pose-3.webp';
    }
    if(Array.isArray(content.projects)){
      for(const project of content.projects){
        const original=DEFAULT_CONTENT.projects.find(item=>item.title===project.title);
        if(!project.image&&original?.image)project.image=original.image;
      }
    }
  }
  if(content.profile && content.profile.skillsArtwork===undefined)content.profile.skillsArtwork=DEFAULT_CONTENT.profile.skillsArtwork;
  // Add new editable sections to earlier saved content, preserving custom order and visibility.
  if(content.profile){
    if(Number(content.contentRevision||0)<3&&content.profile.availability==='Open to summer schools, internships & collaborations')content.profile.availability=DEFAULT_CONTENT.profile.availability;
    if(content.profile.opportunityTypes===undefined)content.profile.opportunityTypes=DEFAULT_CONTENT.profile.opportunityTypes;
  }
  if(Array.isArray(content.sections)){
    for(const [id,before] of [['timeline','projects'],['gallery','quests']]){
      if(!content.sections.some(s=>s.id===id)){
        const section=structuredClone(DEFAULT_CONTENT.sections.find(s=>s.id===id));
        const index=content.sections.findIndex(s=>s.id===before);
        content.sections.splice(index<0?content.sections.length:index,0,section);
      }
      if(!Array.isArray(content[id]))content[id]=structuredClone(DEFAULT_CONTENT[id]);
    }
    const awards=content.sections.find(s=>s.id==='achievements');
    if(Number(content.contentRevision||0)<3&&awards?.label==='The Trophy Cabinet')awards.label='Awards & Recognition';
  }
  if(Array.isArray(content.achievements))for(const a of content.achievements){
    if(a.category===undefined)a.category=DEFAULT_CONTENT.achievements.find(x=>x.subtitle===a.subtitle)?.category||'Awards & recognition';
    if(Number(content.contentRevision||0)<3&&a.title==='Award'&&a.subtitle==='Most Confident Presenter')a.title='Presenter';
  }
  if(Number(content.contentRevision)>=2){
    if(Number(content.contentRevision)<4&&content.profile){
      if(content.profile.portrait==='/assets/pose-1.webp')content.profile.portrait=DEFAULT_CONTENT.profile.portrait;
      if(Array.isArray(content.profile.poses))content.profile.poses=DEFAULT_CONTENT.profile.poses.slice();
      if(content.profile.bandPortrait==='/assets/pose-2.webp')content.profile.bandPortrait=DEFAULT_CONTENT.profile.bandPortrait;
    }
    if(Number(content.contentRevision)<15){content.timeline=structuredClone(DEFAULT_CONTENT.timeline);if(Array.isArray(content.quests))for(const q of content.quests)if(q.title==='The Masala Media'){q.subtitle='Wrapped up March 2026 · Five clients';q.description='A media and marketing project that worked with five clients. I wrapped it up in March 2026 to focus on my Grade 12 exams.';}}
    content.contentRevision=16;return content;
  }
  if(Array.isArray(content.quests)){
    content.quests=content.quests.filter(q=>q.title.trim().toLowerCase()!=='dtr labs');
    for(const q of content.quests){
      if(q.title.trim().toLowerCase()==='sindra technologies'){
        q.subtitle='Former COO & CDO · Ended 30 Nov 2026';
        if(q.description==='Experience in technology, operations and design leadership.')q.description='Held leadership responsibilities in technology, operations and design.';
      }
    }
  }
  const p=content.profile;
  if(p){
    if(Array.isArray(p.poses))p.poses=p.poses.filter(src=>src!=='/assets/pose-4.webp');
    for(const k of ['portrait','aboutPortrait','bandPortrait'])if(p[k]==='/assets/pose-4.webp')p[k]='/assets/pose-1.webp';
    if(p.cv==='/assets/cv.pdf')p.cv='/assets/cv.pdf?v=20261224';
  }
  content.contentRevision=16;
  return content;
}
async function readContent(env){let row=await env.DB.prepare('SELECT content FROM portfolio WHERE id = 1').first();return row?upgradeContent(JSON.parse(row.content)):structuredClone(DEFAULT_CONTENT)}
async function getOwner(env){return (await env.DB.prepare('SELECT user_id FROM portfolio_owner WHERE id = 1').first())?.user_id||null}
function validateContent(d){if(!d||typeof d!=='object'||!modes.includes(d.mode)||!d.profile||typeof d.profile!=='object'||!Array.isArray(d.sections)||d.sections.length!==categories.length)return false;const fields=['name','role','headline','intro','location','education','study','availability','email','github','linkedin','instagram','cv','portrait','poses','aboutPortrait','bandPortrait','fact1','fact1Label','fact2','fact2Label','fact3','fact3Label'];for(const k of fields){if(k==='poses'){if(!Array.isArray(d.profile[k])||d.profile[k].length>20||d.profile[k].some(x=>typeof x!=='string'||x.length>2000))return false}else if(typeof d.profile[k]!=='string'||d.profile[k].length>10000)return false}if(!d.profile.name.trim())return false;for(const k of ['skillsArtwork','opportunityTypes'])if(d.profile[k]!==undefined&&(typeof d.profile[k]!=='string'||d.profile[k].length>10000))return false;const set=new Set();for(const s of d.sections){if(!categories.includes(s.id)||set.has(s.id)||typeof s.label!=='string'||s.label.length>120||typeof s.visible!=='boolean'||!Array.isArray(s.modes)||s.modes.some(x=>!modes.includes(x)))return false;set.add(s.id)}for(const id of categories.filter(k=>k!=='contact')){if(!Array.isArray(d[id])||d[id].length>200)return false;for(const v of d[id]){if(!v||typeof v!=='object'||typeof v.title!=='string'||typeof v.visible!=='boolean')return false;for(const [k,p] of Object.entries(v))if(typeof p!=='string'&&typeof p!=='boolean'||typeof p==='string'&&p.length>60000)return false}}return true}
function publicContent(d){const out={profile:d.profile,mode:d.mode,sections:d.sections.filter(s=>s.visible&&s.modes.includes(d.mode))};for(const s of out.sections){if(s.id!=='contact')out[s.id]=(d[s.id]||[]).filter(v=>v.visible!==false)}return out}
function contentResponse(html){return new Response(html,{headers:{'content-type':'text/html; charset=utf-8',...noCache}})}
function embeddedJSON(d){return JSON.stringify(d).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026')}
function asset(path){const a=ASSETS[path];if(!a)return null;return new Response(Uint8Array.from(atob(a.data),c=>c.charCodeAt(0)),{headers:{'content-type':a.type,'cache-control':'public, max-age=3600',...common}})}
const extensions={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','video/mp4':'mp4','video/webm':'webm'};
export default {
  async fetch(req,env){
    const u=new URL(req.url),path=u.pathname;
    try{
      if(req.method==='GET'&&ASSETS[path])return asset(path);
      if(req.method==='GET'&&path.startsWith('/media/')){
        const key=path.slice(7);if(!/^[0-9a-f-]{36}\.(jpg|png|webp|pdf|mp4|webm)$/.test(key))return new Response('Not found',{status:404});
        let options={};if(req.headers.has('range'))options.range=req.headers;
        const obj=await env.BUCKET.get(key,options);if(!obj)return new Response('Not found',{status:404});
        const headers=new Headers({...common,'cache-control':'public, max-age=3600','accept-ranges':'bytes'});
        obj.writeHttpMetadata(headers);headers.set('etag',obj.httpEtag);let status=200;
        if(obj.range&&'offset'in obj.range&&'length'in obj.range){headers.set('content-range','bytes '+obj.range.offset+'-'+(obj.range.offset+obj.range.length-1)+'/'+obj.size);headers.set('content-length',obj.range.length);status=206}
        else headers.set('content-length',obj.size);return new Response(obj.body,{headers,status});
      }
      if(req.method==='GET'&&(path==='/'||path==='/index.html')){const d=env.DB?await readContent(env):structuredClone(DEFAULT_CONTENT);return contentResponse(PAGE.replace('__INITIAL_DATA__',embeddedJSON(publicContent(d))))}
      if(req.method==='GET'&&path==='/admin')return contentResponse(ADMIN_PAGE);
      if(req.method==='GET'&&path==='/api/content')return json(publicContent(await readContent(env)));
      if(path.startsWith('/api/admin/')){
        if(!env.DB)return json({error:'Database is unavailable'},503);
        const uid=userId(req),owner=await getOwner(env),canEdit=Boolean(uid&&owner===uid),canClaim=Boolean(uid&&!owner);
        if(req.method==='GET'&&path==='/api/admin/status')return json({canEdit,canClaim});
        if(req.method==='POST'&&!eqOrigin(req))return json({error:'Cross-origin writes are not permitted'},403);
        if(path==='/api/admin/claim'&&req.method==='POST'){
          if(!canClaim)return json({error:'Editor is already configured or sign-in is required'},403);
          await env.DB.prepare('INSERT OR IGNORE INTO portfolio_owner (id,user_id) VALUES (1,?)').bind(uid).run();
          if(await getOwner(env)!==uid)return json({error:'The editor was activated by another account'},409);return json({ok:true});
        }
        if(!canEdit)return json({error:'Portfolio owner access required'},403);
        if(req.method==='GET'&&path==='/api/admin/content')return json(await readContent(env));
        if(req.method==='POST'&&path==='/api/admin/save'){
          if(!req.headers.get('content-type')?.includes('application/json'))return json({error:'JSON body required'},415);
          const raw=await req.text();if(raw.length>500000)return json({error:'Content exceeds 500 KB. Upload media separately.'},413);let content;try{content=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
          if(!validateContent(content))return json({error:'Invalid portfolio content. Check all required fields.'},400);
          content=upgradeContent(content);
          await env.DB.prepare('INSERT INTO portfolio (id,content,updated_at) VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET content=excluded.content,updated_at=excluded.updated_at').bind(JSON.stringify(content),new Date().toISOString()).run();return json({ok:true});
        }
        if(req.method==='POST'&&path==='/api/admin/upload'){
          if(!env.BUCKET)return json({error:'Media storage is unavailable'},503);
          if(Number(req.headers.get('content-length'))>21*1024*1024)return json({error:'Maximum upload size is 20 MB'},413);
          let form=await req.formData(),file=form.get('file');if(!file||typeof file==='string'||!extensions[file.type]||file.size>20*1024*1024||file.size===0)return json({error:'Use a PNG, JPEG, WebP, PDF, MP4 or WebM file up to 20 MB'},400);
          const key=crypto.randomUUID()+'.'+extensions[file.type];await env.BUCKET.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});return json({url:'/media/'+key});
        }
      }
      return new Response('Not found',{status:404,headers:common});
    }catch(e){console.error('Portfolio request error:',e?.message);return path.startsWith('/api/')?json({error:'The request could not be completed. Please try again.'},500):new Response('The portfolio could not load. Please try again.',{status:500,headers:noCache})}
  }
};
