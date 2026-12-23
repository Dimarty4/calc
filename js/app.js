(()=>{
const K="coll-calc-v1",R={RUB:1,USD:82.9803,EUR:92.3322,GBP:110.2144,CNY:12.4009,KZT:.186573,UAH:1.8309,BYN:27.6361},N={RUB:"₽ Рубль",USD:"$ Доллар",EUR:"€ Евро",GBP:"£ Фунт",CNY:"¥ Юань",KZT:"₸ Тенге",UAH:"₴ Гривна",BYN:"Br Бел. рубль"},RD="13.11.2026";
let S=null;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!Array.isArray(S.cols))S={cur:"RUB",rates:{...R},cols:[],sel:null};
const dk=s=>(s||"").split(".").reverse().join("");if(dk(S.rd)<dk(RD)){S.rates={...R};S.rd=RD}
S.rates=S.rates||{...R};S.cols.forEach(c=>(c.items||[]).forEach(i=>i.c=i.c||"RUB"));
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const rate=()=>S.rates[S.cur]>0?S.rates[S.cur]:1;
const fc=(v,c)=>{try{return new Intl.NumberFormat("ru-RU",{style:"currency",currency:c}).format(v)}catch(e){return v.toFixed(2)+" "+c}},fmt=v=>fc(v/rate(),S.cur);
const D=t=>new Date(t).toLocaleString("ru-RU",{dateStyle:"medium",timeStyle:"short"});
const bv=i=>i.p*(S.rates[i.c]||1),tot=a=>a.reduce((x,i)=>x+bv(i)*i.q,0),pcs=a=>a.reduce((x,i)=>x+i.q,0);
const sig=c=>c.items.map(i=>i.n+"|"+i.p+i.c+"|"+i.q).join(";");
const mk=n=>{const c={id:uid(),name:n,items:[],hist:[],last:null};S.cols.push(c);S.sel=c.id;return c};
if(!S.cols.length)mk("Коллекция 1");
const col=()=>S.cols.find(c=>c.id===S.sel)||(S.sel=S.cols[0].id,S.cols[0]);
let sort={k:"n",d:1},tt,arm=0;
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2200)};

