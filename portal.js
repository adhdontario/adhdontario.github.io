/* ADHD task-first portal. Local only; source content remains in the original bundles. */
(()=>{'use strict';
 const root=document.documentElement, nav=window.ADHD_NAV||{}, data=window.ADHD_CONTENT||{}, page=document.body.dataset.page;
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], get=k=>{try{return localStorage.getItem(k)}catch(e){return null}}, put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 const params=new URLSearchParams(location.search);let code=params.has('lang')?(params.get('lang')||'en'):(get('adhd-lang')||'en');if(!nav[code])code='en';const rtl=['ar','fa','ur'].includes(code), t=nav[code]||nav.en;
 const langParam=code==='en'?'':code;put('adhd-lang',langParam);root.lang=code;root.dir=rtl?'rtl':'ltr';
 const note=$('#translation-note');note.hidden=code==='en';
 // Existing externally shared index.html#section links should still reach their destination.
 if(page==='index.html'&&location.hash&&location.hash!=='#main'&&location.hash!=='#top'){
  const key=decodeURIComponent(location.hash.slice(1));const file=(window.ADHD_LEGACY||{})[key]||'full-guide.html';if(file!=='index.html'){const u=new URL(file,location.href);if(langParam)u.searchParams.set('lang',langParam);u.hash=key==='agepath'?'school':key;location.replace(u.href);return;}
 }
 const selector=$('#portal-language');selector.value=langParam;
 for(const el of $$('[data-label]')){const k=el.dataset.label;if(t[k]!=null){el.textContent=t[k];el.lang=code;el.dir=rtl?'rtl':'ltr';}}
 // Preserve English-only and funding-audit corrected content. Translated links reuse the exact original link attributes.
 let translated=0,fallback=0;
 for(const el of $$('[data-tk]')){
   const k=el.dataset.tk, m=data[code], original=el.innerHTML;
   if(code==='en'||el.hasAttribute('data-audit-english')||!m||m[k]===undefined){el.lang='en';el.dir='ltr';if(code!=='en')fallback++;continue;}
   let value=m[k];if(value!=='='){
     const links=[...el.querySelectorAll('a')].map(a=>a.outerHTML.slice(0,a.outerHTML.indexOf('>')+1));let i=0;
     const expected=(value.match(/<a>/g)||[]).length;
     // Refuse to replace a translation if the link placeholders do not match; don't create broken destinations.
     if(expected!==links.length){el.lang='en';el.dir='ltr';fallback++;continue;}
     el.innerHTML=value.replace(/<a>/g,()=>links[i++]);
   }
   el.lang=code;el.dir=rtl?'rtl':'ltr';el.setAttribute('data-trdone','1');el.setAttribute('translate','no');translated++;
 }
 // Explicitly preserve inherited partial translations. Keep source text language identifiable for assistive technology.
 root.dataset.translated=String(translated);root.dataset.fallback=String(fallback);
 document.title=(document.querySelector('h1')?.textContent||'ADHD Supports in Toronto');
 // Language carries across all internal pages, including existing tools; localStorage covers English reset and other settings.
 function carry(){for(const a of $$('a[href]')){const h=a.getAttribute('href');if(!h||h.startsWith('#')||/^(?:[a-z]+:|\/\/)/i.test(h))continue;try{const base=h.split(/[?#]/)[0];if(!/\.html$/.test(base))continue;const hi=h.indexOf('#'),hash=hi<0?'':h.slice(hi),before=hi<0?h:h.slice(0,hi),qi=before.indexOf('?'),q=new URLSearchParams(qi<0?'':before.slice(qi+1));if(langParam)q.set('lang',langParam);else q.delete('lang');a.setAttribute('href',base+(q.size?'?'+q.toString():'')+hash)}catch(e){}}}
 carry();selector.addEventListener('change',()=>{const v=selector.value;put('adhd-lang',v);const u=new URL(location.href);if(v)u.searchParams.set('lang',v);else u.searchParams.delete('lang');location.href=u.href;});
 // Use the same theme and size keys as the original guides.
 const theme=$('#portal-theme'), mq=matchMedia('(prefers-color-scheme: dark)');const dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
 const saved=get('adhd-theme');if(['dark','light'].includes(saved))root.dataset.theme=saved;
 function syncTheme(){theme.setAttribute('aria-pressed',String(dark()))}syncTheme();theme.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';put('adhd-theme',root.dataset.theme);syncTheme()});mq.addEventListener?.('change',syncTheme);
 let si=Math.max(0,Math.min(2,parseInt(get('adhd-size')||'0',10)||0));function applySize(){root.classList.remove('t1','t2');if(si)root.classList.add('t'+si);$('#size-value').textContent=['100%','112.5%','125%'][si];$('#portal-size').setAttribute('aria-label',t.text+' '+$('#size-value').textContent)}applySize();$('#portal-size').addEventListener('click',()=>{si=(si+1)%3;put('adhd-size',String(si));applySize()});
 // Maintain existing saved document checklist keys.
 for(const box of $$('.chk')){box.checked=get('adhd-chk-'+box.id)==='1';box.addEventListener('change',()=>put('adhd-chk-'+box.id,box.checked?'1':'0'));}
 const family=$('#family-next');if(family){const boxes=[...family.querySelectorAll('input')],k='adhd-family-next-v2';try{const s=JSON.parse(get(k)||'[]');boxes.forEach((b,i)=>b.checked=!!s[i])}catch(e){}const save=()=>put(k,JSON.stringify(boxes.map(b=>b.checked)));boxes.forEach(b=>b.addEventListener('change',save));$('#next-reset')?.addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);save()});}
 // Convert source telephone/email text to clickable links, matching original functionality.
 const walker=document.createTreeWalker($('#main'),NodeFilter.SHOW_TEXT);const nodes=[];let n;const re=/(\b1-\d{3}-\d{3}-\d{4}\b|\b\d{3}-\d{3}-\d{4}\b|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;while(n=walker.nextNode()){if(!n.parentElement.closest('a,label,script,style,button,option,summary')&&re.test(n.nodeValue))nodes.push(n)}for(const node of nodes){const f=document.createDocumentFragment();node.nodeValue.split(re).forEach((p,i)=>{if(i%2){const a=document.createElement('a');a.textContent=p;a.href=p.includes('@')?'mailto:'+p:'tel:+'+(p.startsWith('1')?'':'1')+p.replace(/\D/g,'');f.append(a)}else if(p)f.append(document.createTextNode(p))});node.replaceWith(f)}
 // Open a resource when arriving from a search or deep link, including nested document checklists.
 function reveal(){if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1))}catch(e){return}const target=document.getElementById(id);if(!target)return;const child=target.querySelector('details.resource-disclosure');if(child)child.open=true;for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))}reveal();window.addEventListener('hashchange',reveal);
 // Native details disclosure and a single keyboard-accessible section menu.
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=$('.section-menu[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
 const menu=$('.section-menu');document.addEventListener('click',e=>{if(menu?.open&&!menu.contains(e.target))menu.open=false});
 const search=$('#portal-search');if(search){const items=$$('#search-list a'),q=params.get('q')||'';search.value=q;function run(){const word=search.value.trim().toLocaleLowerCase(code==='rom'?'en':code);let count=0;for(const a of items){const text=(a.textContent+' '+(a.dataset.keywords||'')).toLocaleLowerCase(code==='rom'?'en':code);a.hidden=!!word&&!word.split(/\s+/).every(w=>text.includes(w));if(!a.hidden)count++}$('#search-count').textContent=String(count)+' / '+String(items.length)}search.addEventListener('input',run);run()}
 // Printing expands detail content; restore the user's original disclosure state afterwards.
 let printState=[];window.addEventListener('beforeprint',()=>{printState=$$('.source-content details').map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true)});window.addEventListener('afterprint',()=>{printState.forEach(([d,v])=>d.open=v);printState=[]});
})();
