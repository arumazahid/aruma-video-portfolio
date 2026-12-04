(function(){
var D,dirty=false,tab='sections',$=function(i){return document.getElementById(i)};
function api(p,o){o=o||{};return fetch(p,{credentials:'same-origin',...o,headers:{'x-requested-with':'admin',...(o.headers||{})}})}
function toast(m){var t=$('toast');t.textContent=m;t.style.display='block';setTimeout(function(){t.style.display='none'},2600)}
function mark(){dirty=true;$('st').textContent='Unsaved changes';$('save').disabled=false;var f=$('pvf');if(f.contentWindow)f.contentWindow.postMessage({type:'preview',data:D},location.origin)}
function blank(v){if(Array.isArray(v))return[];if(v&&typeof v==='object'){var o={};for(var k in v)o[k]=blank(v[k]);return o}return typeof v==='string'?'':typeof v==='number'?0:typeof v==='boolean'?true:v}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e}
function btn(t,fn){var b=el('button','',t);b.type='button';b.onclick=fn;return b}
function field(o,k,label){
 var v=o[k],w=el('div','f'),l=el('label','',label||k);w.appendChild(l);
 if(typeof v==='boolean'){w.className='f ck';var c=el('input');c.type='checkbox';c.checked=v;c.onchange=function(){o[k]=c.checked;mark()};w.insertBefore(c,l)}
 else if(typeof v==='number'){var n=el('input');n.type='number';n.value=v;n.oninput=function(){o[k]=+n.value;mark()};w.appendChild(n)}
 else if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)){var ci=el('input');ci.type='color';ci.value=v;ci.oninput=function(){o[k]=ci.value;mark()};w.appendChild(ci)}
 else if(typeof v==='string'){
  var long=v.length>70||/^(text|desc|sub|paras?)$/.test(k),i=el(long?'textarea':'input');i.value=v;i.oninput=function(){o[k]=i.value;mark()};
  if(/thumb|image|logo|video/.test(k)){var r=el('div','row');r.appendChild(i);var u=btn('Upload',function(){var f=el('input');f.type='file';f.accept='image/*';f.onchange=function(){var file=f.files[0];if(!file)return;u.textContent='…';resize(file,function(blob){api('/api/upload',{method:'POST',headers:{'content-type':blob.type},body:blob}).then(function(r){return r.json()}).then(function(j){u.textContent='Upload';if(j.url){o[k]=j.url;i.value=j.url;mark()}else toast(j.error||'Upload failed')})})};f.click()});r.appendChild(u);w.appendChild(r)}
  else w.appendChild(i)}
 else if(Array.isArray(v))return arr(v,label||k);
 else if(v&&typeof v==='object'){var b=el('div','it');b.appendChild(el('b','',label||k));for(var q in v)b.appendChild(field(v,q));return b}
 return w}
