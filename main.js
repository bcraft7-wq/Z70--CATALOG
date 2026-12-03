import './style.css';

const $ = (s) => document.querySelector(s);
const state = { type: 'anime', query: '', items: [], favorites: JSON.parse(localStorage.getItem('z70-favs') || '[]'), page: 1 };
const tabs = [['anime','أنمي'],['manga','مانجا ومانهوا'],['movies','أفلام ومسلسلات']];
function shell() {
  $('#app').innerHTML = `<header><div class="brand">Z70</div><div><b>المنظومة الترفيهية</b><small>اكتشف، تابع، واحفظ مكتبتك</small></div></header>
  <nav>${tabs.map(([id,n])=>`<button data-tab="${id}" class="${state.type===id?'active':''}">${n}</button>`).join('')}<button data-tab="favorites" class="${state.type==='favorites'?'active':''}">مكتبتي</button></nav>
  <section class="tools"><input id="search" placeholder="ابحث عن عمل..." value="${escapeHtml(state.query)}"><button id="go">بحث</button></section>
  <main><div id="status">جارٍ تحميل المحتوى...</div><div id="grid" class="grid"></div><button id="more" class="more" hidden>تحميل المزيد</button></main>
  <footer>Z70 · واجهة عربية متجاوبة</footer>`;
  $('#search').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
  $('#go').onclick=search;
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.type=b.dataset.tab;state.page=1;shell();load()});
  $('#more').onclick=()=>{state.page++;load(true)};
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function search(){state.query=$('#search').value.trim();state.page=1;load()}
function render(items, append=false){
 const grid=$('#grid'); if(!append)grid.innerHTML='';
 for(const x of items){const fav=state.favorites.includes(x.id);const el=document.createElement('article');el.className='card';
 el.innerHTML=`<img src="${escapeHtml(x.cover||'')}" alt="" loading="lazy"><div class="info"><b>${escapeHtml(x.name)}</b><small>${escapeHtml(x.kind||'')} · ${x.year||'—'} · ★ ${x.rating||'—'}</small><p>${escapeHtml(x.description||'')}</p><button data-fav="${escapeHtml(x.id)}">${fav?'★ محفوظ':'☆ أضف للمفضلة'}</button></div>`;
 el.querySelector('button').onclick=()=>toggleFav(x);grid.append(el);}
}
function toggleFav(x){if(state.favorites.includes(x.id))state.favorites=state.favorites.filter(i=>i!==x.id);else state.favorites.push(x.id);localStorage.setItem('z70-favs',JSON.stringify(state.favorites));load()}
async function load(append=false){
 if(state.type==='favorites'){const all=JSON.parse(localStorage.getItem('z70-items')||'{}');render(state.favorites.map(id=>all[id]).filter(Boolean));$('#status').textContent='أعمالك المحفوظة';$('#more').hidden=true;return;}
 $('#status').textContent='جارٍ تحميل المحتوى...';
 try{
 const u=new URL('/api/catalog',location.origin);u.searchParams.set('type',state.type);u.searchParams.set('q',state.query);u.searchParams.set('page',state.page);
 const r=await fetch(u);const j=await r.json();if(!r.ok)throw Error(j.error||'تعذر تحميل البيانات');
 const all=JSON.parse(localStorage.getItem('z70-items')||'{}');for(const x of j.items)all[x.id]=x;localStorage.setItem('z70-items',JSON.stringify(all));
 render(j.items,append);$('#status').textContent=`تم تحميل ${j.items.length} نتيجة`;$('#more').hidden=!j.more;
 }catch(e){$('#status').textContent=e.message;$('#more').hidden=true;}
}
shell();load();
