const $=s=>document.querySelector(s),nav=$('nav'),fav=$('#saved'),q=$('input'),topic=$('select'),grid=$('#cards')
const labels=['全部教材','國語','數學','社會','班級經營','節慶活動','教師工具','我的收藏'],ids='all chinese math society class festival tools saved'.split(' ')
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14','M3 6h7M6.5 3v6M14 6h7M4 14l6 6M4 20l6-6M14 15h7M14 19h7','M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h20M12 2q-10 10 0 20 10-10 0-20','M2 21v-2a6 5 0 0 1 12 0v2M4 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 4q7 3 0 7M17 15q5 0 5 6','M2 8h20v5H2zM4 13v8h16v-8M12 21V8C1 8 7-4 12 8C17-4 23 8 12 8','M2 7h20v14H2zM9 7V3h6v4M2 13h20M12 12v3','M5 3h14v19l-7-5-7 5z','M5 19L19 5M6 5h13v13','M17 17l5 5M2 10a8 8 0 1 0 16 0a8 8 0 1 0-16 0']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
$('label').insertAdjacentHTML('afterbegin',icon(9))
fav.insertAdjacentHTML('afterbegin',icon(7))
let saved=new Set(),tab
try{saved=new Set(JSON.parse(localStorage.sunnyHub))}catch{}
nav.innerHTML=labels.slice(0,7).map((l,i)=>'<button role="tab" id="t'+i+'" aria-controls="panel">'+icon(i)+l+'</button>').join('')
const tabs=[...nav.children]
function go(i){location.hash=ids[i];activate(i)}
tabs.forEach((b,i)=>{
 b.onclick=()=>go(i)
 b.onkeydown=e=>{let j=({ArrowLeft:(i+6)%7,ArrowRight:(i+1)%7,Home:0,End:6})[e.key];if(j!=null){e.preventDefault();go(j);tabs[j].focus()}}
})
fav.onclick=()=>go(tab===7?0:7)
function matches(r){return tab===7?saved.has(r[3]):!tab||r[0].split(' ')[0].includes(labels[tab])}
function group(r){return r[0].split(' ')[1].split('・')[0]}
function activate(i){
 tab=i;tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===tab);b.tabIndex=j===tab||(!j&&tab===7)?0:-1})
 fav.setAttribute('aria-pressed',tab===7)
 $('#panel').setAttribute('aria-labelledby',tab===7?'saved':'t'+tab)
 topic.replaceChildren(new Option('全部主題',''),...[...new Set(items.filter(matches).map(group))].map(x=>new Option(x,x)))
 draw()
}
function norm(s){return s.toLowerCase().replace(/[\s・｜]/g,'').replace(/x/g,'×')}
function draw(){
 $('#saved span').textContent=saved.size
 const rows=items.filter(r=>matches(r)&&(!topic.value||group(r)===topic.value)&&q.value.trim().split(/\s+/).every(w=>norm(r.slice(0,3).join('')).includes(norm(w))))
 $('h2').textContent=labels[tab];$('output').textContent='共 '+rows.length+' 份'
 grid.innerHTML=rows.map(([tag,title,desc,url])=>{
 let [cats,sub]=tag.split(' '),i=tab&&tab<7?tab:labels.findIndex(l=>cats.startsWith(l))
 return `<article class="c${i}"><div class="meta"><b>${icon(i)}${labels[i]}</b>${sub}</div><button aria-label="收藏「${title}」" aria-pressed="${saved.has(url)}">${icon(7)}</button><h3><a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a></h3><p>${desc}</p><footer>${url.includes('canva')?'Canva':url.includes('gemini')?'Gemini':url.includes('chatgpt')?'ChatGPT':url.includes('kuse')?'Kuse':'互動網頁'}<strong>開啟教材 ${icon(8)}</strong></footer></article>`
 }).join('')||'<aside>'+(tab===7&&!saved.size?'還沒有收藏。點選教材右上角的書籤，就能收在這裡。':'找不到符合的教材。')+' <button>查看全部教材</button></aside>'
}
grid.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.closest('aside')){q.value='';go(0);return}
 const url=b.parentNode.querySelector('a').href
 saved.has(url)?saved.delete(url):saved.add(url)
 try{localStorage.sunnyHub=JSON.stringify([...saved])}catch{fav.title='收藏僅在本次瀏覽有效'}
 if(tab===7)activate(7)
 else{b.setAttribute('aria-pressed',saved.has(url));$('#saved span').textContent=saved.size}
}
q.oninput=topic.onchange=draw
window.onhashchange=()=>activate(Math.max(0,ids.indexOf(location.hash.slice(1))))
window.onhashchange()
