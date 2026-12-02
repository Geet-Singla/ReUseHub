(function(){
'use strict';
var KEY='reusehub-v1';
var CATS=['Packaging','Model making','Electronics','Wood','Plastic','Craft','Other'];
var CONDS=['Like new','Good','Fair','Used'];
var ZONES=['Workshop','Lab','Studio','Hostel','Library','Other'];
var UNITS=['pieces','sheets','boards','rolls','kits','bags','boxes','kg','metres'];
var STEPS=['Listed','Reserved','Collected','Reused'];
var DAY=864e5;

var ICON={
 'Packaging':'<polygon points="20,32 60,16 100,32 100,66 60,82 20,66" fill="#5f648c"/><polyline points="20,32 60,48 100,32"/><line x1="60" y1="48" x2="60" y2="82"/><path d="M38,24 L78,40" class="a"/>',
 'Model making':'<rect x="18" y="22" width="76" height="46" rx="3" fill="#5f648c"/><rect x="26" y="30" width="76" height="46" rx="3" fill="#4b4f73"/><line x1="36" y1="44" x2="84" y2="44" class="a"/><line x1="36" y1="56" x2="70" y2="56" class="a"/>',
 'Electronics':'<path d="M14,60 C30,10 50,10 60,45 S92,80 106,30" class="a"/><path d="M14,72 C34,30 56,30 66,60 S94,70 106,48"/><circle cx="14" cy="60" r="4" fill="#ffc847" stroke="none"/><circle cx="106" cy="30" r="4" fill="#ffc847" stroke="none"/>',
 'Wood':'<rect x="14" y="20" width="92" height="14" rx="2" fill="#5f648c"/><rect x="22" y="40" width="80" height="14" rx="2" fill="#4b4f73"/><rect x="10" y="60" width="86" height="14" rx="2" fill="#5f648c"/><path d="M30,27 h18 M60,47 h22 M26,67 h20" class="a"/>',
 'Plastic':'<polygon points="22,70 38,20 100,20 84,70" fill="#5f648c"/><path d="M46,30 L40,58 M60,30 L56,48" class="a"/>',
 'Craft':'<circle cx="38" cy="46" r="20" fill="#5f648c"/><circle cx="74" cy="38" r="14" class="a"/><rect x="60" y="52" width="40" height="22" rx="3" fill="#4b4f73"/>'
};
function icon(cat){
  var body=ICON[cat]||ICON['Packaging'];
  return '<svg viewBox="0 0 120 90" fill="none" stroke="#f9f8ff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><style>.a{stroke:#ffc847}</style>'+body+'</svg>';
}

function seed(){
  var n=Date.now();
  function it(id,name,cat,qty,unit,cond,zone,loc,desc,status,days,extra){
    var o={id:id,name:name,cat:cat,qty:qty,unit:unit,cond:cond,zone:zone,loc:loc,desc:desc,photo:null,status:status,lister:'Student team (sample)',sample:true,mine:false,reservedBy:null,reuseNote:'',createdAt:n-days*DAY};
    for(var k in extra||{})o[k]=extra[k];
    return o;
  }
  return [
   it(1,'Corrugated Cardboard Sheets','Packaging',12,'sheets','Good','Workshop','Block C Workshop','Clean, flat sheets left from a packaging prototype. Good for models, mounts and backing.','Available',1),
   it(2,'Foam Board, 5 mm','Model making',6,'boards','Like new','Studio','Design Studio, Block B','Six boards left from a final-year architecture model. Clean, flat and ready for another build.','Available',2),
   it(3,'Jumper Wires + Breadboard','Electronics',1,'kits','Good','Lab','Electronics Lab','Assorted male-male and male-female jumpers with a half-size breadboard.','Reserved',3,{reservedBy:{name:'Aman',project:'Line-follower bot',note:'Can pick up after 4 pm.',mine:false}}),
   it(4,'Pine Wood Offcuts','Wood',20,'pieces','Fair','Workshop','Fabrication Lab','Mixed lengths, 15 to 40 cm. Some rough edges, sand before use.','Available',4),
   it(5,'Acrylic Sheet Scraps','Plastic',8,'pieces','Good','Hostel','Hostel 3 lounge','Clear and frosted offcuts, 3 mm thick. Edges are clean cut.','Available',5),
   it(6,'Craft Paper and Paints','Craft',1,'bags','Used','Library','Library lounge','Coloured chart paper and half-used poster paints.','Reused',9,{reservedBy:{name:'Riya',project:'Club poster backdrop',note:'',mine:false},reuseNote:'Used for the society fest poster backdrop.'}),
   it(7,'Ultrasonic Sensors (HC-SR04)','Electronics',4,'pieces','Good','Lab','Electronics Lab','Tested working. Leads included for two of them.','Available',0),
   it(8,'Hot-glue Sticks and Masking Tape','Craft',1,'boxes','Good','Studio','Design Studio, Block B','Full-size glue sticks and three rolls of masking tape.','Collected',6,{reservedBy:{name:'Kabir',project:'Mini city model',note:'',mine:false}})
  ];
}

var S={items:seed(),role:'seeker',nextId:9};
function load(){
  try{
    var raw=localStorage.getItem(KEY); if(!raw)return;
    var d=JSON.parse(raw);
    if(d&&Array.isArray(d.items)&&d.items.length){S.items=d.items;S.nextId=d.nextId||S.nextId;S.role=d.role==='lister'?'lister':'seeker';}
  }catch(e){}
}
function save(){ try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){} }

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function byId(id){for(var i=0;i<S.items.length;i++)if(S.items[i].id===id)return S.items[i];return null;}
function ago(ts){var d=Math.floor((Date.now()-ts)/DAY);return d<=0?'today':d===1?'yesterday':d+' days ago';}
function chipCls(st){return st==='Reserved'?'res':st==='Collected'?'col':st==='Reused'?'done':'';}
function chipLabel(st){return st==='Available'?'Available':st;}

var toastT;
function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show');},2600);}

/* ---------- components ---------- */
function thumb(it){return it.photo?'<img src="'+esc(it.photo)+'" alt="'+esc(it.name)+'">':icon(it.cat);}
function card(it){
  return '<button class="card" type="button" data-open="'+it.id+'" aria-label="Open '+esc(it.name)+'">'+
   '<div class="thumb">'+thumb(it)+'<span class="chip '+chipCls(it.status)+'">'+chipLabel(it.status)+'</span></div>'+
   '<div class="cb"><div class="cat">'+esc(it.cat)+'</div><h3>'+esc(it.name)+'</h3>'+
   '<div class="meta"><span>'+it.qty+' '+esc(it.unit)+' · '+esc(it.cond)+'</span><span>'+esc(it.loc)+'</span></div></div></button>';
}

/* ---------- views ---------- */
function vHome(){
  var total=S.items.length;
  var avail=S.items.filter(function(i){return i.status==='Available';}).length;
  var reused=S.items.filter(function(i){return i.status==='Reused';}).length;
  var recent=S.items.filter(function(i){return i.status==='Available';}).sort(function(a,b){return b.createdAt-a.createdAt;}).slice(0,4);
  var steps=[['1','List','Post what is left over with a photo, quantity and condition.'],['2','Search','Filter by material, category or pickup zone.'],['3','Check','See condition, quantity and where it sits.'],['4','Reserve','Request the material and hold it for pickup.'],['5','Collect and reuse','Pick it up, then log what you built with it.']];
  return '<section class="hero"><div>'+
   '<p class="eyebrow">Swap it. Build it. Reuse it.</p>'+
   '<h1>Your leftovers are someone\'s <em>next build.</em></h1>'+
   '<p class="lede">List what your project did not use. Find what your next one needs. ReUseHub keeps usable materials in circulation across the campus.</p>'+
   '<div class="cta"><a class="btn" href="#browse">Browse materials</a><a class="btn ghost" href="#list">List your leftovers</a></div></div>'+
   '<div class="panel"><p class="eyebrow">The loop</p>'+
   '<div class="loop-row"><div class="node"><small>From</small><span>Project A</span></div><span class="arrow" aria-hidden="true">→</span><div class="node hub"><small>Through</small><span>ReUseHub</span></div><span class="arrow" aria-hidden="true">→</span><div class="node"><small>To</small><span>Project B</span></div></div>'+
   '<p class="loop-note">Buy, use, list, reuse. Instead of buy, use, store, dispose.</p>'+
   '<div class="stats"><div><b>'+total+'</b><small>Materials listed</small></div><div><b>'+avail+'</b><small>Available now</small></div><div><b>'+reused+'</b><small>Reused (sample data)</small></div></div></div></section>'+
   '<section class="sec"><div class="sec-h"><div><p class="eyebrow">Fresh on the shelf</p><h2>Recently listed</h2></div><a class="btn ghost sm" href="#browse">View all →</a></div>'+
   (recent.length?'<div class="grid g4">'+recent.map(card).join('')+'</div>':'<div class="empty"><h3>The shelf is empty</h3><p>Be the first to list something.</p></div>')+'</section>'+
   '<section class="sec"><div class="sec-h"><div><p class="eyebrow">How it works</p><h2>Five steps from leftover to reused</h2></div></div>'+
   '<div class="steps">'+steps.map(function(s){return '<div class="step"><div class="n" aria-hidden="true">'+s[0]+'</div><h3>'+s[1]+'</h3><p>'+s[2]+'</p></div>';}).join('')+'</div></section>';
}

var BF={q:'',cat:'All',avail:[],cond:[],zone:[],sort:'new'};
function filtered(){
  var q=BF.q.trim().toLowerCase();
  var r=S.items.filter(function(i){
    if(BF.cat!=='All'&&i.cat!==BF.cat)return false;
    if(BF.avail.length&&BF.avail.indexOf(i.status)<0)return false;
    if(BF.cond.length&&BF.cond.indexOf(i.cond)<0)return false;
    if(BF.zone.length&&BF.zone.indexOf(i.zone)<0)return false;
    if(q){var h=(i.name+' '+i.cat+' '+i.loc+' '+i.zone+' '+i.desc).toLowerCase();if(h.indexOf(q)<0)return false;}
    return true;
  });
  r.sort(function(a,b){return BF.sort==='qty'?b.qty-a.qty:BF.sort==='name'?a.name.localeCompare(b.name):b.createdAt-a.createdAt;});
  return r;
}
function opts(name,list,sel){
  return list.map(function(x){return '<label class="opt"><input type="checkbox" data-f="'+name+'" value="'+esc(x)+'"'+(sel.indexOf(x)>=0?' checked':'')+'>'+esc(x)+'</label>';}).join('');
}
function vBrowse(){
  return '<section class="bhead"><p class="eyebrow">The shelf</p><h2 style="font-size:clamp(32px,5vw,44px)">Browse materials</h2>'+
   '<form class="search" id="searchForm" role="search"><label class="sr" for="q">Search materials</label><input id="q" type="search" placeholder="Search cardboard, wires, foam board…" value="'+esc(BF.q)+'" autocomplete="off"><button class="btn" type="submit">Search</button></form>'+
   '<div class="chips" role="group" aria-label="Category">'+['All'].concat(CATS).map(function(c){return '<button type="button" class="fc" data-cat="'+esc(c)+'" aria-pressed="'+(BF.cat===c)+'">'+esc(c)+'</button>';}).join('')+'</div></section>'+
   '<div class="layout"><aside class="side" aria-label="Filters">'+
   '<fieldset><legend>Availability</legend>'+opts('avail',['Available','Reserved','Collected','Reused'],BF.avail)+'</fieldset>'+
   '<fieldset><legend>Condition</legend>'+opts('cond',CONDS,BF.cond)+'</fieldset>'+
   '<fieldset><legend>Pickup zone</legend>'+opts('zone',ZONES,BF.zone)+'</fieldset>'+
   '<button class="btn ghost sm" type="button" id="clearF">Clear filters</button></aside>'+
   '<div><div class="toolbar"><span id="count" aria-live="polite"></span><label>Sort <select id="sort"><option value="new">Newest</option><option value="qty">Largest quantity</option><option value="name">Name A to Z</option></select></label></div><div id="results"></div></div></div>';
}
function paintResults(){
  var r=filtered();
  $('#count').textContent=r.length+(r.length===1?' listing':' listings');
  $('#results').innerHTML=r.length?'<div class="grid g3">'+r.map(card).join('')+'</div>':
   '<div class="empty"><h3>Nothing matches yet</h3><p>Try a different word or clear the filters. Need something nobody has listed? Ask on your project group and list it here when someone finds it.</p><p><button class="btn ghost sm" type="button" data-act="clear">Clear filters</button></p></div>';
  $('#sort').value=BF.sort;
}

function trackHtml(it){
  var idx={Available:0,Reserved:1,Collected:2,Reused:3}[it.status];
  return '<div class="panel track"><p class="eyebrow">Collection status</p><div class="tr">'+STEPS.map(function(s,i){return '<div class="tp'+(i<=idx?' on':'')+'"><i></i>'+s+'</div>';}).join('')+'</div></div>';
}
function hintSwitch(msg,role){return '<div class="hint"><span>'+msg+'</span><button class="btn ghost sm" type="button" data-setrole="'+role+'">Switch to '+(role==='seeker'?'Seeker':'Lister')+'</button></div>';}
function actions(it){
  var h='';
  if(it.status==='Available'){
    if(S.role==='seeker'){
      h+='<form class="form panel" id="reserveForm" data-id="'+it.id+'" novalidate><p class="eyebrow">Reserve this material</p>'+
        '<div class="row2"><div class="field"><label for="rn">Your name</label><input id="rn" type="text" autocomplete="name"><div class="err" id="rnE"></div></div>'+
        '<div class="field"><label for="rp">Project or team</label><input id="rp" type="text"><div class="err" id="rpE"></div></div></div>'+
        '<div class="field"><label for="rm">Message to the lister (optional)</label><input id="rm" type="text" placeholder="When can you collect?"></div>'+
        '<div><button class="btn" type="submit">Reserve this material</button></div></form>';
    }else{
      h+=hintSwitch('You are acting as a Lister. Reserving is a Seeker action.','seeker');
      if(it.mine)h+='<div><button class="btn danger sm" type="button" data-act="remove" data-id="'+it.id+'">Remove my listing</button></div>';
    }
  }else if(it.status==='Reserved'){
    h+='<div class="note"><b>Reserved by '+esc(it.reservedBy.name)+'</b> for <i>'+esc(it.reservedBy.project)+'</i>.'+(it.reservedBy.note?' “'+esc(it.reservedBy.note)+'”':'')+'</div>';
    if(S.role==='lister')h+='<div><button class="btn" type="button" data-act="collect" data-id="'+it.id+'">Confirm collected</button></div>';
    else h+=hintSwitch('Only the lister confirms the handover.','lister');
    if(S.role==='seeker'&&(it.reservedBy.mine||true))h+='<div><button class="btn ghost sm" type="button" data-act="cancel" data-id="'+it.id+'">Cancel reservation</button></div>';
  }else if(it.status==='Collected'){
    h+='<div class="note">Handed over to <b>'+esc(it.reservedBy.name)+'</b>. Last step: log what it became.</div>';
    if(S.role==='seeker')h+='<form class="form panel" id="reuseForm" data-id="'+it.id+'" novalidate><div class="field"><label for="ru">What did you build with it?</label><textarea id="ru" placeholder="Used the boards for our site model."></textarea><div class="err" id="ruE"></div></div><div><button class="btn" type="submit">Mark as reused</button></div></form>';
    else h+=hintSwitch('The Seeker marks the material as reused.','seeker');
  }else{
    h+='<div class="note"><b>Reused.</b> '+(esc(it.reuseNote)||'This material found a second project.')+'</div>';
  }
  return h;
}
function vDetail(id){
  var it=byId(id);
  if(!it)return '<div class="empty" style="margin:40px 0"><h3>That listing is gone</h3><p><a class="btn sm" href="#browse">Back to browse</a></p></div>';
  return '<div class="crumb"><a href="#browse">Browse</a> / '+esc(it.cat)+' / '+esc(it.name)+'</div>'+
   '<div class="dgrid"><div><div class="big">'+thumb(it)+'<span class="chip '+chipCls(it.status)+'">'+chipLabel(it.status)+'</span></div></div>'+
   '<div class="dh"><p class="eyebrow">'+esc(it.cat)+'</p><h1>'+esc(it.name)+'</h1><p class="lede" style="margin:0">'+esc(it.desc||'No description added.')+'</p>'+
   '<table><tbody><tr><th scope="row">Quantity</th><td>'+it.qty+' '+esc(it.unit)+'</td></tr><tr><th scope="row">Condition</th><td>'+esc(it.cond)+'</td></tr><tr><th scope="row">Pickup spot</th><td>'+esc(it.loc)+' <span style="color:var(--muted)">('+esc(it.zone)+')</span></td></tr><tr><th scope="row">Listed</th><td>'+ago(it.createdAt)+' by '+esc(it.lister)+'</td></tr></tbody></table>'+
   trackHtml(it)+'<div class="act" id="actions">'+actions(it)+'</div></div></div>';
}

function fieldBad(id,msg){var f=$('#'+id).closest('.field');f.classList.add('bad');$('#'+id+'E')&&($('#'+id+'E').textContent=msg);}
function clearBad(form){$$('.field',form).forEach(function(f){f.classList.remove('bad');var e=$('.err',f);if(e)e.textContent='';});}

var pendingPhoto=null;
function vList(){
  pendingPhoto=null;
  function sel(id,list,ph){return '<select id="'+id+'"><option value="">'+ph+'</option>'+list.map(function(x){return '<option>'+esc(x)+'</option>';}).join('')+'</select>';}
  return '<section class="bhead"><p class="eyebrow">Post a leftover</p><h2 style="font-size:clamp(32px,5vw,44px)">List material</h2><p class="lede" style="margin-bottom:0">Add what is left from your project so another team can find it before buying new.</p></section>'+
  '<form class="form" id="listForm" novalidate style="padding-bottom:48px">'+
   '<div class="field"><label for="ln">Material name</label><input id="ln" type="text" placeholder="e.g. Foam board, 5 mm"><div class="err" id="lnE"></div></div>'+
   '<div class="row2"><div class="field"><label for="lc">Category</label>'+sel('lc',CATS,'Choose a category')+'<div class="err" id="lcE"></div></div>'+
   '<div class="field"><label for="ld">Condition</label>'+sel('ld',CONDS,'Choose a condition')+'<div class="err" id="ldE"></div></div></div>'+
   '<div class="row2"><div class="field"><label for="lq">Quantity</label><input id="lq" type="number" min="1" step="1" inputmode="numeric"><div class="err" id="lqE"></div></div>'+
   '<div class="field"><label for="lu">Unit</label><select id="lu">'+UNITS.map(function(u){return '<option>'+u+'</option>';}).join('')+'</select></div></div>'+
   '<div class="row2"><div class="field"><label for="lz">Pickup zone</label>'+sel('lz',ZONES,'Choose a zone')+'<div class="err" id="lzE"></div></div>'+
   '<div class="field"><label for="ll">Pickup spot</label><input id="ll" type="text" placeholder="e.g. Block C Workshop"><div class="err" id="llE"></div></div></div>'+
   '<div class="field"><label for="lx">Description</label><textarea id="lx" placeholder="Size, what it was used for, anything to know before reuse."></textarea></div>'+
   '<div class="field"><label for="lp">Photo (optional)</label><input id="lp" type="file" accept="image/*"><div class="help">A clear photo helps others judge condition. Photos stay in your browser in this prototype.</div><div id="pp"></div></div>'+
   '<div><button class="btn" type="submit">Add to the shelf</button></div></form>';
}
function resizePhoto(file){
  return new Promise(function(res,rej){
    var fr=new FileReader();
    fr.onerror=function(){rej();};
    fr.onload=function(){
      var img=new Image();
      img.onerror=function(){rej();};
      img.onload=function(){
        var m=640,s=Math.min(1,m/Math.max(img.width,img.height));
        var c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        res(c.toDataURL('image/jpeg',.78));
      };
      img.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
}

var RT='reserved';
function rrow(it,tag){
  var next={Available:'Waiting for a seeker.',Reserved:'Waiting for the lister to confirm handover.',Collected:'Collected. Log what you built to close the loop.',Reused:'Reused. Loop closed.'}[it.status];
  return '<div class="lrow"><div class="t">'+(it.photo?'<img src="'+esc(it.photo)+'" alt="">':icon(it.cat))+'</div><div><h3>'+esc(it.name)+' <span class="chip inline '+chipCls(it.status)+'">'+chipLabel(it.status)+'</span></h3><p>'+esc(next)+'</p></div><a class="btn ghost sm" href="#item-'+it.id+'">Open</a></div>';
}
function vRes(){
  var mine=S.items.filter(function(i){return i.reservedBy&&i.reservedBy.mine;});
  var listed=S.items.filter(function(i){return i.mine;});
  var rows=RT==='reserved'?mine:listed;
  return '<section class="bhead"><p class="eyebrow">Your activity</p><h2 style="font-size:clamp(32px,5vw,44px)">My reservations</h2></section>'+
   '<div class="tabs" role="group" aria-label="View"><button class="fc" type="button" data-tab="reserved" aria-pressed="'+(RT==='reserved')+'">Reserved by me ('+mine.length+')</button><button class="fc" type="button" data-tab="listed" aria-pressed="'+(RT==='listed')+'">Listed by me ('+listed.length+')</button></div>'+
   '<div style="padding-bottom:48px">'+(rows.length?'<div class="list">'+rows.map(rrow).join('')+'</div>':
   '<div class="empty"><h3>'+(RT==='reserved'?'Nothing reserved yet':'You have not listed anything yet')+'</h3><p>'+(RT==='reserved'?'Find a material on the shelf and reserve it. It will show up here.':'Post leftovers from your last project so another team can use them.')+'</p><p><a class="btn sm" href="'+(RT==='reserved'?'#browse':'#list')+'">'+(RT==='reserved'?'Browse materials':'List material')+'</a></p></div>')+'</div>';
}

function vAbout(){
  return '<section class="bhead"><p class="eyebrow">About ReUseHub</p><h2 style="font-size:clamp(32px,5vw,44px)">Leftover materials, back in use</h2>'+
  '<p class="lede">Students buy materials for academic projects, then store, forget or throw away what is left. Meanwhile another team buys the same things. ReUseHub is a campus platform where students list, search, reserve and collect reusable project materials.</p></section>'+
  '<div class="cols" style="padding-bottom:28px">'+
  '<div class="panel"><h3>What this prototype does</h3><ul><li>List a material with quantity, condition, zone and photo</li><li>Search and filter the shelf</li><li>Reserve, confirm collection and log reuse</li><li>Track every item from Listed to Reused</li></ul></div>'+
  '<div class="panel"><h3>What it does not do yet</h3><ul><li>No real login or student verification</li><li>Data lives in your browser only</li><li>No messaging or notifications</li><li>All starting listings are sample data</li></ul></div>'+
  '<div class="panel"><h3>Why it matters</h3><p>Primary link: SDG 12, Responsible Consumption and Production. Also SDG 11 Sustainable Cities and Communities and SDG 13 Climate Action. Impact is expected, not yet measured.</p></div></div>'+
  '<div class="panel" style="margin-bottom:48px"><h3 style="font-size:20px;margin-bottom:8px">The open question</h3><p style="color:var(--muted);margin:0">A listing is not a reuse. That is why the last step asks the seeker to say what they built. It lets us measure materials actually reused, not just listed.</p></div>'+
  '<p style="padding-bottom:48px;color:var(--muted)">Built by Team CODENOVA for the Technology and Sustainability project.</p>';
}

/* ---------- router ---------- */
var main=$('#main');
function route(){
  var h=(location.hash||'#home').slice(1);
  var name=h,arg=null,m=/^item-(\d+)$/.exec(h);
  if(m){name='item';arg=parseInt(m[1],10);}
  var html;
  if(name==='browse')html=vBrowse();
  else if(name==='list')html=vList();
  else if(name==='reservations')html=vRes();
  else if(name==='about')html=vAbout();
  else if(name==='item')html=vDetail(arg);
  else{name='home';html=vHome();}
  main.innerHTML=html;
  if(name==='browse')paintResults();
  var nav=name==='item'?'browse':name;
  $$('[data-nav]').forEach(function(a){if(a.getAttribute('data-nav')===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  $('#navbox').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');
  document.title=({home:'ReUseHub',browse:'Browse · ReUseHub',list:'List material · ReUseHub',reservations:'My reservations · ReUseHub',about:'About · ReUseHub',item:'Material · ReUseHub'})[name];
  window.scrollTo(0,0);
}
function go(h){if(location.hash==='#'+h)route();else location.hash=h;}
function setRole(r){S.role=r;save();$$('[data-role]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-role')===r);});}
function rerender(){var y=window.scrollY;route();window.scrollTo(0,y);}

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('button,a,[data-open]');if(!t)return;
  if(t.hasAttribute('data-open')){go('item-'+t.getAttribute('data-open'));return;}
  if(t.id==='logo'){go('home');return;}
  if(t.id==='menuBtn'){var o=$('#navbox').classList.toggle('open');t.setAttribute('aria-expanded',o);return;}
  if(t.hasAttribute('data-role')){setRole(t.getAttribute('data-role'));if(/^#item-/.test(location.hash))rerender();return;}
  if(t.hasAttribute('data-setrole')){setRole(t.getAttribute('data-setrole'));rerender();return;}
  if(t.hasAttribute('data-cat')){BF.cat=t.getAttribute('data-cat');$$('[data-cat]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-cat')===BF.cat);});paintResults();return;}
  if(t.id==='clearF'||t.getAttribute('data-act')==='clear'){BF={q:'',cat:'All',avail:[],cond:[],zone:[],sort:BF.sort};route();return;}
  if(t.hasAttribute('data-tab')){RT=t.getAttribute('data-tab');rerender();return;}
  if(t.id==='resetBtn'){S.items=seed();S.nextId=9;save();toast('Demo data reset');route();return;}
  var act=t.getAttribute('data-act'),id=parseInt(t.getAttribute('data-id'),10),it=byId(id);
  if(act&&it){
    if(act==='collect'){it.status='Collected';save();toast('Handover confirmed');rerender();}
    if(act==='cancel'){it.status='Available';it.reservedBy=null;save();toast('Reservation cancelled');rerender();}
    if(act==='remove'){S.items=S.items.filter(function(x){return x.id!==id;});save();toast('Listing removed');go('browse');}
  }
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.hasAttribute('data-f')){var k=t.getAttribute('data-f'),a=BF[k],v=t.value,i=a.indexOf(v);if(t.checked&&i<0)a.push(v);if(!t.checked&&i>=0)a.splice(i,1);paintResults();}
  if(t.id==='sort'){BF.sort=t.value;paintResults();}
  if(t.id==='lp'&&t.files&&t.files[0]){
    resizePhoto(t.files[0]).then(function(d){pendingPhoto=d;$('#pp').innerHTML='<img class="photo-prev" src="'+d+'" alt="Photo preview">';}).catch(function(){pendingPhoto=null;$('#pp').innerHTML='<div class="err" style="color:var(--danger);font-size:13px">That file could not be read as an image.</div>';});
  }
});
document.addEventListener('submit',function(e){
  var f=e.target;e.preventDefault();
  if(f.id==='searchForm'){BF.q=$('#q').value;paintResults();return;}
  if(f.id==='reserveForm'){
    clearBad(f);var n=$('#rn').value.trim(),p=$('#rp').value.trim(),ok=true;
    if(!n){fieldBad('rn','Enter your name so the lister knows who is coming.');ok=false;}
    if(!p){fieldBad('rp','Enter the project or team this is for.');ok=false;}
    if(!ok)return;
    var it=byId(parseInt(f.getAttribute('data-id'),10));if(!it||it.status!=='Available')return;
    it.status='Reserved';it.reservedBy={name:n,project:p,note:$('#rm').value.trim(),mine:true};save();toast('Reserved. Collect it from '+it.loc);rerender();return;
  }
  if(f.id==='reuseForm'){
    clearBad(f);var u=$('#ru').value.trim();
    if(!u){fieldBad('ru','Add a line about what you built.');return;}
    var it2=byId(parseInt(f.getAttribute('data-id'),10));if(!it2)return;
    it2.status='Reused';it2.reuseNote=u;save();toast('Marked as reused. Loop closed!');rerender();return;
  }
  if(f.id==='listForm'){
    clearBad(f);var ok2=true;
    var name=$('#ln').value.trim(),cat=$('#lc').value,cond=$('#ld').value,qty=parseInt($('#lq').value,10),zone=$('#lz').value,loc=$('#ll').value.trim();
    if(!name){fieldBad('ln','Give the material a name.');ok2=false;}
    if(!cat){fieldBad('lc','Choose a category.');ok2=false;}
    if(!cond){fieldBad('ld','Choose a condition.');ok2=false;}
    if(!(qty>0)){fieldBad('lq','Enter a quantity of 1 or more.');ok2=false;}
    if(!zone){fieldBad('lz','Choose a pickup zone.');ok2=false;}
    if(!loc){fieldBad('ll','Say where it can be collected.');ok2=false;}
    if(!ok2){var b=$('.bad input,.bad select',f);if(b)b.focus();return;}
    var item={id:S.nextId++,name:name,cat:cat,qty:qty,unit:$('#lu').value,cond:cond,zone:zone,loc:loc,desc:$('#lx').value.trim(),photo:pendingPhoto,status:'Available',lister:'You',sample:false,mine:true,reservedBy:null,reuseNote:'',createdAt:Date.now()};
    S.items.unshift(item);save();toast('Listed. It is on the shelf now.');go('item-'+item.id);
  }
});
window.addEventListener('hashchange',route);

/* welcome modal */
var W=$('#welcome'),pick='lister',lastFocus=null;
function openW(){lastFocus=document.activeElement;W.hidden=false;$('[data-pick="'+pick+'"]').focus();}
function closeW(){W.hidden=true;if(lastFocus&&lastFocus.focus)try{lastFocus.focus();}catch(e){}}
W.addEventListener('click',function(e){
  var p=e.target.closest('[data-pick]');
  if(p){pick=p.getAttribute('data-pick');$$('[data-pick]',W).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pick')===pick);});return;}
  if(e.target===W||e.target.id==='wClose'||e.target.id==='wSkip')closeW();
  if(e.target.id==='wGo'){setRole(pick);closeW();go(pick==='lister'?'list':'browse');}
});
document.addEventListener('keydown',function(e){
  if(W.hidden)return;
  if(e.key==='Escape'){closeW();return;}
  if(e.key==='Tab'){
    var f=$$('button',W).filter(function(b){return b.offsetParent!==null;});
    if(!f.length)return;var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
});

load();setRole(S.role);route();openW();
})();
