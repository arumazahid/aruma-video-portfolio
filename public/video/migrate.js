/* Brings content saved in the admin (Redis) up to date with the newest defaults, once. Used by the site and the admin. */
(function(){
var NEW=['/certs/internship-letter.webp','/certs/leaders-ai-automation.webp','/certs/hp-life-ai-beginners.webp'];
window.arumaMigrate=function(d,df){
 if(!d||typeof d!=='object'||(d.rev||0)>=4)return d;
 df=df||{};
 if((d.rev||0)>=3){if(df.theme)d.theme=JSON.parse(JSON.stringify(df.theme));d.rev=4;return d}
 if((d.rev||0)>=2){d.creatives=JSON.parse(JSON.stringify(df.creatives||[]));d.certificates=(d.certificates||[]).filter(function(c){return !/internship-letter/.test(c.image||'')});if(df.theme)d.theme=JSON.parse(JSON.stringify(df.theme));d.rev=4;return d}
 d.hero=d.hero||{};var h=d.hero,dh=df.hero||{};
 ['poster','posX','posY','mPosX','mPosY'].forEach(function(k){if((h[k]==null||h[k]==='')&&dh[k]!=null)h[k]=dh[k]});
 d.certificates=d.certificates||[];
 var have={};d.certificates.forEach(function(c){have[c.image]=1});
 var add=(df.certificates||[]).filter(function(c){return NEW.indexOf(c.image)>-1&&!have[c.image]});
 d.certificates=add.map(function(c){return JSON.parse(JSON.stringify(c))}).concat(d.certificates);
 d.sections=(d.sections||[]).filter(function(s){return s.id!=='download'});
 var e=(d.experience||[])[0],de=(df.experience||[])[0];
 if(e&&de&&/Leaders Academia/.test(e.org||'')&&/Intern/.test(e.role||'')&&!e.link){e.text=de.text;e.link=de.link;e.linkText=de.linkText}
 (d.projects||[]).forEach(function(p){if(/eF0X86rXZy8/.test(p.video||'')&&!p.thumb)p.thumb='/thumbs/learn-professional-skills.webp'});
 d.creatives=JSON.parse(JSON.stringify(df.creatives||[]));d.certificates=d.certificates.filter(function(c){return !/internship-letter/.test(c.image||'')});if(df.theme)d.theme=JSON.parse(JSON.stringify(df.theme));d.rev=4;return d};
})();
