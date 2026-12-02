(function(){
var AUTO='https://aruma-ai-automation.vercel.app/';
var LONG=[
 {id:'eF0X86rXZy8',t:'Talking Head: Course Promotion',d:'Long-form presenter video for an AI course.'},
 {id:'9ww7pYZ1ubM',t:'Dress Showcase',d:'A model shows off a dress in cinematic 16:9.'}];
var SHORTS=[
 {id:'jO-h1Qr5gT4',t:'AI Automation Course Promo 01',c:'Course Promo'},
 {id:'DVWDikAZRYA',t:'AI Automation Course Promo 02',c:'Course Promo'},
 {id:'YAYcQaejwws',t:'AI Automation Course Promo 03',c:'Course Promo'},
 {id:'Bw5ekWgb-jg',t:'Aurelia',c:'Brand Ad'},
 {id:'TZ6WDtbKdn8',t:'Spa Jasa Glow',c:'Brand Ad'},
 {id:'qD9qFvlfSGs',t:'HSM Mart',c:'Brand Ad'}];
var CREATIVES=[]; /* e.g. ['/creatives/1.webp','/creatives/2.webp'] */
var SKILLS=[['AI video creation','Scenes, characters and visuals with AI tools.'],['Promotional ads','Short ads for brands, products and services.'],['Video editing','Cuts, pacing, sound and captions.'],['Talking-head videos','Presenter-style explainers and course promos.'],['Character design','Consistent characters across scenes.'],['Posters & thumbnails','AI creatives that stop the scroll.']];
var TOOLS=[['Google Flow','AI video & scenes'],['Leonardo AI','Images & characters'],['Whisk','Image-based creativity'],['Groq','Fast scripts'],['ChatGPT','Ideas & prompts'],['Claude','Writing & planning']];
var EDU=[['Education','Add your degree / institute here (edit EDU in video.js).'],['Experience','Add your experience here.'],['Courses & certificates','Add your courses here.']];
var th=function(id){return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
var S=[];
function slide(cls,html){S.push('<section class="slide '+cls+'">'+html+'</section>')}
function head(k,t,s){return '<div class="kick">'+k+'</div><h2>'+t+'</h2>'+(s?'<p class="sub">'+s+'</p>':'')}
slide('hero','<video autoplay muted loop playsinline poster=""><source src="/videos/hero.mp4" type="video/mp4"></video><div class="ov"></div><div class="kick" style="color:#ffd3e2">AI VIDEO CREATOR</div><h1>Aruma<br><span>Zahid</span></h1><p>I turn ideas into cinematic AI videos: ads, promos and shorts, from first idea to final cut.</p><div><a class="btn" href="#studio" data-go="1">Explore my work</a><a class="btn ghost" href="#contact" data-go="last">Hire me</a></div><div class="hint">scroll ↓</div>');
slide('',head('ABOUT','Hi, I’m <em>Aruma</em> ✨','I make AI videos: promotional ads, explainers and short-form content for brands and creators. Clean visuals, clear stories, fast delivery.'));
var PCT=[95,90,85,88,80,86];
slide('',head('SKILLS','What I’m <em>good at</em>','Skills I use in every video.')+'<div class="rings">'+SKILLS.map(function(s,i){return '<div class="glass ringbox"><div class="ring" data-p="'+PCT[i]+'"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" style="--p:'+PCT[i]+'"/></svg><span>0%</span></div><b>'+s[0]+'</b></div>'}).join('')+'</div><div class="chips tl">'+TOOLS.map(function(t){return '<span class="pill">'+t[0]+'</span>'}).join('')+'</div>');
slide('long','id="studio"'.slice(0,0)+head('FEATURED','Fresh from the <em>studio</em>','My latest long-form videos. Tap a card to play.')+'<div class="row">'+LONG.map(function(v){return '<button class="card" data-v="'+v.id+'"><div class="im" style="background-image:url('+th(v.id)+')"></div><div class="t"><b>'+v.t+'</b><small>'+v.d+'</small></div></button>'}).join('')+'</div>');
slide('',head('SHORTS','Quick <em>shorts</em>','Vertical videos for Reels, TikTok and YouTube Shorts.')+'<div class="shorts">'+SHORTS.map(function(v){return '<button class="card short" data-v="'+v.id+'" data-s="1"><div class="im" style="background:url('+th(v.id)+') center/cover"></div><div class="t"><span class="tag">'+v.c+'</span><b>'+v.t+'</b></div></button>'}).join('')+'</div>');
if(CREATIVES.length)slide('',head('CREATIVES','AI <em>creatives</em>','Images and visuals made for campaigns.')+'<div class="row">'+CREATIVES.map(function(u){return '<img src="'+u+'" alt="" style="height:260px;border-radius:22px;box-shadow:0 12px 30px rgba(185,164,255,.3)">'}).join('')+'</div>');
var SV=[['AI video advertisements','Short, sharp ads with AI visuals, voice and music.','🎬'],['Cinematic videos','Story-led films with light, motion and sound.','🎞️'],['Promotional videos','Product and launch videos that look premium.','🚀'],['Creatives & thumbnails','AI posters and thumbnails that stop the scroll.','🖼️']];
var NAMES=['AI Video Ads','Cinematic Films','Promo Videos','Talking-Head Videos','Short-form Reels','Character Design','Thumbnails & Posters'];
var mq=NAMES.map(function(n){return '<span class="cap">'+n+'</span>'}).join('');
S.push('<section class="slide mq"><div class="track">'+mq+mq+mq+mq+'</div></section>');
slide('svc','<div class="mid"><div class="deco">✦</div><h2>What I <em>make</em></h2><p class="sub">Everything a brand or creator needs to put a video out.</p></div><div class="svgrid">'+SV.map(function(v){return '<div class="sv glass"><i>'+v[2]+'</i><b>'+v[0]+'</b><span>'+v[1]+'</span></div>'}).join('')+'</div>');
slide('',head('EDUCATION','Education & <em>experience</em>')+EDU.map(function(e,i){return '<details'+(i?'':' open')+'><summary>'+e[0]+'</summary><p>'+e[1]+'</p></details>'}).join(''));
slide('',head('CONTACT','Let’s make something <em>worth watching</em>','Tell me about your idea. I reply fast.')+'<p><a class="btn" href="mailto:arumazahid@gmail.com">arumazahid@gmail.com</a> <a class="btn ghost" style="color:var(--pink);border-color:var(--pink)" href="https://www.youtube.com/@arunoxx" target="_blank" rel="noopener">YouTube</a> <a class="btn ghost" style="color:var(--pink);border-color:var(--pink)" href="https://www.linkedin.com/in/aruma-zahid-235a31437/" target="_blank" rel="noopener">LinkedIn</a></p><div class="banners"><a class="ban b1" href="/"><i>🎬</i><div>AI Video Creator<small>You are here ♡</small></div></a><a class="ban b2" href="'+AUTO+'" target="_blank" rel="noopener"><i>🤖</i><div>AI Automation<small>See my other portfolio →</small></div></a></div>');
var deck=document.getElementById('deck'),dots=document.getElementById('dots');
deck.innerHTML=S.join('');
var sl=deck.children;
for(var i=0;i<sl.length;i++){(function(i){var b=document.createElement('button');b.setAttribute('aria-label','Slide '+(i+1));b.onclick=function(){sl[i].scrollIntoView({behavior:'smooth'})};dots.appendChild(b)})(i)}

function mark(){var y=deck.scrollTop+innerHeight/2;for(var i=0;i<sl.length;i++)dots.children[i].className=(y>=sl[i].offsetTop&&y<sl[i].offsetTop+sl[i].offsetHeight)?'on':''}
deck.addEventListener('scroll',mark);mark();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var r=e.target;r.classList.add('in');var sp=r.querySelector('span'),p=+r.dataset.p,t0=performance.now();(function f(t){var k=Math.min((t-t0)/2000,1);sp.textContent=Math.round(p*k)+'%';if(k<1)requestAnimationFrame(f)})(t0);io.unobserve(r)})},{root:deck,threshold:.6});
[].forEach.call(document.querySelectorAll('.ring'),function(r){io.observe(r)});
document.addEventListener('mousemove',function(e){var c=e.target.closest('.sv');if(!c)return;var b=c.getBoundingClientRect();c.style.transform='perspective(600px) rotateY('+((e.clientX-b.left)/b.width-.5)*18+'deg) rotateX('+(.5-(e.clientY-b.top)/b.height)*18+'deg) scale(1.06)'});
document.addEventListener('mouseout',function(e){var c=e.target.closest('.sv');if(c)c.style.transform=''});
document.addEventListener('click',function(e){
 var g=e.target.closest('[data-go]');if(g){e.preventDefault();(g.dataset.go==='last'?sl[sl.length-1]:document.querySelector('.long')).scrollIntoView({behavior:'smooth'});return}
 var c=e.target.closest('[data-v]');if(!c)return;
 var f=document.getElementById('frame');f.className=c.dataset.s?'v':'';
 f.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+c.dataset.v+'?autoplay=1&rel=0" allow="autoplay;fullscreen;encrypted-media" allowfullscreen></iframe>';
 document.getElementById('modal').hidden=false});
function shut(){document.getElementById('modal').hidden=true;document.getElementById('frame').innerHTML=''}
document.getElementById('close').onclick=shut;
document.getElementById('modal').onclick=function(e){if(e.target.id==='modal')shut()};
document.addEventListener('keydown',function(e){
 if(e.key==='Escape')shut();
 var n=[].findIndex.call(dots.children,function(d){return d.className==='on'});
 if(e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();sl[Math.min(n+1,sl.length-1)].scrollIntoView({behavior:'smooth'})}
 if(e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();sl[Math.max(n-1,0)].scrollIntoView({behavior:'smooth'})}});
})();
