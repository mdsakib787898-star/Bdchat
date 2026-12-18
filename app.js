(function(){
var CFG=window.KOTHA_CONFIG||{};
var AREAS=['ধানমন্ডি','উত্তরা','মিরপুর','গুলশান','মোহাম্মদপুর','বনানী','বাড্ডা','মতিঝিল','অন্য এলাকা'];
var AREA_EN={'ধানমন্ডি':'Dhanmondi','উত্তরা':'Uttara','মিরপুর':'Mirpur','গুলশান':'Gulshan','মোহাম্মদপুর':'Mohammadpur','বনানী':'Banani','বাড্ডা':'Badda','মতিঝিল':'Motijheel','অন্য এলাকা':'Other area'};
function areaEn(a){return AREA_EN[a]||a||''}
var INTS=['বই পড়া','ভ্রমণ','রান্না','ক্রিকেট','গান','সিনেমা','ফটোগ্রাফি','ফুটবল'];
var REASONS=['ভুয়া প্রোফাইল মনে হচ্ছে','হয়রানি বা বিরক্ত করছে','অশালীন ছবি বা কথা','প্রতারণা বা টাকা চাইছে','অন্য কারণ'];
var GF=CFG.girlsFirst===true;
var S={pv:null,pvShared:{},fr:[],all:[],step:'boot',phone:'',uid:null,me:null,tab:'find',f:{min:18,max:60,area:'',int:''},open:null,chats:{},msgs:[],msgsFor:null,found:[],foundLoaded:false,blocked:{},likes:{},users:{}};
var app=document.getElementById('app');
var rec=null,au=null,auId=null,chFr=null;
var sb,chChats=null,msgCh=null,sig={},chT=null;
var READ={};
try{READ=JSON.parse(localStorage.getItem('kotha_read')||'{}')}catch(e){}

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
function en(s){return String(s).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)})}
function hue(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%360;return h}
var IC={
 img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/></svg>',
 thumb:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 10h4v11H2zM8 10l4-7c1.6 0 2.6 1.2 2.2 2.8L13.600 9H20a2 2 0 0 1 2 2.400l-1.500 8A2 2 0 0 1 18.500 21H8z"/></svg>',
 edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 4.8a3.5 3.5 0 0 1 0 6.4M18 14.3c2.2.7 3.5 2.6 3.5 5.7"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 6-3v10l-6-3z"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 11-9 9a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4 4l-9 9a1 1 0 0 1-2-2l8-8"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 11 21 3l-8 18-2-8z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
};
function clock(s){return bn(Math.floor(s/60))+':'+bn(('0'+(s%60)).slice(-2))}
function illus(p){
  var h=hue(p.id),sk=['#F1C9A5','#E0A97F','#C68A5E','#A86F47'][h%4],hc=['#1B1412','#2B1D15','#3A2A1E','#111111'][(h>>2)%4],sh='hsl('+((h*7)%360)+' 45% 42%)',bg='hsl('+h+' 45% 88%)',f=p.g==='f';
  var s='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="64" height="64" fill="'+bg+'"/>';
  if(f)s+='<path d="M16 42c-2-20 6-29 16-29s18 9 16 29c0 6-4 10-8 10H24c-4 0-8-4-8-10z" fill="'+hc+'"/>';
  s+='<path d="M8 64c0-12 9-18 24-18s24 6 24 18z" fill="'+sh+'"/><rect x="28" y="38" width="8" height="10" rx="3" fill="'+sk+'"/><ellipse cx="32" cy="28" rx="11" ry="13" fill="'+sk+'"/>';
  s+=f?'<path d="M20 27c0-10 5-15 12-15s12 5 12 15c-3-6-7-9-12-9s-9 3-12 9z" fill="'+hc+'"/>':'<path d="M20.5 26c-1-10 4-15 11.5-15s12.5 5 11.5 15c-2-5-5-8-11.5-8s-9.5 3-11.5 8z" fill="'+hc+'"/>';
  s+='<circle cx="28" cy="29" r="1.3" fill="#2a1d16"/><circle cx="36" cy="29" r="1.3" fill="#2a1d16"/><path d="M28.5 34c2 2 5 2 7 0" stroke="#7a3b2e" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
  return s;
}
function avatar(p,cls){return '<div class="av '+(cls||'')+'" aria-hidden="true">'+(p.photo?'<img src="'+esc(p.photo)+'" alt="">':illus(p))+'</div>'}
function resizeImg(file,max){return new Promise(function(res,rej){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var r=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?res(b):rej({message:'ছবি পড়া যায়নি।'})},'image/jpeg',0.82)};img.onerror=function(){rej({message:'ছবিটি খোলা যায়নি।'})};img.src=u})}
function uid2(){return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)}
function uploadImg(file,max,name){
  return resizeImg(file,max).then(function(b){var path=S.uid+'/'+name+'.jpg';return q(sb.storage.from('avatars').upload(path,b,{upsert:true,contentType:'image/jpeg'})).then(function(){return sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now()})});
}
function uploadPhoto(file){return uploadImg(file,400,'avatar')}
function uploadMedia(chat,blob,ext,ct){
  var path=chat+'/'+uid2()+'.'+ext;
  return q(sb.storage.from('chat-media').upload(path,blob,{contentType:ct})).then(function(){return sb.storage.from('chat-media').getPublicUrl(path).data.publicUrl});
}
function changePhoto(f){
  if(f.size>15*1024*1024){toast('ছবি অনেক বড়।');return}
  toast('ছবি আপলোড হচ্ছে…');
  uploadPhoto(f).then(function(url){return q(sb.from('profiles').update({photo:url}).eq('id',S.uid)).then(function(){S.me.photo=url;S.users[S.uid]=Object.assign({id:S.uid},S.me);render();toast('প্রোফাইল ছবি বদলানো হয়েছে')})}).catch(fail);
}
function changeCover(f){
  if(f.size>15*1024*1024){toast('ছবি অনেক বড়।');return}
  toast('ব্যাকগ্রাউন্ড ছবি আপলোড হচ্ছে…');
  uploadImg(f,1200,'cover').then(function(url){return q(sb.from('profiles').update({cover:url}).eq('id',S.uid)).then(function(){S.me.cover=url;S.users[S.uid]=Object.assign({id:S.uid},S.me);render();toast('ব্যাকগ্রাউন্ড ছবি বদলানো হয়েছে')})}).catch(fail);
}
function toast(t){var el=document.getElementById('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){el.hidden=true},3500)}
function serr(e){
  var m=(e&&e.message)||'',c=(e&&e.code)||'';
  if(/anonymous/i.test(m)&&/disabled|not enabled/i.test(m))return 'Supabase-এ "Allow anonymous sign-ins" চালু করা হয়নি। SETUP.txt-এর ধাপ ২ দেখুন।';
  if(c==='42501'||/row-level security|permission denied/i.test(m))return 'অনুমতি নেই। schema.sql ঠিকমতো চালানো হয়েছে কিনা দেখুন।';
  if(/failed to fetch|networkerror|network request/i.test(m))return 'ইন্টারনেট সংযোগ নেই।';
  if(/bucket not found/i.test(m))return 'ছবি রাখার জায়গা তৈরি হয়নি। update.sql চালানো হয়েছে কিনা দেখুন।';
  if(/friend_requests/.test(m)&&/schema cache|does not exist/i.test(m))return 'বন্ধুর অনুরোধের টেবিল এখনো তৈরি হয়নি। Supabase-এ update2.sql চালান।';
  if(/Could not find the '(photo|cover|kind|media_url|duration)' column|column .*(photo|cover|kind|media_url|duration).* does not exist/i.test(m))return 'ডাটাবেস আপডেট বাকি আছে। Supabase-এ update.sql ও update2.sql চালান।';
  if(c==='23505')return 'এটা আগে থেকেই আছে।';
  return m||'কিছু একটা ভুল হয়েছে।';
}
function fail(e){try{console.error(e)}catch(x){}toast(serr(e))}
function q(b){return Promise.resolve(b).then(function(r){if(r&&r.error)throw r.error;return r})}
function cid(a,b){return [a,b].sort().join('_')}
function otherOf(id){var p=id.split('_');return p[0]===S.uid?p[1]:p[0]}
function ms(t){return t?new Date(t).getTime():0}
function fmt(d){try{return bn(d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}catch(e){return ''}}
function unknownUser(uid){return {id:uid,name:'ব্যবহারকারী',age:0,area:'',ints:[],bio:'',g:'m'}}
function getUser(uid){
  if(S.users[uid])return Promise.resolve(S.users[uid]);
  return q(sb.from('profiles').select('*').eq('id',uid).maybeSingle()).then(function(r){
    var u=r.data?r.data:unknownUser(uid);S.users[uid]=u;return u;
  }).catch(function(){return unknownUser(uid)});
}
var VER='<span class="ver"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5"/><path d="m4.2 7.2 2 2 3.6-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>ছবি যাচাইকৃত</span>';
var LOGO='<img class="logo" src="icon-192.png" width="40" height="40" alt="">';

/* ---------- মডাল ---------- */
function modal(html){var m=document.getElementById('modal');m.innerHTML='<div class="overlay" data-act="mclose"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="mt">'+html+'</div></div>';m.hidden=false;var f=m.querySelector('button,input');if(f)f.focus()}
function mclose(){var m=document.getElementById('modal');m.hidden=true;m.innerHTML='';m.removeAttribute('data-call')}

/* ---------- ভিউ ---------- */
var NAV=[['find','হোম','home'],['req','বন্ধু','users'],['chats','চ্যাট','chat'],['me','প্রোফাইল','user']];
function incoming(){return S.fr.filter(function(r){return r.to_id===S.uid&&r.status==='pending'&&!S.blocked[r.from_id]})}
function tabsHtml(){
  var badge={chats:unread(),req:incoming().length};
  return NAV.map(function(n){var b=badge[n[0]];return '<button class="nv" data-act="tab" data-v="'+n[0]+'"'+(S.tab===n[0]?' aria-current="page"':'')+'>'+IC[n[2]]+'<span>'+n[1]+'</span>'+(b?'<i class="nb">'+bn(b)+'</i>':'')+'</button>'}).join('');
}
function head(){return '<div class="top"><div class="brand">'+LOGO+'কথা</div></div>'}
function updTabs(){var n=document.getElementById('bnav');if(n)n.innerHTML=tabsHtml()}
function unread(){var n=0;for(var id in S.chats){var c=S.chats[id];if((c.blockedBy||[]).indexOf(S.uid)>-1)continue;if(c.lastFrom&&c.lastFrom!==S.uid&&c.lastText&&ms(c.lastAt)>(READ[S.uid+id]||0))n++}return n}
function markRead(id){var c=S.chats[id];READ[S.uid+id]=Math.max(Date.now(),c?ms(c.lastAt):0)+1;try{localStorage.setItem('kotha_read',JSON.stringify(READ))}catch(e){}updTabs()}

function render(){
  if(rec&&(S.tab!=='chats'||S.open!==rec.chat))stopRec(true);
  var full=S.step==='app'&&((S.tab==='chats'&&S.open&&window.innerWidth<=720)||!!S.pv);
  var h=full?'':head();
  if(S.step==='boot')h+='<div class="card empty">লোড হচ্ছে…</div>';
  else if(S.step==='phone')h+=phoneView();
  else if(S.step==='setup')h+=setupView();
  else if(S.pv)h+=profilePage(S.pv);
  else h+=S.tab==='find'?findView():S.tab==='chats'?chatsView():S.tab==='req'?reqView():meView();
  var nav=S.step==='app'&&!full;
  if(nav)h+='<nav class="bnav" id="bnav" aria-label="প্রধান মেনু">'+tabsHtml()+'</nav>';
  document.body.classList.toggle('hasnav',nav);document.body.classList.toggle('inchat',!!full);
  app.innerHTML=h;
  if(S.step==='app'&&!S.pv&&S.tab==='find')results();
  if(S.step==='app'&&!S.pv&&S.tab==='chats'){refreshList();ensureMsgs();thread()}
}

function phoneView(){return '<form class="card narrow" data-form="phone" novalidate><h1 class="big" style="font-size:30px">আপনার মোবাইল নম্বর দিন</h1><p class="note">শুধু নম্বর দিন, কোড বা পাসওয়ার্ড লাগবে না।</p><div class="field"><label for="ph">মোবাইল নম্বর</label><div class="row"><span class="prefix">+৮৮০</span><input class="in" id="ph" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" value="'+esc(S.phone)+'"></div><div class="err" id="e" role="alert"></div></div><button class="btn" id="go" type="submit">ঢুকুন</button></form>'}
function setupView(){
  var a=AREAS.map(function(x){return '<option>'+x+'</option>'}).join('');
  var c=INTS.map(function(x){return '<label class="chip"><input type="checkbox" name="int" value="'+x+'">'+x+'</label>'}).join('');
  return '<form class="card narrow" data-form="setup" novalidate><h1 class="big" style="font-size:30px">প্রোফাইল বানান</h1>'+
  '<div class="field"><label for="nm">নাম বা ডাকনাম</label><input class="in" id="nm" maxlength="24" autocomplete="given-name"></div>'+
  '<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="legend">আপনি</legend><div class="chips"><label class="chip"><input type="radio" name="g" value="m">ছেলে</label><label class="chip"><input type="radio" name="g" value="f">মেয়ে</label></div></fieldset>'+
  '<div class="field"><label for="ag">বয়স</label><input class="in" id="ag" type="number" min="18" max="70" inputmode="numeric" placeholder="১৮ বা তার বেশি"></div>'+
  '<div class="field"><label for="ar">এলাকা</label><select class="in" id="ar">'+a+'</select></div>'+
  '<div class="field"><label for="pf">প্রোফাইল ছবি (না দিলে ছেলে বা মেয়ের ছবি দেখাবে)</label><input class="in" id="pf" type="file" accept="image/*" style="padding:10px 14px;height:auto"></div>'+
  '<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="legend">আগ্রহ</legend><div class="chips">'+c+'</div></fieldset>'+
  '<div class="field"><label for="bi">নিজের সম্পর্কে দু-এক লাইন</label><textarea class="in" id="bi" maxlength="140"></textarea></div>'+
  '<div class="err" id="e" role="alert"></div><button class="btn" id="go" type="submit">প্রোফাইল তৈরি করুন</button></form>';
}

function findView(){
  var f=S.f;
  var ar='<option value="">সব এলাকা</option>'+AREAS.map(function(x){return '<option'+(f.area===x?' selected':'')+'>'+x+'</option>'}).join('');
  var it='<option value="">সব আগ্রহ</option>'+INTS.map(function(x){return '<option'+(f.int===x?' selected':'')+'>'+x+'</option>'}).join('');
  var rule=(GF&&S.me.g==='m')?'<p class="note" style="margin-bottom:16px">মেয়েদের নিরাপত্তার জন্য মেয়েরা আগে মেসেজ করলে তবেই কথা শুরু হয়। আপনি প্রোফাইল পছন্দ করে রাখতে পারেন।</p>':'';
  return '<div class="sec"><h1 style="font-size:30px">'+(S.me.g==='m'?'মেয়েদের প্রোফাইল':'ছেলেদের প্রোফাইল')+'</h1>'+rule+
  '<div class="filters"><div class="field"><label for="fmin">বয়স (থেকে)</label><input class="in" id="fmin" type="number" min="18" max="70" value="'+f.min+'"></div>'+
  '<div class="field"><label for="fmax">বয়স (পর্যন্ত)</label><input class="in" id="fmax" type="number" min="18" max="70" value="'+f.max+'"></div>'+
  '<div class="field"><label for="far">এলাকা</label><select class="in" id="far">'+ar+'</select></div>'+
  '<div class="field"><label for="fint">আগ্রহ</label><select class="in" id="fint">'+it+'</select></div>'+
  '<button class="btn sm ghost" data-act="refresh">নতুন করে দেখুন</button></div>'+
  '<div id="res" class="grid"></div></div>';
}
function loadFound(){
  S.foundLoaded=false;
  var want=S.me.g==='m'?'f':'m';
  q(sb.from('profiles').select('*').eq('g',want).neq('id',S.uid).limit(60)).then(function(r){
    S.found=r.data||[];S.found.forEach(function(u){S.users[u.id]=u});
    S.foundLoaded=true;if(S.step==='app'&&S.tab==='find')results();
  }).catch(function(e){S.foundLoaded=true;fail(e);if(S.tab==='find')results()});
}
function loadAll(){
  q(sb.from('profiles').select('*').neq('id',S.uid).order('created_at',{ascending:false}).limit(100)).then(function(r){
    S.all=r.data||[];S.all.forEach(function(u){S.users[u.id]=u});
    if(S.step==='app'&&S.tab==='chats'){refreshList();thread()}
  }).catch(fail);
}
function results(){
  var el=document.getElementById('res');if(!el)return;
  if(!S.foundLoaded){el.innerHTML='<div class="empty card" style="grid-column:1/-1">লোড হচ্ছে…</div>';return}
  var f=S.f;
  var list=S.found.filter(function(p){return !S.blocked[p.id]&&p.age>=f.min&&p.age<=f.max&&(!f.area||p.area===f.area)&&(!f.int||(p.ints||[]).indexOf(f.int)>-1)});
  if(!list.length){el.innerHTML='<div class="empty card" style="grid-column:1/-1">'+(S.found.length?'এই ফিল্টারে কাউকে পাওয়া যায়নি। বয়সের সীমা বাড়ান বা এলাকা বদলে দেখুন।':'এখনো কেউ যোগ দেননি। বন্ধুদের জানান, নতুন সদস্য এলে এখানে দেখা যাবে।')+'</div>';return}
  el.innerHTML=list.map(function(p){
    var has=!!S.chats[cid(S.uid,p.id)],liked=!!S.likes[p.id],act;
    if(has)act='<button class="btn sm" data-act="openchat" data-id="'+cid(S.uid,p.id)+'">চ্যাট খুলুন</button>';
    else if(!GF)act='<button class="btn sm" data-act="openchat" data-id="'+cid(S.uid,p.id)+'">কথা বলুন</button>';
    else if(S.me.g==='f')act='<button class="btn sm" data-act="startchat" data-id="'+p.id+'">কথা শুরু করুন</button>';
    else act='<button class="btn sm ghost" data-act="like" data-id="'+p.id+'" aria-pressed="'+liked+'">'+(liked?'পছন্দ করেছেন':'পছন্দ করুন')+'</button>';
    return '<article class="card prof"><div class="ph phb" role="button" tabindex="0" data-act="viewprof" data-id="'+p.id+'">'+avatar(p)+'<div style="min-width:0"><div class="name">'+esc(p.name)+(p.ver?VER:'')+(p.is_demo?' <span class="tag">ডেমো</span>':'')+'</div><div class="meta">'+bn(p.age)+' বছর · '+esc(p.area)+'</div></div></div>'+
     '<p>'+esc(p.bio)+'</p><div class="chips" style="gap:6px">'+(p.ints||[]).map(function(i){return '<span class="tag">'+esc(i)+'</span>'}).join('')+'</div>'+
     '<div class="acts">'+frBtn(p.id)+act+'<button class="btn sm warn" data-act="report" data-id="'+p.id+'">রিপোর্ট</button><button class="btn sm warn" data-act="block" data-id="'+p.id+'">ব্লক</button></div></article>';
  }).join('');
}

function visibleChats(){
  return Object.keys(S.chats).filter(function(id){return (S.chats[id].blockedBy||[]).indexOf(S.uid)<0&&S.chats[id].lastText}).sort(function(a,b){return ms(S.chats[b].lastAt)-ms(S.chats[a].lastAt)});
}
function chatsView(){
  var ids=visibleChats();
  if(!S.open&&window.innerWidth>720&&ids.length)S.open=ids[0];
  return '<div class="chatwrap'+(S.open?' open':'')+'" id="cw"><div class="clist" id="clist"></div><div class="thread" id="thread"></div></div>';
}
function refreshList(){
  var el=document.getElementById('clist');if(!el)return;
  var ids=visibleChats(),h='';
  if(ids.length){
    h+='<h2 style="font-size:18px;margin:4px 0">আপনার চ্যাট</h2>';
    h+=ids.map(function(id){var c=S.chats[id],p=S.users[otherOf(id)]||{id:otherOf(id),name:'…'};
      return '<button class="citem" data-act="openchat" data-id="'+id+'"'+(S.open===id?' aria-current="true"':'')+'>'+avatar(p,'sm')+'<span class="t"><b>'+esc(p.name)+'</b><span class="last">'+esc(c.lastText)+'</span></span><span class="ct">'+(c.lastAt?fmt(new Date(c.lastAt)):'')+'</span></button>'}).join('');
  }
  var mem=S.all.filter(function(p){return !S.blocked[p.id]&&ids.indexOf(cid(S.uid,p.id))<0});
  if(mem.length){
    h+='<h2 style="font-size:18px;margin:12px 0 4px">সব সদস্য</h2>';
    h+=mem.map(function(p){var id=cid(S.uid,p.id);
      return '<button class="citem" data-act="openchat" data-id="'+id+'"'+(S.open===id?' aria-current="true"':'')+'>'+avatar(p,'sm')+'<span class="t"><b>'+esc(p.name)+'</b><span class="last">'+bn(p.age)+' বছর · '+esc(p.area||'')+'</span></span></button>'}).join('');
  }
  if(!h)h='<div class="card empty">এখনো আর কেউ যোগ দেননি। কেউ যোগ দিলে এখানে দেখা যাবে।</div>';
  el.innerHTML=h;
}
function mm(r){return {id:r.id,from:r.sender,x:r.body,t:r.created_at,kind:r.kind||'text',url:r.media_url,dur:r.duration}}
function addMsg(m){
  if(S.msgs.some(function(x){return x.id===m.id}))return;
  S.msgs.push(m);S.msgs.sort(function(a,b){return ms(a.t)-ms(b.t)});
  if(S.tab==='chats'){thread();markRead(S.open)}
}
function ensureMsgs(){
  if(!S.open)return;
  if(S.msgsFor===S.open&&msgCh)return;
  if(msgCh){sb.removeChannel(msgCh);msgCh=null}
  var id=S.open;S.msgsFor=id;S.msgs=[];
  msgCh=sb.channel('msgs-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'chat_id=eq.'+id},function(p){var m=mm(p.new),u=S.users[m.from];if(u&&u.is_demo&&m.from!==S.uid)setTimeout(function(){if(S.open===id)addMsg(m)},1300);else if(S.open===id)addMsg(m)}).subscribe();
  q(sb.from('messages').select('*').eq('chat_id',id).order('created_at')).then(function(r){
    if(S.open!==id)return;
    var have=S.msgs;S.msgs=(r.data||[]).map(mm);
    have.forEach(function(m){if(!S.msgs.some(function(x){return x.id===m.id}))S.msgs.push(m)});
    thread();markRead(id);
  }).catch(fail);
}
function bubbleBody(m){
  if(m.kind==='image')return '<img class="mimg" src="'+esc(m.url)+'" alt="পাঠানো ছবি" data-act="viewimg" data-src="'+esc(m.url)+'" loading="lazy">';
  if(m.kind==='voice')return '<div class="voice"><button class="pl" data-act="play" data-id="'+m.id+'" data-src="'+esc(m.url)+'" data-dur="'+(m.dur||0)+'" aria-label="ভয়েস চালান">'+(auId===String(m.id)&&au&&!au.paused?IC.pause:IC.play)+'</button><div class="vbar"><i id="vb'+m.id+'"></i></div><span class="vd">'+clock(m.dur||0)+'</span></div>';
  return esc(m.x);
}
function msgList(list,p){
  var out='',GAP=5*60000,SEP=20*60000;
  list.forEach(function(m,i){
    var pr=list[i-1],nx=list[i+1],t=ms(m.t);
    if(!pr||t-ms(pr.t)>SEP)out+='<div class="tsep">'+fmt(new Date(m.t))+'</div>';
    var g1=pr&&pr.from===m.from&&t-ms(pr.t)<=GAP&&!(t-ms(pr.t)>SEP),g2=nx&&nx.from===m.from&&ms(nx.t)-t<=GAP;
    var mine=m.from===S.uid,big=m.kind==='text'&&/^(\p{Extended_Pictographic}|\s)+$/u.test(m.x||'')&&(m.x||'').length<=8;
    var cls='m '+(mine?'me':'them')+(g1?' g1':'')+(g2?' g2':'')+(m.kind==='image'?' img':'')+(big?' big':'');
    out+='<div class="mr '+(mine?'me':'them')+(g1?' g1':'')+'">'+(mine?'':'<span class="mav">'+(g2?'':avatar(p,'xs'))+'</span>')+'<div class="'+cls+'" title="'+fmt(new Date(m.t))+'">'+bubbleBody(m)+'</div></div>';
  });
  return out;
}
function syncSend(){var n=document.getElementById('msg'),s=document.getElementById('sendb'),m=document.getElementById('likeb');if(!n||!s||!m)return;var has=n.value.trim().length>0;s.hidden=!has;m.hidden=has}
function fitThread(){var t=document.getElementById('thread');if(!t||!t.classList.contains('full'))return;var v=window.visualViewport;t.style.height=(v?v.height:window.innerHeight)+'px';t.style.top=(v?v.offsetTop:0)+'px';var m=document.getElementById('msgs');if(m)m.scrollTop=m.scrollHeight}
if(window.visualViewport){visualViewport.addEventListener('resize',fitThread);visualViewport.addEventListener('scroll',fitThread)}
function thread(){
  var el=document.getElementById('thread');if(!el)return;
  if(!S.open){el.innerHTML='<div class="empty">একটা চ্যাট বেছে নিন।</div>';return}
  var id=S.open,oid=otherOf(id),p=S.users[oid]||{id:oid,name:'…',ints:[]},c=S.chats[id]||{},locked=(c.blockedBy||[]).length>0;
  var old=document.getElementById('msg'),val=old?old.value:'',had=old&&document.activeElement===old,comp;
  if(locked)comp='<div class="lock">এই চ্যাটে আর মেসেজ পাঠানো যাবে না।</div>';
  else if(rec&&rec.chat===id)comp='<div class="recbar"><button class="ibtn plain" data-act="rec-cancel" aria-label="বাতিল">'+IC.trash+'</button><span class="rdot"></span><span id="rect">'+clock(Math.round((Date.now()-rec.start)/1000))+'</span><span class="rtxt">রেকর্ড হচ্ছে…</span><button class="ibtn" data-act="rec-send" aria-label="পাঠান">'+IC.send+'</button></div>';
  else comp='<form class="sendf" data-form="send"><button type="button" class="ibtn plain" id="micb" data-act="rec" aria-label="ভয়েস মেসেজ রেকর্ড করুন">'+IC.mic+'</button><button type="button" class="ibtn plain" data-act="attach" aria-label="ছবি পাঠান">'+IC.img+'</button><label for="msg" style="position:absolute;left:-9999px">মেসেজ লিখুন</label><input class="in" id="msg" autocomplete="off" placeholder="Aa" maxlength="500"><button type="submit" class="ibtn plain" id="sendb" hidden aria-label="পাঠান">'+IC.send+'</button><button type="button" class="ibtn plain" id="likeb" data-act="thumb" aria-label="লাইক পাঠান">'+IC.thumb+'</button></form><input type="file" id="img" accept="image/*" hidden>';
  el.innerHTML='<div class="th"><button class="ibtn plain back" data-act="backlist" aria-label="ফিরুন">'+IC.back+'</button><div class="phb" role="button" tabindex="0" data-act="viewprof" data-id="'+oid+'" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">'+avatar(p,'sm')+'<div class="grow"><b>'+esc(p.name)+'</b>'+(p.is_demo?' <span class="tag" style="color:var(--fg)">ডেমো</span>':'')+'<div class="meta">'+esc(p.area||'')+(p.ver?' · যাচাইকৃত':'')+'</div></div></div>'+
   '<button class="ibtn plain" data-act="call" aria-label="ভিডিও কল">'+IC.video+'</button><button class="ibtn plain" data-act="more" aria-label="আরও">'+IC.more+'</button></div>'+
   '<div class="msgs" id="msgs" role="log" aria-live="polite">'+(S.msgs.length?msgList(S.msgs,p):'<p class="note" style="text-align:center;margin:auto">প্রথম মেসেজটা লিখে কথা শুরু করুন।</p>')+'</div>'+comp;
  el.classList.toggle('full',window.innerWidth<=720);fitThread();
  var m=document.getElementById('msgs');m.scrollTop=m.scrollHeight;
  var n=document.getElementById('msg');if(n){n.value=val;syncSend();if(had)n.focus()}
}
function coverStyle(p){return p.cover?'background-image:url('+esc(p.cover)+')':'background:linear-gradient(135deg,hsl('+hue(p.id)+' 45% 55%),hsl('+((hue(p.id)+50)%360)+' 50% 38%))'}
function myFriends(){return S.fr.filter(function(r){return r.status==='accepted'}).map(function(r){return r.from_id===S.uid?r.to_id:r.from_id}).filter(function(id){return !S.blocked[id]})}
function frStatus(pid){
  for(var i=0;i<S.fr.length;i++){var r=S.fr[i];
    if(r.from_id===S.uid&&r.to_id===pid)return r.status==='accepted'?'friends':'sent';
    if(r.to_id===S.uid&&r.from_id===pid)return r.status==='accepted'?'friends':'incoming';}
  return '';
}
function frRow(pid){for(var i=0;i<S.fr.length;i++){var r=S.fr[i];if((r.from_id===S.uid&&r.to_id===pid)||(r.to_id===S.uid&&r.from_id===pid))return r}return null}
function frBtn(pid){
  var st=frStatus(pid);
  if(st==='friends')return '<button class="btn sm ghost" data-act="openchat" data-id="'+cid(S.uid,pid)+'">বন্ধু ✓ চ্যাট</button>';
  if(st==='sent')return '<button class="btn sm ghost" data-act="frcancel" data-id="'+pid+'">অনুরোধ পাঠানো হয়েছে</button>';
  if(st==='incoming')return '<button class="btn sm" data-act="fraccept" data-id="'+pid+'">অনুরোধ গ্রহণ করুন</button>';
  return '<button class="btn sm" data-act="frsend" data-id="'+pid+'">বন্ধু হোন</button>';
}
function profHero(p,mine){
  return '<div class="cover" style="'+coverStyle(p)+'">'+(mine?'<button class="camb" data-act="pickcover" aria-label="ব্যাকগ্রাউন্ড ছবি বদলান">'+IC.cam+'</button><input type="file" id="cv2" accept="image/*" hidden>':'')+'</div>'+
  '<div class="pavrow"><div class="pav">'+avatar(p,'xl')+(mine?'<button class="camb sm" data-act="pick" aria-label="প্রোফাইল ছবি বদলান">'+IC.cam+'</button><input type="file" id="pf2" accept="image/*" hidden>':'')+'</div>'+(mine?'<button class="btn sm ghost editb" data-act="editprof">'+IC.edit+' প্রোফাইল এডিট</button>':'')+'</div>';
}
function meView(){
  var m=S.me,m2=Object.assign({},m,{id:S.uid});
  return '<div class="card pcard"><div class="phero">'+profHero(m2,true)+'</div><div class="pbody">'+
  '<div class="name" style="font-size:24px">'+esc(m.name)+'</div><div class="meta">'+esc(m.age)+' years · '+esc(areaEn(m.area))+' · '+(m.g==='m'?'Male':'Female')+'</div>'+
  '<div class="stats"><button class="lnk" data-act="tab" data-v="req"><b>'+myFriends().length+'</b> Friends</button></div>'+
  '<p>'+esc(m.bio||'কোনো পরিচিতি লেখা হয়নি।')+'</p><div class="chips" style="gap:6px">'+(m.ints||[]).map(function(i){return '<span class="tag">'+esc(i)+'</span>'}).join('')+'</div>'+
  '<p class="note">"প্রোফাইল এডিট" বোতামে বা ছবির ক্যামেরা আইকনে চেপে ছবি বদলান।</p>'+
  '<p class="note">আপনি কোড ছাড়া ঢুকেছেন। এই ব্রাউজারের তথ্য মুছে গেলে বা অন্য ফোনে খুললে এই অ্যাকাউন্ট ফিরে পাওয়া যাবে না।</p>'+
  '<p class="note">ব্লক করা: '+bn(Object.keys(S.blocked).length)+' জন</p>'+
  '<div class="row" style="flex-wrap:wrap"><button class="btn warn" data-act="delacc">অ্যাকাউন্ট মুছুন</button></div></div></div>';
}
function profilePage(pid){
  var p=S.users[pid]||unknownUser(pid),st=frStatus(pid),has=!!S.chats[cid(S.uid,pid)],imgs=[];
  if(p.photo)imgs.push(['প্রোফাইল ছবি',p.photo]);
  if(p.cover)imgs.push(['ব্যাকগ্রাউন্ড ছবি',p.cover]);
  (S.pvShared[pid]||[]).forEach(function(u){imgs.push(['চ্যাটের ছবি',u])});
  var fb=st==='friends'?'<div class="rb"><span class="rc on">'+IC.users+'</span>বন্ধু</div>':st==='sent'?'<button class="rb" data-act="frcancel" data-id="'+pid+'"><span class="rc">'+IC.users+'</span>পাঠানো হয়েছে</button>':st==='incoming'?'<button class="rb" data-act="fraccept" data-id="'+pid+'"><span class="rc on">'+IC.users+'</span>গ্রহণ করুন</button>':'<button class="rb" data-act="frsend" data-id="'+pid+'"><span class="rc on">'+IC.users+'</span>বন্ধু হোন</button>';
  return '<div class="pvpage"><button class="pvback" data-act="pvback" aria-label="ফিরুন">'+IC.back+'</button>'+
   '<div class="cover big" style="'+coverStyle(p)+'"'+(p.cover?' data-act="viewimg" data-src="'+esc(p.cover)+'"':'')+'></div>'+
   '<div class="pvhead"><div class="pvav"'+(p.photo?' data-act="viewimg" data-src="'+esc(p.photo)+'"':'')+'>'+avatar(p,'xxl')+'</div>'+
   '<h1 class="pvname">'+esc(p.name)+(p.ver?' '+VER:'')+(p.is_demo?' <span class="tag">ডেমো</span>':'')+'</h1>'+
   '<div class="meta">'+(p.age?bn(p.age)+' বছর · ':'')+esc(p.area||'')+' · '+(p.g==='m'?'ছেলে':'মেয়ে')+'</div></div>'+
   '<div class="rbs"><button class="rb" data-act="openchat" data-id="'+cid(S.uid,pid)+'"><span class="rc on">'+IC.chat+'</span>চ্যাট</button>'+fb+
   '<button class="rb" data-act="report" data-id="'+pid+'"><span class="rc">'+IC.more+'</span>রিপোর্ট</button><button class="rb" data-act="block" data-id="'+pid+'"><span class="rc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m6 18 12-12"/></svg></span>ব্লক</button></div>'+
   '<div class="pvsec">'+(p.bio?'<p class="pvbio">'+esc(p.bio)+'</p>':'')+'<div class="chips" style="gap:6px">'+(p.ints||[]).map(function(i){return '<span class="tag">'+esc(i)+'</span>'}).join('')+'</div></div>'+
   '<div class="pvsec"><h2 class="sh">ছবি</h2>'+(imgs.length?'<div class="pgrid">'+imgs.map(function(x){return '<button class="pt" data-act="viewimg" data-src="'+esc(x[1])+'" aria-label="'+x[0]+'"><img src="'+esc(x[1])+'" alt="'+x[0]+'" loading="lazy"></button>'}).join('')+'</div>':'<p class="note">এখনো কোনো ছবি নেই।</p>')+'</div></div>';
}
function loadShared(pid){
  var id=cid(S.uid,pid);if(!S.chats[id])return;
  q(sb.from('messages').select('*').eq('chat_id',id).eq('kind','image').order('created_at',{ascending:false}).limit(12)).then(function(r){S.pvShared[pid]=(r.data||[]).map(function(x){return x.media_url});if(S.pv===pid)render()}).catch(function(e){try{console.error(e)}catch(x){}});
}
function personRow(pid,btns){
  var p=S.users[pid]||unknownUser(pid);
  return '<div class="card frow"><div class="phb" role="button" tabindex="0" data-act="viewprof" data-id="'+pid+'" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0">'+avatar(p,'sm')+'<div class="grow" style="min-width:0"><div class="name" style="font-size:18px">'+esc(p.name)+(p.is_demo?' <span class="tag">ডেমো</span>':'')+'</div><div class="meta">'+(p.age?bn(p.age)+' বছর · ':'')+esc(p.area||'')+'</div></div></div><div class="facts">'+btns+'</div></div>';
}
function reqView(){
  var inc=incoming(),out=S.fr.filter(function(r){return r.from_id===S.uid&&r.status==='pending'&&!S.blocked[r.to_id]}),fr=myFriends();
  var h='<div class="sec"><h1 style="font-size:30px">বন্ধুর অনুরোধ</h1>';
  h+='<h2 class="sh">আসা অনুরোধ'+(inc.length?' ('+bn(inc.length)+')':'')+'</h2>';
  h+=inc.length?inc.map(function(r){return personRow(r.from_id,'<button class="btn sm" data-act="fraccept" data-id="'+r.from_id+'">গ্রহণ</button><button class="btn sm ghost" data-act="frdecline" data-id="'+r.from_id+'">মুছুন</button>')}).join(''):'<p class="note">কোনো নতুন অনুরোধ নেই।</p>';
  if(out.length){h+='<h2 class="sh">পাঠানো অনুরোধ</h2>'+out.map(function(r){return personRow(r.to_id,'<button class="btn sm ghost" data-act="frcancel" data-id="'+r.to_id+'">বাতিল</button>')}).join('')}
  h+='<h2 class="sh">আমার বন্ধু ('+bn(fr.length)+')</h2>';
  h+=fr.length?fr.map(function(id){return personRow(id,'<button class="btn sm" data-act="openchat" data-id="'+cid(S.uid,id)+'">চ্যাট</button>')}).join(''):'<p class="note">এখনো কেউ বন্ধু হননি। হোম পেজে গিয়ে "বন্ধু হোন" চাপুন।</p>';
  return h+'</div>';
}
function loadFriends(){
  return q(sb.from('friend_requests').select('*')).then(function(r){
    S.fr=r.data||[];
    var ids={};S.fr.forEach(function(x){ids[x.from_id===S.uid?x.to_id:x.from_id]=1});
    return Promise.all(Object.keys(ids).map(getUser))
  }).then(function(){
    if(S.step==='app'){updTabs();if(S.pv||S.tab==='req'||S.tab==='me'){render()}else if(S.tab==='find')results()}
  }).catch(function(e){try{console.error(e)}catch(x){}if(S.tab==='req'||S.tab==='me')toast(serr(e))});
}
function frAct(pid,kind){
  var row=frRow(pid),pr;
  if(kind==='send'){
    if(row&&row.to_id===S.uid)kind='accept';
    else pr=q(sb.from('friend_requests').insert({from_id:S.uid,to_id:pid})).then(function(){var u=S.users[pid];toast(u&&u.is_demo?'বন্ধু হয়েছেন!':'অনুরোধ পাঠানো হয়েছে')});
  }
  if(kind==='accept')pr=q(sb.from('friend_requests').update({status:'accepted'}).eq('id',row.id)).then(function(){toast('এখন আপনারা বন্ধু')});
  if(kind==='remove')pr=q(sb.from('friend_requests').delete().eq('id',row.id));
  if(pr)pr.then(loadFriends).catch(fail);
}

/* ---------- ডেটা ---------- */
function stopAll(){
  if(chChats){sb.removeChannel(chChats);chChats=null}
  if(chFr){sb.removeChannel(chFr);chFr=null}
  if(msgCh){sb.removeChannel(msgCh);msgCh=null}
  S.msgsFor=null;
  Object.keys(sig).forEach(function(k){sb.removeChannel(sig[k])});sig={};
}
function chatRow(r){return {members:[r.a,r.b],blockedBy:r.blocked_by||[],lastText:r.last_text,lastFrom:r.last_from,lastAt:r.last_at,startedBy:r.started_by}}
function fetchChats(){
  return q(sb.from('chats').select('*').or('a.eq.'+S.uid+',b.eq.'+S.uid)).then(function(r){
    var c={};(r.data||[]).forEach(function(x){c[x.id]=chatRow(x)});S.chats=c;
    return Promise.all(Object.keys(c).map(function(id){return getUser(otherOf(id))}));
  }).then(function(){
    Object.keys(S.chats).forEach(ensureSig);
    if(S.step!=='app')return;
    updTabs();
    if(S.tab==='chats'){refreshList();if(S.open)thread();else if(window.innerWidth>720)render()}
    if(S.tab==='find')results();
  }).catch(fail);
}
function chatsChanged(){clearTimeout(chT);chT=setTimeout(fetchChats,150)}
function loadMeta(){
  q(sb.from('blocks').select('other').eq('owner',S.uid)).then(function(r){S.blocked={};(r.data||[]).forEach(function(x){S.blocked[x.other]=true});if(S.tab==='find')results()}).catch(fail);
  q(sb.from('likes').select('other').eq('owner',S.uid)).then(function(r){S.likes={};(r.data||[]).forEach(function(x){S.likes[x.other]=true});if(S.tab==='find')results()}).catch(fail);
}
function enterApp(){
  stopAll();S.step='app';S.tab='find';S.open=null;
  chChats=sb.channel('chats-'+S.uid).on('postgres_changes',{event:'*',schema:'public',table:'chats'},chatsChanged).subscribe();
  chFr=sb.channel('fr-'+S.uid).on('postgres_changes',{event:'*',schema:'public',table:'friend_requests'},function(){loadFriends()}).subscribe();
  loadMeta();fetchChats();loadFound();loadAll();loadFriends();render();
}
function loadMe(){
  q(sb.from('profiles').select('*').eq('id',S.uid).maybeSingle()).then(function(r){
    if(r.data){S.me=r.data;S.users[S.uid]=r.data;enterApp()}
    else{S.step='setup';render()}
  }).catch(function(e){fail(e);S.step='phone';render()});
}
function startChat(pid){
  var id=cid(S.uid,pid),p=S.users[pid]||{name:''},ab=[S.uid,pid].sort();
  var first='আসসালামু আলাইকুম, '+p.name+'। কেমন আছেন?';
  q(sb.from('chats').insert({id:id,a:ab[0],b:ab[1],started_by:S.uid,blocked_by:[],last_text:first,last_from:S.uid}))
   .then(function(){return q(sb.from('messages').insert({chat_id:id,sender:S.uid,body:first}))})
   .then(function(){return fetchChats()})
   .then(function(){S.open=id;S.tab='chats';render()})
   .catch(fail);
}
function ensureChat(id,preview){
  if(S.chats[id])return Promise.resolve();
  var oid=otherOf(id),ab=[S.uid,oid].sort();
  return q(sb.from('chats').insert({id:id,a:ab[0],b:ab[1],started_by:S.uid,blocked_by:[],last_text:preview,last_from:S.uid})).then(function(){
    S.chats[id]={members:ab,blockedBy:[],lastText:preview,lastFrom:S.uid,lastAt:new Date().toISOString(),startedBy:S.uid};ensureSig(id);
  }).catch(function(e){if(e&&e.code==='23505')return fetchChats();throw e});
}
function postMsg(id,row,preview){
  return ensureChat(id,preview).then(function(){return q(sb.from('messages').insert(Object.assign({chat_id:id,sender:S.uid},row)).select().single())}).then(function(r){
    if(S.open===id)addMsg(mm(r.data));
    var c=S.chats[id];if(c){c.lastText=preview;c.lastFrom=S.uid;c.lastAt=new Date().toISOString()}
    if(S.tab==='chats')refreshList();
  }).catch(fail);
}
function sendMsg(x){return postMsg(S.open,{body:x},x)}
function sendImage(f){
  var id=S.open;if(!id)return;
  if(f.size>15*1024*1024){toast('ছবি অনেক বড়।');return}
  toast('ছবি পাঠানো হচ্ছে…');
  resizeImg(f,1280).then(function(b){return ensureChat(id,'ছবি').then(function(){return uploadMedia(id,b,'jpg','image/jpeg')})}).then(function(url){return postMsg(id,{body:'ছবি',kind:'image',media_url:url},'ছবি')}).catch(fail);
}
function sendVoice(id,blob,dur,mime){
  var base=(mime||'audio/webm').split(';')[0],ext=base.indexOf('mp4')>-1?'m4a':base.indexOf('ogg')>-1?'ogg':'webm';
  toast('ভয়েস পাঠানো হচ্ছে…');
  ensureChat(id,'ভয়েস মেসেজ').then(function(){return uploadMedia(id,blob,ext,base)}).then(function(url){return postMsg(id,{body:'ভয়েস মেসেজ',kind:'voice',media_url:url,duration:dur},'ভয়েস মেসেজ')}).catch(fail);
}
function pickMime(){var c=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];for(var i=0;i<c.length;i++)if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(c[i]))return c[i];return ''}
function startRec(){
  if(!S.open||rec)return;
  if(!navigator.mediaDevices||!window.MediaRecorder){toast('এই ব্রাউজারে ভয়েস রেকর্ড চলবে না।');return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var mime=pickMime(),mr=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
    var r={mr:mr,chunks:[],start:Date.now(),stream:stream,mime:mr.mimeType||mime||'audio/webm',cancel:false,chat:S.open,timer:null};
    rec=r;
    mr.ondataavailable=function(e){if(e.data&&e.data.size)r.chunks.push(e.data)};
    mr.onstop=function(){
      clearInterval(r.timer);r.stream.getTracks().forEach(function(t){t.stop()});
      var blob=new Blob(r.chunks,{type:r.mime}),dur=Math.max(1,Math.round((Date.now()-r.start)/1000));
      rec=null;thread();
      if(!r.cancel&&blob.size>0)sendVoice(r.chat,blob,dur,r.mime);
    };
    mr.start();
    r.timer=setInterval(function(){var e=document.getElementById('rect');if(e)e.textContent=clock(Math.round((Date.now()-r.start)/1000));if(Date.now()-r.start>180000)stopRec(false)},500);
    thread();
  }).catch(function(){toast('মাইকের অনুমতি দেওয়া হয়নি। স্ক্রিনে ভাসমান কোনো বোতাম থাকলে বন্ধ করে আবার চেষ্টা করুন।')});
}
function stopRec(cancel){if(!rec)return;rec.cancel=!!cancel;try{rec.mr.stop()}catch(e){rec=null}}
function setPl(id,on){var b=document.querySelector('.pl[data-id="'+id+'"]');if(b)b.innerHTML=on?IC.pause:IC.play}
function playVoice(btn){
  var id=btn.getAttribute('data-id'),src=btn.getAttribute('data-src'),dur=parseFloat(btn.getAttribute('data-dur'))||0;
  if(au&&auId===id){if(au.paused)au.play();else au.pause();return}
  if(au){au.pause();setPl(auId,false)}
  au=new Audio(src);auId=id;var a=au;
  a.ontimeupdate=function(){var b=document.getElementById('vb'+id),d=dur||a.duration;if(b&&d&&isFinite(d))b.style.width=Math.min(100,a.currentTime/d*100)+'%'};
  a.onplay=function(){setPl(id,true)};a.onpause=function(){setPl(id,false)};
  a.onended=function(){setPl(id,false);var b=document.getElementById('vb'+id);if(b)b.style.width='0';if(au===a){au=null;auId=null}};
  a.play().catch(function(){toast('ভয়েস চালানো যায়নি।');setPl(id,false)});
}
function doBlock(pid){
  var id=cid(S.uid,pid);
  return q(sb.from('blocks').upsert({owner:S.uid,other:pid})).then(function(){
    S.blocked[pid]=true;
    if(S.chats[id]){var cur=(S.chats[id].blockedBy||[]).filter(function(x){return x!==S.uid});cur.push(S.uid);S.chats[id].blockedBy=cur;return q(sb.from('chats').update({blocked_by:cur}).eq('id',id))}
  }).then(function(){if(S.open===id){S.open=null;if(msgCh){sb.removeChannel(msgCh);msgCh=null;S.msgsFor=null}}});
}

/* ---------- ভিডিও কল (সংযোগের খবর Supabase Realtime দিয়ে) ---------- */
var shownCalls={},offers={},earlyIce=[];
var pc=null,localStream=null,callId=null,callChat=null,role=null,pendingIce=[],ringT=null;
function iceServers(){var a=[{urls:'stun:stun.l.google.com:19302'}];if(CFG.turn&&CFG.turn.urls)a.push(CFG.turn);return a}
function ensureSig(id){
  if(sig[id])return;
  var ch=sb.channel('sig-'+id,{config:{broadcast:{self:false}}});
  ch.on('broadcast',{event:'sig'},function(m){onSig(id,m.payload)}).subscribe();
  sig[id]=ch;
}
function sendSig(id,p){if(sig[id])sig[id].send({type:'broadcast',event:'sig',payload:p})}
function getMedia(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject({message:'ক্যামেরা চালাতে HTTPS ঠিকানা লাগে।'});
  return navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(s){localStream=s}).catch(function(){throw {message:'ক্যামেরা বা মাইকের অনুমতি দেওয়া হয়নি।'}});
}
function showCallUI(text){
  var d=document.getElementById('callui');
  if(!d){d=document.createElement('div');d.id='callui';d.className='callui';
    d.innerHTML='<video id="rv" autoplay playsinline></video><video id="lv" autoplay muted playsinline></video><div class="ctext" id="ctext" role="status"></div><div class="cbtns"><button class="btn sm" data-act="mute">মাইক বন্ধ</button><button class="btn sm" data-act="cam">ক্যামেরা বন্ধ</button><button class="btn sm warn" style="background:#fff" data-act="hang">কল কাটুন</button></div>';
    document.body.appendChild(d)}
  document.getElementById('lv').srcObject=localStream;document.getElementById('ctext').textContent=text;
}
function setCallText(t){var e=document.getElementById('ctext');if(e)e.textContent=t}
function makePC(chat){
  pc=new RTCPeerConnection({iceServers:iceServers()});
  pc.onicecandidate=function(e){if(e.candidate)sendSig(chat,{type:'ice',callId:callId,from:S.uid,c:e.candidate.toJSON()})};
  pc.ontrack=function(e){var rv=document.getElementById('rv');if(rv&&rv.srcObject!==e.streams[0]){rv.srcObject=e.streams[0];setCallText('সংযুক্ত')}};
  pc.onconnectionstatechange=function(){if(pc&&pc.connectionState==='failed'){toast('সংযোগ হয়নি। দুজনের নেটওয়ার্ক আলাদা হলে TURN সার্ভার লাগতে পারে।');hangUp()}};
  localStream.getTracks().forEach(function(t){pc.addTrack(t,localStream)});
}
function addIce(c){if(pc&&pc.remoteDescription&&pc.remoteDescription.type)pc.addIceCandidate(new RTCIceCandidate(c)).catch(function(){});else pendingIce.push(c)}
function flushIce(){var a=pendingIce;pendingIce=[];a.forEach(addIce)}
function cleanupCall(){
  clearTimeout(ringT);
  if(pc){try{pc.close()}catch(e){}pc=null}
  if(localStream){localStream.getTracks().forEach(function(t){t.stop()});localStream=null}
  var d=document.getElementById('callui');if(d)d.remove();
  callId=null;callChat=null;role=null;pendingIce=[];
}
function hangUp(){var c=callChat,i=callId;cleanupCall();if(c)sendSig(c,{type:'end',callId:i,from:S.uid})}
function callErr(e){var c=callChat,i=callId;cleanupCall();if(c)sendSig(c,{type:'end',callId:i,from:S.uid});toast(serr(e))}
function startCall(){
  var id=S.open;if(!id||pc)return;
  if(!S.chats[id]){toast('আগে একটা মেসেজ পাঠান, তারপর ভিডিও কল করা যাবে।');return}
  if(S.chats[id]&&(S.chats[id].blockedBy||[]).length){toast('এই চ্যাটে কল করা যাবে না।');return}
  getMedia().then(function(){
    role='caller';callId=String(Date.now());callChat=id;showCallUI('কল করা হচ্ছে…');makePC(id);
    return pc.createOffer();
  }).then(function(o){return pc.setLocalDescription(o)}).then(function(){
    ringT=setTimeout(function(){toast('কেউ ধরেননি');hangUp()},45000);
    sendSig(id,{type:'offer',callId:callId,from:S.uid,at:Date.now(),sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  }).catch(callErr);
}
function acceptCall(id){
  var o=offers[id];mclose();if(!o)return;
  getMedia().then(function(){
    role='callee';callId=o.callId;callChat=id;showCallUI('সংযুক্ত হচ্ছে…');makePC(id);
    pendingIce=earlyIce.filter(function(x){return x.callId===o.callId}).map(function(x){return x.c});earlyIce=[];
    return pc.setRemoteDescription(o.sdp);
  }).then(function(){flushIce();return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){
    sendSig(id,{type:'answer',callId:callId,from:S.uid,sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  }).catch(callErr);
}
function onSig(id,p){
  if(!p||p.from===S.uid)return;
  var m=document.getElementById('modal');
  if(p.type==='offer'){
    if(pc||Date.now()-p.at>60000||shownCalls[p.callId])return;
    shownCalls[p.callId]=1;offers[id]=p;
    var u=S.users[otherOf(id)]||{name:'কেউ'};
    modal('<h2 id="mt" style="font-size:22px">'+esc(u.name)+' ভিডিও কল করছেন</h2><div class="row" style="flex-wrap:wrap"><button class="btn" data-act="accept" data-id="'+id+'">ধরুন</button><button class="btn warn" data-act="decline" data-id="'+id+'">কাটুন</button></div>');
    m.setAttribute('data-call',p.callId);
    return;
  }
  if(p.type==='ice'){if(p.callId===callId&&pc)addIce(p.c);else{earlyIce.push(p);if(earlyIce.length>60)earlyIce.shift()}return}
  if(p.type==='answer'&&callChat===id&&p.callId===callId&&role==='caller'&&pc&&!pc.remoteDescription){clearTimeout(ringT);pc.setRemoteDescription(p.sdp).then(flushIce).catch(callErr);setCallText('সংযুক্ত হচ্ছে…');return}
  if(p.type==='decline'&&callChat===id&&p.callId===callId){toast('কল ধরা হয়নি');cleanupCall();return}
  if(p.type==='end'){
    if(callChat===id&&p.callId===callId){toast('কল শেষ হয়েছে');cleanupCall()}
    if(m.getAttribute('data-call')===p.callId)mclose();
  }
}

/* ---------- ঘটনা ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-act]');if(!t)return;
  var a=t.getAttribute('data-act'),id=t.getAttribute('data-id');
  if(a==='mclose'){if(e.target!==t)return;mclose();return}
  if(a==='mcancel'){mclose();return}
  if(a==='tab'){S.pv=null;S.tab=t.getAttribute('data-v');S.open=S.tab==='chats'?S.open:null;render();if(S.tab==='chats')loadAll();if(S.tab==='req'||S.tab==='me')loadFriends();window.scrollTo(0,0);return}
  if(a==='refresh'){loadFound();results();return}
  if(a==='startchat'){startChat(id);return}
  if(a==='openchat'){S.pv=null;S.open=id;S.tab='chats';render();return}
  if(a==='backlist'){S.open=null;if(msgCh){sb.removeChannel(msgCh);msgCh=null;S.msgsFor=null}render();return}
  if(a==='like'){var lk=S.likes[id];(lk?q(sb.from('likes').delete().eq('owner',S.uid).eq('other',id)):q(sb.from('likes').upsert({owner:S.uid,other:id}))).then(function(){if(lk)delete S.likes[id];else{S.likes[id]=true;toast('পছন্দ করে রাখা হয়েছে')}results()}).catch(fail);return}
  if(a==='block'){var p=S.users[id]||{name:''};modal('<h2 id="mt" style="font-size:22px">'+esc(p.name)+'কে ব্লক করবেন?</h2><p>ব্লক করলে তাঁর প্রোফাইল আর চ্যাট আপনার কাছে দেখা যাবে না এবং তিনি মেসেজ পাঠাতে পারবেন না।</p><div class="row" style="flex-wrap:wrap"><button class="btn warn" data-act="doblock" data-id="'+id+'">ব্লক করুন</button><button class="btn ghost" data-act="mcancel">বাতিল</button></div>');return}
  if(a==='doblock'){doBlock(id).then(function(){mclose();S.pv=null;toast('ব্লক করা হয়েছে');render()}).catch(fail);return}
  if(a==='report'){var r=S.users[id]||{name:''};modal('<h2 id="mt" style="font-size:22px">'+esc(r.name)+'কে রিপোর্ট করুন</h2><form data-form="report" data-id="'+id+'"><div class="opts" role="radiogroup" aria-label="কারণ">'+REASONS.map(function(x,i){return '<label class="opt"><input type="radio" name="r" value="'+x+'"'+(i===0?' checked':'')+'>'+x+'</label>'}).join('')+'</div><label class="opt" style="margin:8px 0"><input type="checkbox" id="alsob" checked style="accent-color:var(--accent);width:20px;height:20px">একই সাথে ব্লকও করুন</label><div class="row" style="flex-wrap:wrap"><button class="btn" type="submit">রিপোর্ট পাঠান</button><button class="btn ghost" type="button" data-act="mcancel">বাতিল</button></div></form>');return}
  if(a==='frsend'){mclose();frAct(id,'send');return}
  if(a==='fraccept'){mclose();frAct(id,'accept');return}
  if(a==='frdecline'||a==='frcancel'){mclose();frAct(id,'remove');return}
  if(a==='editprof'){var em=S.me;modal('<h2 id="mt" style="font-size:22px">প্রোফাইল এডিট</h2><form data-form="editp"><div class="ph" style="margin-bottom:14px">'+avatar(Object.assign({},em,{id:S.uid}))+'<div class="opts" style="gap:8px;flex:1"><button type="button" class="btn sm ghost" data-act="pick">প্রোফাইল ছবি বদলান</button><button type="button" class="btn sm ghost" data-act="pickcover">ব্যাকগ্রাউন্ড ছবি বদলান</button></div></div><div class="field"><label for="enm">নাম</label><input class="in" id="enm" maxlength="40" value="'+esc(em.name)+'"></div><div class="field" style="margin-top:12px"><label for="ebi">নিজের সম্পর্কে</label><textarea class="in" id="ebi" rows="3" maxlength="200" style="padding:12px 14px;min-height:90px">'+esc(em.bio||'')+'</textarea></div><div class="err" id="ee" role="alert"></div><div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn" type="submit">সেভ করুন</button><button class="btn ghost" type="button" data-act="mcancel">বাতিল</button></div></form>');return}
  if(a==='pickcover'){mclose();var ci=document.getElementById('cv2');if(ci)ci.click();return}
  if(a==='viewprof'){S.pv=id;render();window.scrollTo(0,0);loadShared(id);loadFriends();return}
  if(a==='pvback'){S.pv=null;render();return}
  if(a==='call'){startCall();return}
  if(a==='more'){var oid=otherOf(S.open);modal('<h2 id="mt" style="font-size:22px">আরও</h2><div class="opts" style="gap:8px"><button class="btn ghost" data-act="report" data-id="'+oid+'">রিপোর্ট করুন</button><button class="btn warn" data-act="block" data-id="'+oid+'">ব্লক করুন</button><button class="btn ghost" data-act="mcancel">বন্ধ করুন</button></div>');return}
  if(a==='thumb'){sendMsg('👍');return}
  if(a==='attach'){var fi=document.getElementById('img');if(fi)fi.click();return}
  if(a==='pick'){mclose();var pi=document.getElementById('pf2');if(pi)pi.click();return}
  if(a==='rec'){startRec();return}
  if(a==='rec-cancel'){stopRec(true);return}
  if(a==='rec-send'){stopRec(false);return}
  if(a==='play'){playVoice(t);return}
  if(a==='viewimg'){modal('<h2 id="mt" style="position:absolute;left:-9999px">ছবি</h2><img class="fullimg" src="'+esc(t.getAttribute('data-src'))+'" alt="পাঠানো ছবি"><button class="btn ghost" data-act="mcancel">বন্ধ করুন</button>');return}
  if(a==='hang'){hangUp();return}
  if(a==='mute'){if(localStream){var on=localStream.getAudioTracks().some(function(x){return x.enabled});localStream.getAudioTracks().forEach(function(x){x.enabled=!on});t.textContent=on?'মাইক চালু':'মাইক বন্ধ'}return}
  if(a==='cam'){if(localStream){var on2=localStream.getVideoTracks().some(function(x){return x.enabled});localStream.getVideoTracks().forEach(function(x){x.enabled=!on2});t.textContent=on2?'ক্যামেরা চালু':'ক্যামেরা বন্ধ'}return}
  if(a==='accept'){acceptCall(id);return}
  if(a==='decline'){var o=offers[id];mclose();if(o)sendSig(id,{type:'decline',callId:o.callId,from:S.uid});return}
  if(a==='delacc'){modal('<h2 id="mt" style="font-size:22px">অ্যাকাউন্ট মুছে ফেলবেন?</h2><p>আপনার প্রোফাইল মুছে যাবে এবং আর ফিরে পাওয়া যাবে না।</p><div class="row" style="flex-wrap:wrap"><button class="btn warn" data-act="dodel">মুছে ফেলুন</button><button class="btn ghost" data-act="mcancel">বাতিল</button></div>');return}
  if(a==='dodel'){
    var u=S.uid;
    q(sb.from('private_info').delete().eq('id',u)).then(function(){return q(sb.from('profiles').delete().eq('id',u))}).then(function(){stopAll();return sb.auth.signOut()}).then(function(){mclose();toast('অ্যাকাউন্ট মুছে ফেলা হয়েছে')}).catch(fail);
    return;
  }
});

document.addEventListener('submit',function(e){
  var f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();
  var k=f.getAttribute('data-form'),err=document.getElementById('e');
  if(k==='phone'){
    var v=en(document.getElementById('ph').value).replace(/[\s-]/g,'').replace(/^\+?880/,'0');
    if(!/^01[3-9]\d{8}$/.test(v)){err.textContent='সঠিক বাংলাদেশি মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮।';return}
    S.phone=v;var btn=document.getElementById('go');btn.disabled=true;err.textContent='';
    Promise.resolve(sb.auth.signInAnonymously()).then(function(r){if(r&&r.error)throw r.error}).catch(function(x){err.textContent=serr(x);btn.disabled=false});
    return;
  }
  if(k==='setup'){
    var nm=document.getElementById('nm').value.trim(),g=(f.querySelector('input[name="g"]:checked')||{}).value,ag=parseInt(en(document.getElementById('ag').value),10);
    if(!nm){err.textContent='নাম লিখুন।';return}
    if(!g){err.textContent='ছেলে নাকি মেয়ে, বেছে নিন।';return}
    if(!(ag>=18&&ag<=70)){err.textContent='বয়স ১৮ থেকে ৭০ এর মধ্যে দিন। এই সাইট শুধু প্রাপ্তবয়স্কদের জন্য।';return}
    var ints=[].slice.call(f.querySelectorAll('input[name="int"]:checked')).map(function(x){return x.value});
    var row={id:S.uid,name:nm,g:g,age:ag,area:document.getElementById('ar').value,ints:ints,bio:document.getElementById('bi').value.trim()};
    var pfi=document.getElementById('pf'),file=pfi&&pfi.files[0];
    if(file&&file.size>15*1024*1024){err.textContent='ছবি অনেক বড়।';return}
    var go=document.getElementById('go');go.disabled=true;
    (file?uploadPhoto(file):Promise.resolve(null)).then(function(url){if(url)row.photo=url;return q(sb.from('profiles').insert(row))}).then(function(){return q(sb.from('private_info').upsert({id:S.uid,phone:S.phone||''}))}).then(function(){S.me=Object.assign({ver:false},row);S.users[S.uid]=S.me;enterApp()}).catch(function(x){go.disabled=false;err.textContent=serr(x)});
    return;
  }
  if(k==='editp'){
    var en2=document.getElementById('enm').value.trim(),eb=document.getElementById('ebi').value.trim(),ee=document.getElementById('ee');
    if(!en2){ee.textContent='নাম লিখুন।';return}
    q(sb.from('profiles').update({name:en2,bio:eb}).eq('id',S.uid)).then(function(){S.me.name=en2;S.me.bio=eb;S.users[S.uid]=Object.assign({id:S.uid},S.me);mclose();render();toast('প্রোফাইল সেভ হয়েছে')}).catch(function(x){ee.textContent=serr(x)});
    return;
  }
  if(k==='send'){
    var inp=document.getElementById('msg'),x=inp.value.trim();if(!x||!S.open)return;
    inp.value='';syncSend();sendMsg(x);return;
  }
  if(k==='report'){
    var pid=f.getAttribute('data-id'),rs=f.querySelector('input[name="r"]:checked').value,bl=document.getElementById('alsob').checked;
    q(sb.from('reports').insert({by:S.uid,against:pid,reason:rs})).then(function(){return bl?doBlock(pid):null}).then(function(){mclose();toast(bl?'রিপোর্ট জমা হয়েছে এবং ব্লক করা হয়েছে':'রিপোর্ট জমা হয়েছে');render()}).catch(fail);
    return;
  }
});
document.addEventListener('input',function(e){
  var t=e.target,id=t.id;
  if(id==='fmin'||id==='fmax'){var v=parseInt(en(t.value),10);if(isNaN(v))return;S.f[id==='fmin'?'min':'max']=v;results()}
  else if(id==='far'){S.f.area=t.value;results()}
  else if(id==='fint'){S.f.int=t.value;results()}
});
document.addEventListener('input',function(e){if(e.target.id==='msg')syncSend()});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='img'&&t.files&&t.files[0]){var f=t.files[0];t.value='';sendImage(f)}
  else if(t.id==='pf2'&&t.files&&t.files[0]){var g=t.files[0];t.value='';changePhoto(g)}
  else if(t.id==='cv2'&&t.files&&t.files[0]){var g2=t.files[0];t.value='';changeCover(g2)}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('phb')){e.target.click();return}if(e.key==='Escape'&&!document.getElementById('modal').hidden)mclose()});

/* ---------- শুরু ---------- */
function ready(){return CFG.supabaseUrl&&CFG.supabaseKey&&String(CFG.supabaseUrl).indexOf('YOUR')<0&&String(CFG.supabaseKey).indexOf('YOUR')<0}
if(!ready()){
  app.innerHTML=head()+'<div class="card narrow"><h1 style="font-size:26px">Supabase এখনো বসানো হয়নি</h1><p>config.js ফাইলে আপনার Supabase প্রজেক্টের তথ্য বসান। কীভাবে করতে হবে তা SETUP.txt ফাইলে ধাপে ধাপে লেখা আছে।</p></div>';
  return;
}
sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);
render();
sb.auth.onAuthStateChange(function(ev,sess){
  setTimeout(function(){
    if(!sess){stopAll();S.uid=null;S.me=null;S.chats={};S.found=[];S.step='phone';render();return}
    if(S.uid===sess.user.id)return;
    S.uid=sess.user.id;loadMe();
  },0);
});
})();
