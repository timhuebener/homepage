const $=id=>document.getElementById(id);
const icons={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',chart:'M4 20v-7m7 7V4m7 16V9',list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M2 12h5m10 0h5M12 2v5m0 10v5',
 pie:'M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8',wave:'M2 12h5l3-9 4 18 3-9h5',play:'M6 3l14 9-14 9z',stop:'M5 5h14v14H5z',spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',x:'M6 6l12 12M6 18 18 6',
 siren:'M2 21h20M5 18h14v-5a7 7 0 0 0-14 0zM12 1v2m8 1-2 2M4 4l2 2m3 8v-1q0-2 2-3',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 14l3-4M9 2h6m-3 0v4m6 2 2-2',truck:'M2 17V6h12v11H8m6-8h4l4 5v3h-2m-6 0h2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 10h6m-6 3h6'
};
function icon(k){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`}
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
const pct=(a,b)=>b?(100*a/b).toFixed(1).replace('.',',')+' %':'—';
const date=s=>new Date(s+'T00:00').toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'});
const pad=n=>String(n).padStart(2,'0');
const days=['Mo','Di','Mi','Do','Fr','Sa','So'];
const months='Jan Feb Mär Apr Mai Jun Jul Aug Sep Okt Nov Dez'.split(' ');
const types=['Brandeinsätze','Technische Hilfe','Notfälle','Technische Rettung','Vorbeugender Brandschutz','Sonstige'];
const colors=['#ff6038','#4d9fff','#2bd2ae','#ad87ff','#ffc356','#77869d'];
const originals=['Brandeinsatz','Techn. Hilfe','Notfall','Techn. Rettung','Vorbeugender Brandschutz'];
const sum=values=>values.reduce((a,b)=>a+b,0);
const avg=values=>values.length?sum(values)/values.length:null;
const rows=dataset.reports.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
const suspect=r=>[726,835].includes(r.id);
const bands=['Unter 30 Min.','30–59 Min.','1–2 Stunden','2–4 Stunden','4–24 Stunden','24 Stunden oder mehr','Unbekannt'];
const band=n=>bands[n==null?6:[30,60,120,240,1440,Infinity].findIndex(t=>n<t)];
const localities=Object.keys(geography.places).filter(k=>k!=='Fehmarn').sort((a,b)=>b.length-a.length);
function locate(location){
  const text=(location||'').split(',')[0].replace(/^(?:Stadtgebiet|Sadtgebiet) (?:- )?(?:Hafen )?/,'').replace('Katharienhof','Katharinenhof').replace('Peterdorf','Petersdorf').replace('Krummensieck','Krummensiek');
  if(/[>\/&]/.test(text))return 'Nicht verortet';
  return localities.find(k=>text===k||text.startsWith(k+' '))||'Nicht verortet';
}
for(const r of rows){
  r.group=types[originals.indexOf(r.category)]||'Sonstige';r.place=locate(r.location);
  r.year=r.date.slice(0,4);r.period=r.date.slice(0,7);r.month=months[+r.date.slice(5,7)-1];
  r.day=days[(new Date(r.date+'T00:00').getDay()+6)%7];r.slot=pad(r.hour)+':00';r.band=band(r.duration);
  r.search=[r.title,r.location,r.story,r.category,r.subtype,r.code,r.id].join(' ').toLowerCase();
}
const unique=k=>[...new Set(rows.map(r=>r[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
const years=unique('year'),slots=Array.from({length:24},(_,i)=>pad(i)+':00');
const fields={year:'Jahr',group:'Einsatztyp',from:'Von',to:'Bis',month:'Monat',day:'Wochentag',slot:'Alarmstunde',band:'Dauer (laut Bericht)',category:'Quellkategorie',subtype:'Unterkategorie',code:'Einsatzart-Code',alert:'Alarmierung',place:'Kartenort',vehicles:'Fahrzeug',orgs:'Organisation',query:'Suche',date:'Datum',period:'Monat',location:'Ort',raw:'Markierte Dauern einbeziehen'};
const lists={year:years,group:types,day:days,month:months,slot:slots,band:bands};
for(const k of ['vehicles','orgs'])lists[k]=Object.keys(dataset[k]).sort((a,b)=>dataset[k][a].name.localeCompare(dataset[k][b].name));
function label(k,v){return ['orgs','vehicles'].includes(k)?dataset[k][v].name:v}
function options(k,title){return `<option value="">${title}</option>`+(lists[k]||unique(k)).map(v=>`<option value="${esc(v)}">${esc(label(k,v))}</option>`).join('')}
$('year').innerHTML=options('year','Alle Jahre');$('group').innerHTML=options('group','Alle Typen');
let filters={},selection=rows,view,page=0,sort='date',direction=-1,monthly=false,factIndex=0,facts=[],timer,frame;
function matches(r){
  return Object.entries(filters).every(([k,v])=>{
    if(k==='raw')return true;
    if(k==='query')return r.search.includes(v.toLowerCase());
    if(k==='from')return r.date>=v;
    if(k==='to')return r.date<=v;
    if(k==='orgs'||k==='vehicles')return r[k].includes(+v);
    return r[k]===v;
  });
}
function filterBy(k,v){
  if(!v||String(filters[k])===String(v))delete filters[k];else filters[k]=String(v);
  render();
}
function render(){
  stop();hideTip();page=0;factIndex=0;
  selection=rows.filter(matches);
  const n=selection.length;
  $('dates').textContent=n?date(selection[0].date)+(selection[0].date!==selection.at(-1).date?' – '+date(selection.at(-1).date):''):'Kein Zeitraum';
  $('empty').hidden=!!n;
  for(const k of ['year','group','query'])$(k).value=filters[k]||'';
  $('chips').innerHTML=Object.entries(filters).map(([k,v])=>`<button data-clear="${k}">${fields[k]}${k==='raw'?'':': '+esc(label(k,v))}${icon('x')}</button>`).join('')+(Object.keys(filters).length?'<button class="reset">Alle zurücksetzen</button>':'');
  stats();
  if(view==='overview'){atlas.update(selection);mix();timeline();insights()}
  if(view==='patterns')patterns();
  if(view==='reports')table();
}
function route(){
  view=['patterns','reports'].includes(location.hash.slice(1))?location.hash.slice(1):'overview';
  document.querySelectorAll('section').forEach(el=>el.hidden=el.id!==view);
  document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('active',el.hash==='#'+view));
  $('heading').textContent={overview:'Einsatzübersicht',patterns:'Einsatzmuster',reports:'Einsatzberichte'}[view];
  render();window.scrollTo(0,0);
}
function showTip(e,text){
  const el=$('tip');el.textContent=text;el.hidden=false;
  el.style.left=Math.max(5,Math.min(innerWidth-el.offsetWidth-8,e.clientX+14))+'px';
  el.style.top=Math.max(5,Math.min(innerHeight-el.offsetHeight-8,e.clientY+15))+'px';
}
function hideTip(){$('tip').hidden=true}
document.addEventListener('pointermove',e=>{
  const el=e.target.closest('[data-tip]');
  if(el)showTip(e,el.dataset.tip);else if(e.target!==$('map'))hideTip();
});
window.addEventListener('scroll',hideTip,true);
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-clear],.reset,[data-key],[data-group],[data-report]');if(!el)return;
  const d=el.dataset;
  if(d.clear)filterBy(d.clear,'');
  else if(d.key)filterBy(d.key,d.value);
  else if(d.group)filterBy('group',d.group);
  else if(d.report)detail(rows.find(r=>r.id===+d.report));
  else{filters={};render()}
});
for(const k of ['year','group'])$(k).onchange=e=>filterBy(k,e.target.value);
function modal(title,body){$('modalTitle').textContent=title;$('content').innerHTML=body;$('modal').showModal()}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()};
$('more').onclick=()=>{
  const keys=['from','to','year','month','day','slot','group','band','category','subtype','code','alert','place','vehicles','orgs','query'];
  modal('Einsätze filtern',`<form class="form">${keys.map(k=>`<label class="${['orgs','query'].includes(k)?'full':''}">${fields[k]}${['from','to','query'].includes(k)?`<input name="${k}" type="${k==='query'?'search':'date'}">`:`<select name="${k}">${options(k,'Alle')}</select>`}</label>`).join('')}
  <label class="full check"><input type="checkbox" name="raw" value="yes">Die zwei verdächtigen Dauern aus 2022 in Berechnungen einbeziehen</label>
  <button type="button" id="clearForm">Alle zurücksetzen</button><button class="apply">Filter anwenden</button></form>`);
  const form=$('content').querySelector('form');
  for(const k of keys)form.elements[k].value=filters[k]||'';
  form.elements.raw.checked=!!filters.raw;
  $('clearForm').onclick=()=>{filters={};$('modal').close();render()};
  form.onsubmit=e=>{
    e.preventDefault();const next=Object.fromEntries([...new FormData(form)].filter(([,v])=>v));
    for(const k of ['date','period','location'])if(filters[k])next[k]=filters[k];
    filters=next;$('modal').close();render();
  };
};
function durations(list){return list.filter(r=>r.duration!=null&&(filters.raw||!suspect(r))).map(r=>r.duration)}
function tally(list,k){
  const counts=new Map();
  for(const r of list)for(const v of [r[k]].flat())if(v!=null&&v!=='')counts.set(v,(counts.get(v)||0)+1);
  return [...counts].sort((a,b)=>b[1]-a[1]);
}
function metrics(list){const d=durations(list);return [list.length,d.length?sum(d)/60:null,avg(d),sum(list.map(r=>r.vehicles.length))]}
function stats(){
  const n=selection.length, d=durations(selection), m=metrics(selection);
  const groups=Array.from({length:Math.min(32,Math.max(1,n))},()=>[]);
  const start=Date.parse(selection[0]?.date),end=Date.parse(selection.at(-1)?.date);
  selection.forEach(r=>groups[Math.floor((Date.parse(r.date)-start)/(end-start+86400000)*groups.length)].push(r));
  const series=groups.map(metrics);
  const notes=['Öffentliche Berichte in dieser Auswahl.',`Summe der Einsatzdauern aus ${fmt(d.length)} Berichten. Überschneidende Einsätze zählen separat.`,`Mittlere Dauer von Alarmierung bis Ende (${fmt(d.length)} Berichte), keine Anfahrtszeit.`, 'Jedes im Bericht aufgeführte Fahrzeug zählt einmal.'];
  $('stats').innerHTML=['Einsätze gesamt','Einsatzstunden','Ø Dauer','Fahrzeugausrückungen'].map((title,i)=>{
    const values=series.map(a=>a[i]||0),max=Math.max(1,...values),min=Math.min(...values);
    const points=values.map((v,j)=>[j*120/(values.length-1||1),43-38*(v-min)/(max-min||1)]);
    const path=points.map(([x,y],j)=>`${j?'L':'M'}${x},${y}`).join(' ');
    return `<div class="stat" style="--c:${colors[i]}" data-tip="${notes[i]} Trends nutzen ${groups.length} gleich große Zeitintervalle; leere Intervalle liegen bei Null."><label><span>${icon(['siren','clock','timer','truck'][i])}</span>${title}</label>
    <strong>${m[i]==null?'—':fmt(i===2?m[i]:Math.round(m[i]))}${i===2?'<small>Min.</small>':''}</strong>
    <svg class="line" viewBox="0 0 120 52" preserveAspectRatio="none"><defs><linearGradient id="s${i}" x2="0" y2="1"><stop stop-color="var(--c)" stop-opacity=".32"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="${path} L120 52H0Z" fill="url(#s${i})"/><path d="${path}" fill="none" stroke="var(--c)" stroke-width="2" stroke-linejoin="round"/></svg></div>`;
  }).join('');
}
function mix(){
  const n=selection.length,counts=new Map(tally(selection,'group'));let offset=0;
  $('donut').innerHTML=`<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="84" stroke="#262e39" stroke-width="25" fill="none"/>`+types.map((t,i)=>{
    const a=counts.get(t)||0;if(!a)return '';
    const size=100*a/n,gap=size===100?0:Math.min(.6,size*.2);
    const segment=`<circle data-group="${t}" data-tip="${t} · ${fmt(a)} (${pct(a,n)})" cx="100" cy="100" r="84" fill="none" stroke="${colors[i]}" stroke-width="26" pathLength="100" stroke-dasharray="${size-gap} 100" stroke-dashoffset="${-offset-gap/2}"/>`;
    offset+=size;return segment;
  }).join('')+`</svg><div class="center"><strong>${fmt(n)}</strong>Einsätze</div>`;
  $('legend').innerHTML=types.map((t,i)=>`<button data-group="${t}"><em style="--c:${colors[i]}"></em><span>${t}</span><strong>${fmt(counts.get(t)||0)}</strong><span>${pct(counts.get(t)||0,n)}</span></button>`).join('');
}
function timeline(){
  const key=monthly?'period':'year';
  const periods=monthly?years.flatMap(y=>months.map((_,i)=>y+'-'+pad(i+1))).filter(t=>t>=rows[0].period&&t<=rows.at(-1).period):years;
  const values=periods.map(t=>selection.filter(r=>r[key]===t));
  const max=Math.max(1,...values.map(a=>a.length)),step=Math.ceil(max/4/(max>60?10:1))*(max>60?10:1);
  $('timeline').classList.toggle('dense',monthly);
  $('timeline').innerHTML=Array.from({length:5},(_,i)=>`<div class="tick" style="bottom:${i*25}%"><small>${i*step}</small></div>`).join('')+values.map((list,i)=>{
    const stats=new Map(tally(list,'group')),v=periods[i],desc=`${v} · ${list.length} Einsätze`;
    return `<button class="barCol" data-key="${key}" data-value="${v}" aria-label="${desc}" data-tip="${desc}\n${[...stats].map(([t,n])=>t+': '+n).join('\n')}" ${list.length?'':'disabled'}>${types.map((t,j)=>stats.has(t)?`<i style="height:${stats.get(t)*25/step}%;background:${colors[j]}"></i>`:'').join('')}<small>${!monthly?v:v.endsWith('-01')?v.slice(0,4):''}</small></button>`;
  }).join('');
  $('timeNote').textContent='Balken auswählen, um zu filtern. Daten beginnen im November 2015 und enden am 24. Dezember 2026.';
  $('play').disabled=!selection.length;
}
function stop(){clearInterval(timer);timer=null;$('play').innerHTML=icon('play');$('play').ariaLabel=$('play').title='Verlauf abspielen'}
$('play').onclick=()=>{
  if(timer){render();return}
  const k=monthly?'period':'year',steps=[...new Set(selection.map(r=>r[k]))];frame=0;
  $('play').innerHTML=icon('stop');$('play').ariaLabel=$('play').title='Wiedergabe stoppen';
  function advance(){
    if(frame===steps.length){render();return}
    const v=steps[frame++],list=selection.filter(r=>r[k]===v);
    atlas.update(list);$('timeNote').textContent=`Kartenwiedergabe · ${v} · ${list.length} Einsätze`;
    document.querySelectorAll('.barCol').forEach(el=>el.style.opacity=el.dataset.value===v?1:.25);
  }
  timer=setInterval(advance,monthly?650:1400);advance();
};
for(const k of ['annual','monthly'])$(k).onclick=()=>{monthly=k==='monthly';$('monthly').classList.toggle('on',monthly);$('annual').classList.toggle('on',!monthly);render()};
function insights(){
  facts=[];
  if(selection.length){
    const [dateKey,n]=tally(selection,'date')[0],busy=selection.filter(r=>r.date===dateKey),top=tally(busy,'subtype')[0];
    facts.push([`${n} ${n===1?'Einsatz':'Einsätze'} an einem Tag`,`${date(dateKey)} ${n===1?'hatte einen Einsatz':'war ein Spitzentag'} in dieser Auswahl.${top?` Häufigste Unterkategorie war „${top[0]}“ (${top[1]}).`:''}`]);
    const fire=selection.filter(r=>r.group===types[0]),falseCalls=fire.filter(r=>/falschalarm/i.test(r.subtype));
    if(fire.length)facts.push([pct(falseCalls.length,fire.length)+' Fehlalarme',`Von ${fire.length} Brandeinsätzen nennen ${falseCalls.length} ausdrücklich „Falschalarm“ in der Unterkategorie. Ein Brandeinsatz bedeutet nicht immer ein Feuer.`]);
    const night=selection.filter(r=>r.hour<6).length;
    facts.push([`${night} nach Mitternacht`,`${pct(night,selection.length)} der Alarmierungen gingen zwischen 00:00 und 05:59 Uhr ein. Der Melder kennt keine Bürozeiten.`]);
    const summer=selection.filter(r=>['Jun','Jul','Aug'].includes(r.month)).length;
    facts.push([`${pct(summer,selection.length)} im Sommer`,`${summer} ausgewählte Berichte fallen in Juni, Juli oder August. Anteil an den erfassten Einsätzen; das Archiv umfasst zwei Teiljahre.`]);
    const crew=selection.filter(r=>r.crew!=null);
    if(crew.length)facts.push([`${fmt(sum(crew.map(r=>r.crew)))} Einsatzkräfte insgesamt`,`${fmt(crew.length)} Berichte nennen die Mannschaftsstärke, im Schnitt ${fmt(avg(crew.map(r=>r.crew)))} Personen pro Einsatz. Mehrfachteilnahmen zählen jedes Mal.`]);
  }
  showFact();
}
function showFact(){
  $('back').disabled=$('next').disabled=!facts.length;
  if(!facts.length){$('fact').textContent='Keine Berichte ausgewählt.';return}
  const [title,text]=facts[factIndex];
  $('fact').innerHTML=`<strong>${esc(title)}</strong>${esc(text)}<div class="dots">${facts.map((_,i)=>`<button aria-label="Fakt ${i+1}" class="${i===factIndex?'on':''}"></button>`).join('')}</div>`;
  document.querySelectorAll('.dots button').forEach((b,i)=>b.onclick=()=>{factIndex=i;showFact()});
}
$('next').onclick=()=>{factIndex=(factIndex+1)%facts.length;showFact()};$('back').onclick=()=>{factIndex=(factIndex+facts.length-1)%facts.length;showFact()};
function patterns(){
  const matrix=days.map(day=>slots.map(slot=>selection.filter(r=>r.day===day&&r.slot===slot).length));
  const max=Math.max(...matrix.flat());
  $('heat').innerHTML=`<div class="matrix"><b></b>${slots.map(s=>`<small>${s.slice(0,2)}</small>`).join('')}${matrix.map((row,d)=>`<small>${days[d]}</small>`+row.map((n,h)=>`<button data-day="${d}" data-hour="${h}" data-tip="${days[d]} · ${slots[h]} · ${n} Einsätze" style="--c:rgba(255,92,42,${n?.12+.88*n/max:.025})" ${n?'':'disabled'}>${n||''}</button>`).join('')).join('')}</div>`;
  $('heat').querySelectorAll('button').forEach(el=>el.onclick=()=>{filters.day=days[el.dataset.day];filters.slot=slots[el.dataset.hour];render()});
  const peak=matrix.flat().indexOf(max);
  $('peak').textContent=max?`Spitzenzeit: ${days[Math.floor(peak/24)]} ${slots[peak%24]}–${pad(peak%24)}:59 Uhr (${max} Einsätze). Zelle auswählen, um Wochentag und Stunde zu filtern.`:'Keine passenden Alarmierungen.';
  const d=durations(selection).sort((a,b)=>a-b),median=d.length?avg([d[Math.floor((d.length-1)/2)],d[Math.floor(d.length/2)]]):null;
  const details=d.length?`Median ${fmt(median)} Min. · 90 % dauerten ${fmt(d[Math.ceil(.9*d.length)-1])} Min. oder weniger. Basis: ${fmt(d.length)} nutzbare Dauern. Die Balken enthalten alle erfassten Werte, auch markierte.`:'Keine nutzbaren Dauern.';
  const panels=[['month','Einsätze nach Monat',months,'Kumulierte Zahlen über die ausgewählten Jahre.'],['band','Einsatzdauer',bands,details],['subtype','Unterkategorien'],['location','Gemeldete Orte',null,'Originaler Ortstext. Schreibvarianten erscheinen separat.'],['vehicles','Fahrzeuge',null,'Berichte je Fahrzeug. Für Funkrufnamen mit der Maus überfahren.'],['orgs','Beteiligte Organisationen',null,'Ein Bericht kann mehrere Organisationen aufführen.'],['alert','Alarmierung'],['code','Einsatzart-Codes']];
  $('analysis').innerHTML=panels.map(([k,title,order,note],i)=>{
    let counts=tally(selection,k);const highest=counts[0]?.[1]||1;
    if(order){const lookup=new Map(counts);counts=order.map(v=>[v,lookup.get(v)||0])}
    return `<article><div class="top"><h2>${title}</h2><small>Berichte</small></div>${note?`<p>${note}</p>`:''}<div class="ranking">${counts.map(([v,n])=>{
      const text=label(k,v),tip=k==='vehicles'?dataset.vehicles[v].callsign:text;
      return `<button class="rank" style="--c:${colors[i%5]};--v:${n/highest*100}%" data-key="${k}" data-value="${esc(v)}" data-tip="${esc(tip)} · ${pct(n,selection.length)}" ${n?'':'disabled'}><span>${esc(text)}</span><b>${fmt(n)}</b></button>`;
    }).join('')}</div></article>`;
  }).join('');
}
const columns={date:'Alarm',title:'Bericht',group:'Typ',location:'Ort',duration:'Minuten',crew:'Kräfte'};
function table(){
  const sorted=[...selection].sort((a,b)=>{
    if(a[sort]==null||b[sort]==null)return (a[sort]==null)-(b[sort]==null);
    return direction*(sort==='date'?(a.date+a.time).localeCompare(b.date+b.time):typeof a[sort]==='number'?a[sort]-b[sort]:a[sort].localeCompare(b[sort]));
  });
  $('count').textContent=fmt(selection.length)+' Berichte';
  $('columns').innerHTML='<tr>'+Object.entries(columns).map(([k,t])=>`<th tabindex="0" data-sort="${k}">${t}${sort===k?direction===1?' ↑':' ↓':''}</th>`).join('')+'</tr>';
  $('columns').querySelectorAll('th').forEach(el=>el.onclick=()=>{const k=el.dataset.sort;direction=sort===k?-direction:1;sort=k;page=0;table()});
  $('rows').innerHTML=sorted.slice(page*20,page*20+20).map(r=>`<tr tabindex="0" data-report="${r.id}"><td>${date(r.date)}<br><small>${r.time}</small></td><td>${esc(r.title)}</td><td><em style="--c:${colors[types.indexOf(r.group)]}"></em>${r.group}</td><td>${esc(r.location)}</td><td>${r.duration??'—'}${suspect(r)?' ⚠':''}</td><td>${r.crew??'—'}</td></tr>`).join('');
  $('prev').disabled=!page;$('forward').disabled=(page+1)*20>=sorted.length;
  $('page').textContent=`${page+1} / ${Math.max(1,Math.ceil(sorted.length/20))}`;
}
$('reports').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('th,tr'))e.target.click()};
$('query').oninput=e=>{filters.query=e.target.value;if(!filters.query)delete filters.query;render()};
for(const k of ['prev','forward'])$(k).onclick=()=>{page+=k==='prev'?-1:1;table();$('reports').scrollIntoView()};
function detail(r){
  modal(r.title,`<b>${date(r.date)} · ${esc(r.location)}</b><p>${[r.category,r.subtype,r.code,r.alert].filter(Boolean).map(esc).join(' · ')}</p>
    <b>Alarm ${r.time} Uhr · Beginn ${r.start||'—'} · Ende ${r.end||'—'}</b><p>Dauer: ${r.duration==null?'unbekannt':fmt(r.duration)+' Min.'}${suspect(r)?' ⚠ Verdächtiges Enddatum':''} · Kräfte: ${r.crew??'unbekannt'} · ${esc(r.place)}</p>
    <p>${esc(r.story||'Kein Berichtstext veröffentlicht.')}</p><b>Fahrzeuge</b><p>${r.vehicles.map(id=>esc(label('vehicles',id))+' · '+esc(dataset.vehicles[id].callsign)).join('<br>')||'Keine angegeben'}</p>
    <b>Organisationen</b><p>${r.orgs.map(id=>esc(label('orgs',id))).join(', ')||'Keine angegeben'}</p><a href="${esc(r.url)}" target="_blank" rel="noopener">Originalbericht #${r.id} ↗</a>`);
}
$('export').onclick=()=>{
  const keys=['id','date','time','title','group','category','subtype','code','alert','location','place','duration','flagged_duration','crew','vehicles','orgs','url'];
  const cell=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const lines=selection.map(r=>keys.map(k=>cell(k==='flagged_duration'?suspect(r):Array.isArray(r[k])?r[k].map(v=>label(k,v)).join('; '):r[k])).join(','));
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',keys.join(',')+'\r\n',lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download=`ff-burg-${selection.length}-berichte.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('coverage').onclick=$('about').onclick=$('mixInfo').onclick=()=>modal('Über die Daten',`
  <b>FF Burg · Fehmarn, Deutschland</b><p>${fmt(rows.length)} öffentliche <a href="https://www.ff-burg.de/index.php/einsaetze/einsatzberichte.html" target="_blank">Einsatzberichte ↗</a>, erfasst am 28. Dezember 2026. Erstes und letztes Jahr sind unvollständig. Das Archiv umfasst nur veröffentlichte Berichte. Zeitangaben in Ortszeit.</p>
  <b>Kartenpositionen sind ungefähr</b><p>Einsatzkoordinaten werden nicht veröffentlicht. Markierungen gruppieren Berichte, indem der erste Ort im Ortstext den Inselortsnamen zugeordnet wird (inkl. gängiger Schreibkorrekturen). Uneindeutige Strecken, Einsätze außerhalb der Insel und nicht zugeordnete Berichte bleiben in den Gesamtzahlen enthalten. Standorte nutzen veröffentlichte Inselkoordinaten und zählen verknüpfte Berichte. Einige Standorte teilen sich Koordinaten.</p>
  <p>Höhe und Größe sind logarithmisch skaliert. Bernsteinfarben steht für 1–4, Orange für 5–50 und Rot für 51+ Einsätze. Ziehen zum Drehen in 3D oder Verschieben in 2D bzw. beim Hineinzoomen. Markierung anklicken zum Filtern. Basiskarte: <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap-Mitwirkende (ODbL)</a>, über <a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> und OpenMapTiles.</p>
  <b>Dauer und Abdeckung</b><p>Stunden und Durchschnitte basieren auf den erfassten Dauern. ${rows.filter(r=>r.duration==null).length} Berichte haben keine Dauer. Zwei mutmaßliche Enddatum-Fehler (#835 und #726) sind standardmäßig aus Dauerberechnungen ausgeschlossen und lassen sich unter Filter wieder aktivieren. Beide zählen weiterhin als Einsätze. Tabelle, Zeitintervalle und CSV zeigen stets die Originalwerte. Die Dauer misst keine Anfahrtszeit.</p>
  <b>Einsatztypen</b><p>${originals.map((v,i)=>v+' → '+types[i]).join('<br>')}<br>Sonstige → ${unique('category').filter(k=>!originals.includes(k)).join(', ')}.</p><p>Brandeinsätze enthalten Brandmeldeanlagen und Fehlalarme, die als Brandeinsatz eingestuft sind. Für die ursprüngliche Unterscheidung lassen sich Quellkategorien und Unterkategorien unter Filter nutzen.</p>`);
window.addEventListener('hashchange',route);route();
