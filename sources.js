const TTL=300000,cache=new Map();
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,500);
async function anilist(type,q,page){
 const query=`query($page:Int,$type:MediaType,$search:String){Page(page:$page,perPage:24){pageInfo{hasNextPage} media(type:$type,search:$search,isAdult:false,sort:TRENDING_DESC){id format episodes chapters seasonYear averageScore title{english romaji} coverImage{large} description(asHtml:false)}}}`;
 const r=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query,variables:{page,type,search:q||undefined}})});
 if(!r.ok)throw Error('AniList '+r.status);const j=await r.json();if(j.errors)throw Error(j.errors[0].message);
 return {items:j.data.Page.media.map(m=>({id:`${type}-${m.id}`,name:m.title.english||m.title.romaji,kind:type==='ANIME'?'أنمي':'مانجا',year:m.seasonYear||0,rating:m.averageScore?+(m.averageScore/10).toFixed(1):0,cover:m.coverImage?.large||'',description:clean(m.description)})),more:j.data.Page.pageInfo.hasNextPage};
}
async function tmdb(type,q,page){
 const key=process.env.TMDB_API_KEY;if(!key)throw Object.assign(Error('أضف TMDB_API_KEY في متغيرات الاستضافة لتفعيل الأفلام والمسلسلات.'),{status:503});
 const base='https://api.themoviedb.org/3';const p=q?`/search/${type}`:`/trending/${type}/week`;const u=new URL(base+p);u.searchParams.set('page',page);u.searchParams.set('language','ar');
 if(q)u.searchParams.set('query',q);const h=key.length>50?{Authorization:`Bearer ${key}`}:{};
 if(key.length<=50)u.searchParams.set('api_key',key);
 const r=await fetch(u,{headers:h});if(!r.ok)throw Error('TMDB '+r.status);const j=await r.json();
 return {items:j.results.map(m=>({id:`${type}-${m.id}`,name:m.title||m.name,kind:type==='movie'?'فيلم':'مسلسل',year:Number((m.release_date||m.first_air_date||'').slice(0,4))||0,rating:+(m.vote_average||0).toFixed(1),cover:m.poster_path?`https://image.tmdb.org/t/p/w500${m.poster_path}`:'',description:clean(m.overview)})),more:page<j.total_pages};
}
export async function catalog({type='anime',q='',page=1}={}){
 page=Math.max(1,Math.min(50,Number(page)||1));q=String(q).trim().slice(0,80);const key=[type,q,page].join('|');
 if(cache.has(key)&&Date.now()-cache.get(key).time<TTL)return cache.get(key).value;
 let result;if(type==='anime'||type==='manga')result=await anilist(type==='anime'?'ANIME':'MANGA',q,page);
 else if(type==='movies'){const rs=await Promise.allSettled([tmdb('movie',q,page),tmdb('tv',q,page)]);const ok=rs.filter(x=>x.status==='fulfilled').map(x=>x.value);if(!ok.length)throw rs[0].reason;result={items:ok.flatMap(x=>x.items),more:ok.some(x=>x.more)};}
 else throw Object.assign(Error('نوع المحتوى غير معروف'),{status:400});
 cache.set(key,{time:Date.now(),value:result});return result;
}
