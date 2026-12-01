'use strict';const D=window.ANOMA,M=document.querySelector('#main'),modal=document.querySelector('#modal');const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};const add=(p,...children)=>p.append(...children);const button=(txt,fn)=>{let b=el('button',txt);b.onclick=fn;return b};const get=(k,f)=>{try{return JSON.parse(localStorage.getItem('anoma-'+k))??f}catch{return f}};const save=(k,v)=>{try{localStorage.setItem('anoma-'+k,JSON.stringify(v))}catch{}};let state=get('reading-v4',null);if(!state){const previous=get('reading-v3',null);const old=get('reading-v2',null);state=previous&&typeof previous==='object'?{...previous,p:(Number(previous.p)||0)+(Number(previous.c)===1?1:0)}:old&&typeof old==='object'?{...old,p:(Number(old.p)||0)+1}:{c:0,p:0,vertical:false};}if(!state||typeof state!=='object')state={c:0,p:0,vertical:false};function openModal(title,body){let m=document.querySelector('#modalBody');m.replaceChildren(el('h2',title),body);modal.showModal()}document.querySelector('#close').onclick=()=>modal.close();modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});function heading(k,t){add(M,el('div',k,'eyebrow'),el('h2',t))}function image(src,alt,failed){let i=el('img');i.alt=alt;i.loading='lazy';i.onerror=()=>{i.hidden=true;if(failed)failed()};i.src=src;return i}function archive(){heading('АРХИВ ИСТОРИЙ','Главы комикса');let grid=el('div',undefined,'cards');D.chapters.forEach((ch,i)=>{let b=button('',()=>{state.c=i;state.p=0;location.hash='reader/'+i});b.className='chapter-card';add(b,el('small',i===0?'АРХИВ / 00':'АРХИВ / 0'+i),el('h3',ch.title),el('p',ch.pages.length+' стр.'),el('span','Читать →'));grid.append(b)});M.append(grid);let ch=D.chapters[state.c];if(ch)M.append(button('Продолжить чтение — '+ch.title,()=>{location.hash='reader/'+state.c}));}function reader(){heading('АРХИВ ИСТОРИЙ','Читать комикс');if(!D.chapters.length){add(M,el('p','Глав пока нет.'));return}state.c=Math.max(0,Math.min(D.chapters.length-1,Number(state.c)||0));let ch=D.chapters[state.c];state.p=Math.max(0,Math.min(ch.pages.length-1,Number(state.p)||0));M.append(el('h3',ch.title));let bar=el('div',undefined,'toolbar'),sel=el('select');sel.setAttribute('aria-label','Глава');D.chapters.forEach((c,i)=>{let o=el('option',c.title);o.value=i;sel.append(o)});sel.value=state.c;sel.onchange=()=>{state.c=+sel.value;state.p=0;location.hash='reader/'+state.c};add(bar,button('← Все главы',()=>{location.hash='reader'}),sel,button(state.vertical?'Постраничный режим':'Вертикальный режим',()=>{state.vertical=!state.vertical;refresh()}));M.append(bar);if(!ch.pages.length){M.append(el('p','Страницы пока не добавлены.'));return}let view=el('div',undefined,'comic'+(state.vertical?' vertical':''));function pageLabel(i){const src=ch.pages[i];return src==='assets/pages/disclaimer.jpg'?'Дисклеймер':src==='assets/pages/chapter01.jpg'?'Оглавление главы':`Страница ${i+1}`}function page(src,i){let wrap=el('div');let label=pageLabel(i);let pic=image(src,label,()=>{if(src==='assets/pages/disclaimer.jpg'){let notice=el('div',undefined,'article');add(notice,el('h2','Дисклеймер'),el('p','ANOMA — Tails of the Zone — неофициальный некоммерческий фанатский комикс, вдохновлённый проектом ANOMA и вселенной S.T.A.L.K.E.R. Сюжет развивается альтернативно-параллельно.'),el('p','Комикс не преследует целей пропаганды или оскорбления кого-либо. Авторы не претендуют на интеллектуальную собственность создателей оригинальных проектов и не монетизируют комикс. Материалы создаются с помощью ИИ; авторы стараются минимизировать недостатки изображений.'),el('p','Права на оригинальные произведения и товарные знаки принадлежат соответствующим правообладателям.'));wrap.append(notice)}else if(src==='assets/pages/chapter01.jpg'){const titlePage=el('div',undefined,'chapter-title-page');add(titlePage,el('div','ANOMA — Tails of the Zone','eyebrow'),el('h2','Глава 1'),el('p','Знакомство с обитателями станции'));wrap.append(titlePage)}else wrap.append(el('div',`${label} ещё не загружена автором.`,'missing'))});pic.onclick=()=>openModal(label,image(src,label));wrap.append(pic);return wrap}function move(n){state.p+=n;refresh();M.scrollIntoView({block:'start'})}function controls(){let r=el('div',undefined,'toolbar'),prev=button('← Назад',()=>move(-1)),next=button('Вперёд →',()=>move(1)),s=el('select');s.setAttribute('aria-label','Страница');ch.pages.forEach((_,i)=>{let o=el('option',`${pageLabel(i)} / ${ch.pages.length}`);o.value=i;s.append(o)});s.value=state.p;s.onchange=()=>{state.p=+s.value;refresh()};prev.disabled=state.p===0;next.disabled=state.p===ch.pages.length-1;add(r,prev,s,next);return r}if(state.vertical){ch.pages.forEach((src,i)=>view.append(page(src,i)));M.append(view)}else add(M,controls(),view,controls()),view.append(page(ch.pages[state.p],state.p));if(state.vertical||state.p===ch.pages.length-1){let next=D.chapters[state.c+1];if(next)M.append(button('Следующая глава: '+next.title+' →',()=>{state.c++;state.p=0;location.hash='reader/'+state.c}));}save('reading-v4',state)}function characters(){
 heading('БАЗА ДАННЫХ КПК','Досье персонажей');
 const categories=[['main','Главные'],['story','Сюжетные'],['secondary','Второстепенные']];
 const entries=Array.isArray(D.characters)?D.characters:[];
 const groupOf=entry=>categories.some(([key])=>key===entry[4])?entry[4]:'secondary';
 const filters=el('div',undefined,'toolbar dossier-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Категории персонажей');
 const sections=el('div',undefined,'dossier-sections');
 const options=[['all','Все'],...categories];
 const filterButtons=[];const groupSections=[];
 function choose(key){
  filterButtons.forEach(([id,b])=>{b.setAttribute('aria-pressed',String(id===key));b.classList.toggle('selected',id===key)});
  groupSections.forEach(([id,section])=>section.hidden=key!=='all'&&id!==key);
 }
 options.forEach(([key,label])=>{const b=button(label,()=>choose(key));filterButtons.push([key,b]);filters.append(b)});
 categories.forEach(([key,label])=>{
  const members=entries.filter(entry=>groupOf(entry)===key);
  const section=el('section',undefined,'dossier-group');
  const title=el('h3',label);title.id='dossier-'+key;section.setAttribute('aria-labelledby',title.id);
  const top=el('div',undefined,'dossier-heading');add(top,title,el('span',String(members.length),'dossier-count'));section.append(top);
  if(!members.length){section.append(el('p','В этой категории пока нет персонажей.','dossier-empty'))}
  else{
   const grid=el('div',undefined,'cards dossier-grid');
   members.forEach(([name,role,desc,slug])=>{
    const b=button('',()=>{const body=el('div');add(body,image(`assets/characters/${slug}.jpg`,name),el('p',role),el('p',desc));openModal(name,body)});b.className='card';
    const portrait=el('div',undefined,'portrait');portrait.append(image(`assets/characters/${slug}.jpg`,name,()=>portrait.append(el('span',name.slice(0,2).toUpperCase()))));
    add(b,portrait,el('b',name),el('small',role));grid.append(b);
   });section.append(grid);
  }
  groupSections.push([key,section]);sections.append(section);
 });
 add(M,filters,sections);choose('all');
}
function map(){heading('КАРТОГРАФИЯ / СХЕМА','Насосная станция');M.append(el('p','Выберите постройку, чтобы открыть информацию. Расположение условное.'));let m=el('div',undefined,'map');D.locations.forEach(([name,desc,x,y,w,h])=>{let b=button(name,()=>openModal(name,el('p',desc)));Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});m.append(b)});m.append(el('span','↑ ВХОД','gate'));M.append(m)}function authors(){
 heading('ЛИЧНЫЕ ДЕЛА / СОЗДАТЕЛИ','Авторы');
 M.append(el('p','Команда ANOMA — Tails of the Zone'));
 const grid=el('div',undefined,'authors-grid');
 D.authors.forEach((author,i)=>{
  const card=el('article',undefined,'author-card');
  const top=el('div',undefined,'author-top');
  const avatar=el('div',undefined,'author-avatar');avatar.setAttribute('aria-hidden','true');
  const initials=el('span',author.name.slice(0,2).toUpperCase());avatar.append(initials);
  if(author.avatar){
   const paths=/\.(jpe?g|png|webp|gif)$/i.test(author.avatar)?[author.avatar]:['jpg','png','webp','jpeg','gif'].map(ext=>author.avatar+'.'+ext);
   const picture=el('img');picture.alt='';picture.hidden=true;let attempt=0;
   picture.onload=()=>{picture.hidden=false;initials.hidden=true;};
   picture.onerror=()=>{picture.hidden=true;initials.hidden=false;attempt++;if(attempt<paths.length)picture.src=paths[attempt];else picture.remove();};
   avatar.append(picture);picture.src=paths[0];
  }
  const info=el('div');add(info,el('div','ЛИЧНОЕ ДЕЛО / '+String(i+1).padStart(2,'0'),'eyebrow'),el('h3',author.name));add(top,avatar,info);
  const note=el('div',undefined,'author-note');add(note,el('div','ПРИМЕЧАНИЕ','eyebrow'),el('p',author.note));
  const contact=el('div',undefined,'author-contact');const handle=el('code',author.discord);
  const copy=button('Копировать',async()=>{try{if(!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(author.discord);copy.textContent='Скопировано';}catch{const range=document.createRange();range.selectNodeContents(handle);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='Нажмите Ctrl+C';}});copy.setAttribute('aria-label','Копировать Discord автора '+author.name);
  add(contact,el('span','Discord'),handle,copy);add(card,top,el('p',author.roles,'author-roles'),note,contact);grid.append(card);
 });M.append(grid);
}
function sponsors(){
 heading('АРХИВ / БЛАГОДАРНОСТИ','Спонсоры');
 M.append(el('p','Благодарим тех, кто поддерживает развитие ANOMA — Tails of the Zone.'));
 const entries=Array.isArray(D.sponsors)?D.sponsors:[];
 if(!entries.length){M.append(el('div','Список спонсоров пока не заполнен.','article sponsor-empty'));return;}
 const grid=el('div',undefined,'authors-grid');
 entries.forEach((sponsor,i)=>{
  const card=el('article',undefined,'author-card sponsor-card');
  const top=el('div',undefined,'author-top');
  const avatar=el('div',undefined,'author-avatar');avatar.setAttribute('aria-hidden','true');
  const initials=el('span',sponsor.name.slice(0,2).toUpperCase());avatar.append(initials);
  if(sponsor.avatar){
   const paths=/\.(jpe?g|png|webp|gif)$/i.test(sponsor.avatar)?[sponsor.avatar]:['jpg','png','webp','jpeg','gif'].map(ext=>sponsor.avatar+'.'+ext);
   const pic=el('img');pic.alt='';pic.hidden=true;let attempt=0;
   pic.onload=()=>{pic.hidden=false;initials.hidden=true;};
   pic.onerror=()=>{pic.hidden=true;initials.hidden=false;if(++attempt<paths.length)pic.src=paths[attempt];else pic.remove();};
   avatar.append(pic);pic.src=paths[0];
  }
  const info=el('div');add(info,el('div','СПОНСОР / '+String(i+1).padStart(2,'0'),'eyebrow'),el('h3',sponsor.name));add(top,avatar,info);card.append(top);
  if(sponsor.note){const note=el('div',undefined,'author-note');add(note,el('p',sponsor.note));card.append(note);}
  if(sponsor.discord||sponsor.url){
   const contact=el('div',undefined,'author-contact');
   if(sponsor.discord){const handle=el('code',sponsor.discord);const copy=button('Копировать',async()=>{try{await navigator.clipboard.writeText(sponsor.discord);copy.textContent='Скопировано';}catch{const range=document.createRange();range.selectNodeContents(handle);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='Нажмите Ctrl+C';}});copy.setAttribute('aria-label','Копировать Discord спонсора '+sponsor.name);add(contact,el('span','Discord'),handle,copy);}
   if(typeof sponsor.url==='string'){try{const url=new URL(sponsor.url);if(['http:','https:'].includes(url.protocol)){const link=el('a','Ссылка ↗','button sponsor-link');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';contact.append(link);}}catch{}}
   card.append(contact);
  }
  grid.append(card);
 });M.append(grid);
}
function refresh(){M.replaceChildren();let route=location.hash.slice(1)||'home';document.querySelectorAll('nav a').forEach(a=>{let active=a.hash==='#'+route||(a.hash==='#reader'&&route.startsWith('reader/'));a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(/^reader\/\d+$/.test(route)){let c=Number(route.split('/')[1]);if(c>=0&&c<D.chapters.length){if(state.c!==c)state.p=0;state.c=c;reader();return}}switch(route){case'reader':archive();break;case'characters':characters();break;case'map':map();break;case'news':heading('ЖУРНАЛ ОБНОВЛЕНИЙ','Новости');D.news.forEach(([t,d])=>{let a=el('article',undefined,'article');add(a,el('h3',t),el('p',d));M.append(a)});break;case'authors':authors();break;case'sponsors':sponsors();break;case'about':heading('ИНФОРМАЦИЯ','О проекте');add(M,el('p','ANOMA — Tails of the Zone — неофициальный некоммерческий фанатский комикс, вдохновлённый проектом ANOMA и вселенной S.T.A.L.K.E.R. Сюжет развивается альтернативно-параллельно.'),el('h3','Дисклеймер'),el('p','Комикс не преследует целей пропаганды или оскорбления кого-либо. Авторы не претендуют на интеллектуальную собственность создателей оригинальных проектов и не монетизируют комикс. Материалы создаются с помощью ИИ; авторы стараются минимизировать недостатки изображений.'),el('p','Права на оригинальные произведения и товарные знаки принадлежат соответствующим правообладателям.'));break;default:M.append(document.querySelector('#home').content.cloneNode(true))}}window.addEventListener('hashchange',()=>{refresh();window.scrollTo(0,0)});document.addEventListener('keydown',e=>{if(!location.hash.startsWith('#reader/')||modal.open||state.vertical||['SELECT','INPUT','BUTTON'].includes(document.activeElement.tagName))return;let ch=D.chapters[state.c];if(!ch)return;if(e.key==='ArrowRight'&&state.p<ch.pages.length-1){state.p++;refresh()}if(e.key==='ArrowLeft'&&state.p>0){state.p--;refresh()}});refresh();