function resize(file,cb){if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size<1.5e6)return cb(file);var im=new Image();im.onload=function(){var s=Math.min(1,1800/Math.max(im.width,im.height)),c=el('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(cb,'image/webp',.85)};im.src=URL.createObjectURL(file)}
function arr(a,label){
 var box=el('div','f'),list=el('div');box.appendChild(el('label','',label));box.appendChild(list);
 function draw(){list.innerHTML='';a.forEach(function(x,i){
  if(typeof x!=='object'){var r=el('div','row'),inp=el('input');inp.value=x;inp.oninput=function(){a[i]=inp.value;mark()};r.appendChild(inp);r.appendChild(btn('✕',function(){a.splice(i,1);mark();draw()}));list.appendChild(r);list.lastChild.style.marginBottom='6px';return}
  var it=el('div','it'),bar=el('div','bar'),nm=x.title||x.name||x.role||x.id||x.t||('#'+(i+1));bar.appendChild(el('b','',nm));
  bar.appendChild(btn('↑',function(){if(i){a.splice(i-1,0,a.splice(i,1)[0]);mark();draw()}}));bar.appendChild(btn('↓',function(){if(i<a.length-1){a.splice(i+1,0,a.splice(i,1)[0]);mark();draw()}}));bar.appendChild(btn('✕',function(){if(confirm('Delete this item?')){a.splice(i,1);mark();draw()}}));it.appendChild(bar);
  for(var k in x)it.appendChild(field(x,k));list.appendChild(it)})}
 draw();box.appendChild(btn('+ Add',function(){var t=a.length?a[a.length-1]:'';a.push(typeof t==='object'?blank(t):'');mark();draw()}));return box}

function clamp(n){return Math.max(0,Math.min(100,Math.round(n*10)/10))}
function heroPicker(){
 var h=D.hero,def={posX:60,posY:50,mPosX:57,mPosY:50};for(var k in def)if(typeof h[k]!=='number')h[k]=def[k];
 var w=el('div','it hp'),row=el('div','hprow');
 w.appendChild(el('b','','Header video position'));
 w.appendChild(el('p','hpn','Drag the video inside the frame (left/right and up/down) to choose what shows. Desktop frame is for laptop/PC, Phone frame is for mobile. Then press Save & publish.'));
 var live=function(){var f=$('pvf');if(f.contentWindow)f.contentWindow.postMessage({type:'heropos',v:{posX:h.posX,posY:h.posY,mPosX:h.mPosX,mPosY:h.mPosY}},location.origin)};
 [['Desktop','posX','posY','hpd'],['Phone','mPosX','mPosY','hpm']].forEach(function(c){
  var X=c[1],Y=c[2],box=el('div','hpb'),fr=el('div','hpf '+c[3]),v=document.createElement('video'),st=null;
  box.appendChild(el('div','hpl',c[0]));
  v.muted=true;v.defaultMuted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('muted','');v.poster=h.poster||'/videos/hero-poster.jpg';v.src=h.video||'/videos/hero.mp4';
  var ro=el('div','hpo','');
  function ap(){v.style.objectPosition=h[X]+'% '+h[Y]+'%';ro.textContent='Left-right '+h[X]+'%  ·  Up-down '+h[Y]+'%';sx.value=h[X];sy.value=h[Y]}
  fr.appendChild(v);fr.appendChild(el('span','hph','↔ drag'));
  var sx=el('input'),sy=el('input');sx.type=sy.type='range';sx.min=sy.min=0;sx.max=sy.max=100;sx.step=sy.step=1;
  sx.oninput=function(){h[X]=+sx.value;ap();live();mark()};sy.oninput=function(){h[Y]=+sy.value;ap();live();mark()};
  fr.onpointerdown=function(e){st={x:e.clientX,y:e.clientY,px:h[X],py:h[Y]};try{fr.setPointerCapture(e.pointerId)}catch(_){}fr.classList.add('dg');e.preventDefault()};
  fr.onpointermove=function(e){if(!st)return;var r=fr.getBoundingClientRect(),vw=v.videoWidth||1280,vh=v.videoHeight||720,s=Math.max(r.width/vw,r.height/vh),ox=vw*s-r.width,oy=vh*s-r.height;if(ox>1)h[X]=clamp(st.px-(e.clientX-st.x)/ox*100);if(oy>1)h[Y]=clamp(st.py-(e.clientY-st.y)/oy*100);ap();live()};
  var end=function(){if(st){st=null;fr.classList.remove('dg');mark()}};fr.onpointerup=end;fr.onpointercancel=end;
  box.appendChild(fr);box.appendChild(ro);
  var l1=el('label','','Left ← → Right'),l2=el('label','','Up ↑ ↓ Down');box.appendChild(l1);box.appendChild(sx);box.appendChild(l2);box.appendChild(sy);
  box.appendChild(btn('Reset',function(){h[X]=def[X];h[Y]=def[Y];ap();live();mark()}));
  ap();row.appendChild(box)});
 w.appendChild(row);return w}
function panel(){var p=$('panel');p.innerHTML='';p.appendChild(el('h2','',tab));var v=D[tab];if(tab==='hero')p.appendChild(heroPicker());if(Array.isArray(v))p.appendChild(arr(v,tab));else for(var k in v)p.appendChild(field(v,k))}
function inbox(){var p=$('panel');p.innerHTML='';p.appendChild(el('h2','','messages'));api('/api/messages').then(function(r){return r.json()}).then(function(j){var a=j.items||[];if(!a.length)p.appendChild(el('p','','No messages yet.'));a.forEach(function(raw){var m;try{m=JSON.parse(raw)}catch(e){return}var it=el('div','it'),b=el('div','bar');b.appendChild(el('b','',m.n+' <'+m.e+'>'));b.appendChild(btn('Delete',function(){api('/api/messages',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({del:raw})}).then(inbox)}));it.appendChild(b);it.appendChild(el('div','',new Date(m.t).toLocaleString()));it.appendChild(el('p','',m.m));p.appendChild(it)})})}
function tabs(){var t=$('tabs');t.innerHTML='';Object.keys(D).filter(function(k){return D[k]&&typeof D[k]==='object'}).forEach(function(k){var b=btn(k,function(){tab=k;tabs();panel()});if(k===tab)b.className='on';t.appendChild(b)});var mb=btn('messages',function(){tab='';tabs();inbox()});if(!tab)mb.className='on';t.appendChild(mb)}
function start(){Promise.all([fetch('/video/content.default.json').then(function(r){return r.json()}),api('/api/content?x='+Date.now()).then(function(r){return r.ok?r.json():null}).catch(function(){return null})]).then(function(r){D=r[1]&&r[1].v===3?r[1]:r[0];if(!D||typeof D!=='object')throw 0;var rev0=D.rev;if(window.arumaMigrate)D=window.arumaMigrate(D,r[0]);var migrated=D.rev!==rev0;$('login').hidden=true;$('app').hidden=false;tab=D[tab]!==undefined?tab:Object.keys(D)[0];tabs();panel();if(migrated)mark()}).catch(function(){$('login').hidden=false;$('le').textContent='Could not load the content. Refresh and try again.'})}
$('lf').onsubmit=function(e){e.preventDefault();$('le').textContent='Signing in…';api('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:$('pw').value})}).then(function(r){return r.json().catch(function(){throw new Error('NOAPI')})}).then(function(j){if(j.ok){$('le').textContent='';start()}else $('le').textContent=j.error||'Wrong password'}).catch(function(){$('le').textContent='Server not reachable. In Vercel check that the api folder deployed and ADMIN_PASSWORD is set, then Redeploy.'})};
$('save').onclick=function(){$('save').disabled=true;api('/api/content',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(D)}).then(function(r){return r.json()}).then(function(j){if(j.ok){dirty=false;$('st').textContent='Published ✓';toast('Published')}else{$('save').disabled=false;toast(j.error||'Save failed')}})};
$('out').onclick=function(){api('/api/logout',{method:'POST'}).then(function(){location.reload()})};
[].forEach.call(document.querySelectorAll('.dv'),function(b){b.onclick=function(){[].forEach.call(document.querySelectorAll('.dv'),function(x){x.classList.toggle('on',x===b)});$('pvf').style.width=b.dataset.w}});
$('pvf').onload=function(){if(D&&dirty)mark()};
$('pvb').onclick=function(){$('pva').classList.add('show');mark2()};$('pvx').onclick=function(){$('pva').classList.remove('show')};
function mark2(){var f=$('pvf');if(f.contentWindow&&D)f.contentWindow.postMessage({type:'preview',data:D},location.origin)}
window.onbeforeunload=function(){return dirty?'Unsaved changes':undefined};
api('/api/session').then(function(r){return r.json()}).then(function(j){if(j.ok)start();else $('login').hidden=false}).catch(function(){$('login').hidden=false});
})();