function downloadFile(filename,data){
 const blob=new Blob([data],{type:filename.endsWith('.csv')?'text/csv;charset=utf-8':filename.endsWith('.html')?'text/html;charset=utf-8':filename.endsWith('.json')?'application/json;charset=utf-8':'application/octet-stream'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function view(z){
 const q=z?"":$("#s").value.trim().toLowerCase(),g={n:i=>i.n.toLowerCase(),p:bv,q:i=>i.q,s:i=>bv(i)*i.q};
 return col().items.filter(i=>i.n.toLowerCase().includes(q)).sort((a,b)=>{const x=g[sort.k](a),y=g[sort.k](b);return(x>y?1:x<y?-1:0)*sort.d});
}
function rSide(){
 $("#list").innerHTML=S.cols.map(c=>`<button class="ci${c.id===S.sel?" on":""}" data-c="${c.id}"><span>${esc(c.name||"Без названия")}</span><i>${c.last?fmt(c.last.v):"—"}</i></button>`).join("");
 $("#grand").textContent=fmt(S.cols.reduce((a,c)=>a+(c.last?c.last.v:0),0));
}
function rTable(){
 const c=col(),rows=view(),H=[["n","Предмет"],["p","Цена"],["q","Кол-во"],["s","Сумма"]];
 $("#thead").innerHTML="<tr>"+H.map(([k,t])=>`<th data-k="${k}" class="${k!=="n"?"r ":""}${sort.k===k?"on":""}">${t}${sort.k===k?(sort.d>0?" ▲":" ▼"):""}</th>`).join("")+"<th></th></tr>";
 $("#tbody").innerHTML=rows.length?rows.map(i=>`<tr><td>${esc(i.n)}</td><td class="r">${fc(i.p,i.c)}</td><td class="r"><span class="step"><button data-a="m" data-i="${i.id}" aria-label="Уменьшить">−</button><b>${i.q}</b><button data-a="p" data-i="${i.id}" aria-label="Увеличить">+</button></span></td><td class="r">${fmt(bv(i)*i.q)}${i.c!==S.cur?`<small>(${fc(i.p*i.q,i.c)})</small>`:""}</td><td><button class="x" data-a="d" data-i="${i.id}" aria-label="Удалить" title="Удалить">×</button></td></tr>`).join(""):`<tr><td colspan="5" class="mut">${c.items.length?"Ничего не найдено.":"Список пуст — добавьте первый предмет выше."}</td></tr>`;
}
function rRes(){
 const c=col(),l=c.last;
 $("#res").innerHTML=l?`<div class="mut">Стоимость коллекции${sig(c)!==l.sig?'<span class="badge">список изменён</span>':""}</div><div class="tot">${fmt(l.v)}</div><div class="mut">${l.n} поз. · ${l.q} шт. · самый ценный: ${esc(l.top)} · ${D(l.t)}</div>`:'<div class="mut">Добавьте предметы и нажмите «Вычислить стоимость».</div>';
}
function rHist(){
 const h=col().hist;
 $("#hist").innerHTML=h.length?h.map((e,i)=>{const p=h[i-1],d=p&&p.v?(e.v-p.v)/p.v*100:0;
  return '<div class="h"><span>'+D(e.t)+'</span><span><b>'+fmt(e.v)+'</b>'+(d?' <span class="'+(d>0?"up":"dn")+'">'+(d>0?"+":"")+d.toFixed(1).replace(".",",")+"%</span>":"")+"</span></div>"}).reverse().join(""):'<div class="mut">Пока нет сохранённых расчётов.</div>';
}
const cc=()=>{$("#rd").textContent="Официальные курсы ЦБ РФ на "+S.rd+": сколько ₽ стоит 1 единица."};
const refresh=()=>{rSide();rTable();rRes();rHist()};
const all=()=>{$("#cname").value=col().name;refresh()};

function add(){
 const c=col(),n=$("#n").value.trim(),p=parseFloat($("#p").value),q=Math.max(1,parseInt($("#q").value)||1);
 if(!n)return toast("Укажите название предмета");
 if(!(p>=0))return toast("Укажите цену");
 const k=$("#ic").value,e=c.items.find(i=>i.n.toLowerCase()===n.toLowerCase()&&i.c===k&&Math.abs(i.p-p)<1e-9);
 e?e.q+=q:c.items.push({id:uid(),n,p,c:k,q});
 sv();$("#n").value=$("#p").value="";$("#q").value=1;$("#n").focus();rTable();rRes();
}
function calc(){
 const c=col();if(!c.items.length)return toast("Сначала добавьте предметы");
 const v=tot(c.items),top=[...c.items].sort((a,b)=>bv(b)*b.q-bv(a)*a.q)[0].n;
 c.last={v,t:Date.now(),sig:sig(c),n:c.items.length,q:pcs(c.items),top};
 if(!c.hist.length||c.hist[c.hist.length-1].v!==v)c.hist.push({t:Date.now(),v});
 sv();rSide();rRes();rHist();
}
async function csv(){
 const rows=view(1);if(!rows.length)return toast("Таблица пуста");
 const f=v=>(v/rate()).toFixed(2).replace(".",","),q=s=>'"'+String(s).replace(/"/g,'""')+'"';
 const L=[["Предмет","Цена","Валюта","Кол-во","Сумма, "+S.cur].map(q).join(";"),...rows.map(i=>[q(i.n),String(i.p).replace(".",","),i.c,i.q,f(bv(i)*i.q)].join(";")),[q("Итого"),"","",pcs(rows),f(tot(rows))].join(";")];
 try{downloadFile((col().name.replace(/[\\/:*?"<>|]+/g," ").trim()||"collection")+".csv","\ufeff"+L.join("\r\n"));toast("Файл сохранён")}
 catch(e){toast("Не удалось сохранить файл")}
}

$("#cur").innerHTML=Object.keys(R).map(k=>`<option value="${k}">${N[k]}</option>`).join("");
$("#cur").value=R[S.cur]?S.cur:(S.cur="RUB");$("#ic").innerHTML=Object.keys(R).map(k=>`<option>${k}</option>`).join('');$("#ic").value=R[S.ic]?S.ic:'RUB';$("#ic").onchange=e=>{S.ic=e.target.value;sv()};
async function upd(){
 const b=$('#upd'),m=$('#rs');b.disabled=true;m.textContent='Загружаю курсы…';
 try{
  const r=await fetch('https://www.cbr-xml-daily.ru/daily_json.js',{cache:'no-store'});
  if(!r.ok)throw 0;
  const j=await r.json(),nr={RUB:1};
  Object.keys(R).forEach(k=>{if(k==='RUB')return;const v=j.Valute[k];if(!(v&&v.Value>0))throw 0;nr[k]=v.Value/v.Nominal});
  S.rates=nr;S.rd=String(j.Date).slice(0,10).split('-').reverse().join('.');
  sv();cc();document.querySelectorAll('[data-r]').forEach(e=>e.value=+S.rates[e.dataset.r].toFixed(6));refresh();
  m.textContent='Готово: курсы ЦБ РФ на '+S.rd+' загружены.';
 }catch(e){
  m.textContent='Не удалось загрузить курсы. Проверьте интернет и повторите.';
 }
 b.disabled=false;
}
async function dl(ext,data,name){
 const nm=(name||col().name).replace(/[/:*?"<>|]+/g,'').trim()||'collection';
 try{downloadFile(nm+ext,data);toast("Файл сохранён")}
 catch(e){toast('Не удалось сохранить файл')}
}
function reg(){
 const c=col(),rows=view(1);if(!rows.length)return toast('Список пуст');
 const u=[...new Set([S.cur,...rows.map(i=>i.c)])].filter(k=>k!=='RUB'),
 d=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}),
 tr=rows.map((i,n)=>`<tr><td>${n+1}<td>${esc(i.n)}<td class=r>${i.q} шт.<td class=r>${fc(i.p,i.c)}<td class=r><b>${fmt(bv(i)*i.q)}</b>${i.c!==S.cur?`<small>(${fc(i.p*i.q,i.c)})</small>`:''}`).join('');
 dl('.html',`<!doctype html><html lang=ru><meta charset=utf-8><title>${esc(c.name)}</title>
<link rel=stylesheet href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&family=Source+Serif+4:wght@600&display=swap'>
<style>body{font:14px/1.5 'IBM Plex Sans',system-ui,sans-serif;color:#1d2b2a;max-width:820px;margin:30px auto;padding:0 24px}header{display:flex;justify-content:space-between;align-items:end;gap:12px;border-bottom:3px double #1f4a45;padding-bottom:10px}h1{font:600 30px 'Source Serif 4',Georgia,serif;margin:0}.k{color:#8f6b1f;font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase}.m{text-align:right;color:#6b7570}table{width:100%;border-collapse:collapse;margin-top:16px}th{background:#f2eee5;text-align:left;padding:8px;border-bottom:2px solid #1f4a45;font-size:13px}td{padding:9px 8px;border-bottom:1px solid #ddd5c4}.r{text-align:right}small{display:block;color:#6b7570}tfoot td{font-weight:600;border-bottom:2px solid #1f4a45;background:#fbf9f4}p{color:#6b7570;font-size:12px;border:1px solid #ddd5c4;background:#fbf9f4;padding:8px 10px}button{margin-top:14px;padding:8px 14px;font:inherit}@media print{button{display:none}}</style>
<header><div><div class=k>Оценка коллекций</div><h1>${esc(c.name)}</h1></div><div class=m>Дата составления: ${d}<br>Позиций: ${rows.length} │ Экземпляров: ${pcs(rows)} шт.</div></header>
<table><thead><tr><th>№<th>Наименование<th class=r>Кол-во<th class=r>Цена за шт.<th class=r>Сумма (${S.cur})</thead><tbody>${tr}</tbody>
<tfoot><tr><td colspan=2>ИТОГО ОЦЕНОЧНАЯ СТОИМОСТЬ (${S.cur})<td class=r>${pcs(rows)} шт.<td><td class=r>${fmt(tot(rows))}</tfoot></table>
${u.length?`<p>Курсы расчёта (ЦБ РФ на ${S.rd}): ${u.map(k=>'1 '+k+' = '+S.rates[k]+' ₽').join(' │ ')}</p>`:''}
<button onclick=print()>Печать / сохранить как PDF</button></html>`,c.name+' (реестр)');
}
$("#cur").onchange=e=>{S.cur=e.target.value;sv();cc();refresh()};
$("#rates").innerHTML=Object.keys(R).filter(k=>k!=="RUB").map(k=>`<label class="rt"><span>${k}</span><input data-r="${k}" type="number" min="0" step="any" value="${S.rates[k]||R[k]}"></label>`).join("");
$("#rates").oninput=e=>{const k=e.target.dataset.r,v=parseFloat(e.target.value);if(k&&v>0){S.rates[k]=v;sv();refresh()}};
$("#list").onclick=e=>{const b=e.target.closest("[data-c]");if(b){S.sel=b.dataset.c;$("#s").value="";sv();all()}};
$("#newc").onclick=()=>{mk("Коллекция "+(S.cols.length+1));sv();all();$("#cname").select()};
$("#cname").oninput=e=>{col().name=e.target.value;sv();rSide()};
$("#delc").onclick=function(){
 if(!arm){arm=1;this.textContent="Нажмите ещё раз";setTimeout(()=>{arm=0;this.textContent="Удалить коллекцию"},3000);return}
 arm=0;this.textContent="Удалить коллекцию";const d=col();S.cols=S.cols.filter(c=>c!==d);if(!S.cols.length)mk("Коллекция 1");S.sel=S.cols[0].id;sv();all();
};
$("#qm").onclick=()=>{$("#q").value=Math.max(1,(parseInt($("#q").value)||1)-1)};
$("#qp").onclick=()=>{$("#q").value=(parseInt($("#q").value)||0)+1};
["#n","#p","#q"].forEach(s=>$(s).onkeydown=e=>{if(e.key==="Enter")add()});
$("#add").onclick=add;$("#calc").onclick=calc;$("#csv").onclick=csv;$("#reg").onclick=reg;$("#bk").onclick=()=>dl('.json',JSON.stringify(S,null,1),'collections-backup');$("#s").oninput=rTable;$("#upd").onclick=upd;
$("#imp").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.cols)||!o.cols.length)throw 0;o.cols.forEach(c=>{c.items=c.items||[];c.hist=c.hist||[];c.items.forEach(i=>i.c=i.c||'RUB')});S={...S,...o,rates:o.rates&&typeof o.rates==='object'?o.rates:S.rates,rd:o.rd||S.rd};if(!S.rates[S.cur])S.cur='RUB';S.sel=S.cols[0].id;$("#cur").value=S.cur;sv();cc();all();toast('Данные загружены')}catch(x){toast('Не удалось прочитать файл')}};r.readAsText(f);e.target.value=''};
$("#thead").onclick=e=>{const t=e.target.closest("[data-k]");if(!t)return;const k=t.dataset.k;sort=sort.k===k?{k,d:-sort.d}:{k,d:k==="n"?1:-1};rTable()};
$("#tbody").onclick=e=>{
 const b=e.target.closest("[data-a]");if(!b)return;
 const c=col(),i=c.items.find(x=>x.id===b.dataset.i),a=b.dataset.a;if(!i)return;
 if(a==="p")i.q++;else if(a==="m"&&i.q>1)i.q--;else c.items=c.items.filter(x=>x!==i);
 sv();rTable();rRes();
};
cc();all();
$("#csv").hidden=$("#reg").hidden=$("#bk").hidden=false;
})();
