(function(){
var CFG=window.KOTHA_CONFIG||{};
var AUTH=CFG.authMode==='phone'?'phone':'open';
var AREAS=['ধানমন্ডি','উত্তরা','মিরপুর','গুলশান','মোহাম্মদপুর','বনানী','বাড্ডা','মতিঝিল','অন্য এলাকা'];
var INTS=['বই পড়া','ভ্রমণ','রান্না','ক্রিকেট','গান','সিনেমা','ফটোগ্রাফি','ফুটবল'];
var REASONS=['ভুয়া প্রোফাইল মনে হচ্ছে','হয়রানি বা বিরক্ত করছে','অশালীন ছবি বা কথা','প্রতারণা বা টাকা চাইছে','অন্য কারণ'];
var S={step:'boot',phone:'',uid:null,me:null,tab:'find',f:{min:18,max:60,area:'',int:''},open:null,chats:{},msgs:[],msgsFor:null,found:[],foundLoaded:false,blocked:{},likes:{},users:{}};
var app=document.getElementById('app');
var auth,db,TS;
var unsubs=[],msgUnsub=null;
var READ={};
try{READ=JSON.parse(localStorage.getItem('kotha_read')||'{}')}catch(e){}

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
function en(s){return String(s).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)})}
function hue(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%360;return h}
function avatar(p,cls){return '<div class="av '+(cls||'')+'" aria-hidden="true" style="background:hsl('+hue(p.id)+' 45% 88%);color:hsl('+hue(p.id)+' 55% 24%)">'+esc((p.name||'?').charAt(0))+'</div>'}
function toast(t){var el=document.getElementById('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){el.hidden=true},3500)}
function fbErr(e){
  var c=(e&&e.code)||'';
  var m={'auth/operation-not-allowed':'Firebase-এ এই লগইন পদ্ধতি চালু করা হয়নি। Authentication থেকে চালু করুন।','auth/invalid-phone-number':'নম্বরটি সঠিক নয়।','auth/too-many-requests':'অনেকবার চেষ্টা হয়েছে, একটু পরে আবার করুন।','auth/invalid-verification-code':'কোডটি ভুল।','auth/code-expired':'কোডের মেয়াদ শেষ, আবার নম্বর দিন।','auth/unauthorized-domain':'এই ওয়েবসাইটের ঠিকানা Firebase-এর Authorized domains-এ যোগ করা হয়নি।','permission-denied':'অনুমতি নেই। Firestore rules ঠিকমতো বসানো হয়েছে কিনা দেখুন।','unavailable':'ইন্টারনেট সংযোগ নেই।'};
  return m[c]||(e&&e.message)||'কিছু একটা ভুল হয়েছে।';
}
function fail(e){try{console.error(e)}catch(x){}toast(fbErr(e))}
function cid(a,b){return [a,b].sort().join('_')}
function otherOf(id){var p=id.split('_');return p[0]===S.uid?p[1]:p[0]}
function ms(t){return t&&t.toMillis?t.toMillis():0}
function fmt(d){try{return bn(d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}catch(e){return ''}}
function getUser(uid){
  if(S.users[uid])return Promise.resolve(S.users[uid]);
  return db.collection('users').doc(uid).get().then(function(s){
    var u=s.exists?Object.assign({id:uid},s.data()):{id:uid,name:'ব্যবহারকারী',age:0,area:'',ints:[],bio:'',g:'m'};
    S.users[uid]=u;return u;
  }).catch(function(){return {id:uid,name:'ব্যবহারকারী',age:0,area:'',ints:[],bio:'',g:'m'}});
}
var VER='<span class="ver"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5"/><path d="m4.2 7.2 2 2 3.6-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>ছবি যাচাইকৃত</span>';
var LOGO='<svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="12" fill="#0F6B4F"/><path d="M10 12.5C10 11.1 11.1 10 12.5 10h11c1.4 0 2.5 1.1 2.5 2.5v7c0 1.4-1.1 2.5-2.5 2.5H18l-4 3.5V22h-1.5C11.1 22 10 20.9 10 19.5v-7Z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';

/* ---------- মডাল ---------- */
function modal(html){var m=document.getElementById('modal');m.innerHTML='<div class="overlay" data-act="mclose"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="mt">'+html+'</div></div>';m.hidden=false;var f=m.querySelector('button,input');if(f)f.focus()}
function mclose(){var m=document.getElementById('modal');m.hidden=true;m.innerHTML=''}

/* ---------- ভিউ ---------- */
function tabBtn(k,l){return '<button class="tab" data-act="tab" data-v="'+k+'"'+(S.tab===k?' aria-current="page"':'')+'>'+l+'</button>'}
function tabsHtml(){var n=unread();return tabBtn('find','খুঁজুন')+tabBtn('chats','চ্যাট'+(n?' ('+bn(n)+')':''))+tabBtn('me','আমার প্রোফাইল')}
function head(){return '<div class="top"><div class="brand">'+LOGO+'কথা</div>'+(S.step==='app'?'<nav class="tabs" id="tabs" aria-label="প্রধান মেনু">'+tabsHtml()+'</nav>':'')+'</div>'}
function updTabs(){var n=document.getElementById('tabs');if(n)n.innerHTML=tabsHtml()}
function unread(){var n=0;for(var id in S.chats){var c=S.chats[id];if((c.blockedBy||[]).indexOf(S.uid)>-1)continue;if(c.lastFrom&&c.lastFrom!==S.uid&&c.lastText&&ms(c.lastAt)>(READ[S.uid+id]||0))n++}return n}
function markRead(id){var c=S.chats[id];READ[S.uid+id]=Math.max(Date.now(),c?ms(c.lastAt):0)+1;try{localStorage.setItem('kotha_read',JSON.stringify(READ))}catch(e){}updTabs()}

function render(){
  var h=head();
  if(S.step==='boot')h+='<div class="card empty">লোড হচ্ছে…</div>';
  else if(S.step==='phone')h+=phoneView();
  else if(S.step==='code')h+=codeView();
  else if(S.step==='setup')h+=setupView();
  else h+=S.tab==='find'?findView():S.tab==='chats'?chatsView():meView();
  app.innerHTML=h;
  if(S.step==='app'&&S.tab==='find')results();
  if(S.step==='app'&&S.tab==='chats'){refreshList();ensureMsgs();thread()}
}

function phoneView(){return '<form class="card narrow" data-form="phone" novalidate><h1 class="big" style="font-size:30px">আপনার মোবাইল নম্বর দিন</h1><p class="note">'+(AUTH==='phone'?'নম্বরে একটা কোড যাবে, সেটা দিয়ে ঢুকবেন।':'শুধু নম্বর দিন, কোড বা পাসওয়ার্ড লাগবে না।')+'</p><div class="field"><label for="ph">মোবাইল নম্বর</label><div class="row"><span class="prefix">+৮৮০</span><input class="in" id="ph" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" value="'+esc(S.phone)+'"></div><div class="err" id="e" role="alert"></div></div><button class="btn" id="go" type="submit">'+(AUTH==='phone'?'কোড পাঠান':'ঢুকুন')+'</button><div id="rc"></div></form>'}
function codeView(){return '<form class="card narrow" data-form="code" novalidate><h1 class="big" style="font-size:30px">কোড লিখুন</h1><p class="note">০'+bn(S.phone.slice(1))+' নম্বরে ছয় সংখ্যার কোড পাঠানো হয়েছে।</p><div class="field"><label for="cd">যাচাইকরণ কোড</label><input class="in" id="cd" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><div class="err" id="e" role="alert"></div></div><button class="btn" type="submit">যাচাই করুন</button><button class="link" type="button" data-act="back-phone">নম্বর বদলান</button></form>'}
function setupView(){
  var a=AREAS.map(function(x){return '<option>'+x+'</option>'}).join('');
  var c=INTS.map(function(x){return '<label class="chip"><input type="checkbox" name="int" value="'+x+'">'+x+'</label>'}).join('');
  return '<form class="card narrow" data-form="setup" novalidate><h1 class="big" style="font-size:30px">প্রোফাইল বানান</h1>'+
  '<div class="field"><label for="nm">নাম বা ডাকনাম</label><input class="in" id="nm" maxlength="24" autocomplete="given-name"></div>'+
  '<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="legend">আপনি</legend><div class="chips"><label class="chip"><input type="radio" name="g" value="m">ছেলে</label><label class="chip"><input type="radio" name="g" value="f">মেয়ে</label></div></fieldset>'+
  '<div class="field"><label for="ag">বয়স</label><input class="in" id="ag" type="number" min="18" max="70" inputmode="numeric" placeholder="১৮ বা তার বেশি"></div>'+
  '<div class="field"><label for="ar">এলাকা</label><select class="in" id="ar">'+a+'</select></div>'+
  '<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="legend">আগ্রহ</legend><div class="chips">'+c+'</div></fieldset>'+
  '<div class="field"><label for="bi">নিজের সম্পর্কে দু-এক লাইন</label><textarea class="in" id="bi" maxlength="140"></textarea></div>'+
  '<div class="err" id="e" role="alert"></div><button class="btn" id="go" type="submit">প্রোফাইল তৈরি করুন</button></form>';
}

function findView(){
  var f=S.f;
  var ar='<option value="">সব এলাকা</option>'+AREAS.map(function(x){return '<option'+(f.area===x?' selected':'')+'>'+x+'</option>'}).join('');
  var it='<option value="">সব আগ্রহ</option>'+INTS.map(function(x){return '<option'+(f.int===x?' selected':'')+'>'+x+'</option>'}).join('');
  var rule=S.me.g==='m'?'<p class="note" style="margin-bottom:16px">মেয়েদের নিরাপত্তার জন্য মেয়েরা আগে মেসেজ করলে তবেই কথা শুরু হয়। আপনি প্রোফাইল পছন্দ করে রাখতে পারেন।</p>':'';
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
  db.collection('users').where('g','==',want).limit(60).get().then(function(qs){
    S.found=qs.docs.map(function(d){return Object.assign({id:d.id},d.data())}).filter(function(u){return u.id!==S.uid});
    S.found.forEach(function(u){S.users[u.id]=u});
    S.foundLoaded=true;if(S.step==='app'&&S.tab==='find')results();
  }).catch(function(e){S.foundLoaded=true;fail(e);if(S.tab==='find')results()});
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
    else if(S.me.g==='f')act='<button class="btn sm" data-act="startchat" data-id="'+p.id+'">কথা শুরু করুন</button>';
    else act='<button class="btn sm ghost" data-act="like" data-id="'+p.id+'" aria-pressed="'+liked+'">'+(liked?'পছন্দ করেছেন':'পছন্দ করুন')+'</button>';
    return '<article class="card prof"><div class="ph">'+avatar(p)+'<div style="min-width:0"><div class="name">'+esc(p.name)+(p.ver?VER:'')+'</div><div class="meta">'+bn(p.age)+' বছর · '+esc(p.area)+'</div></div></div>'+
     '<p>'+esc(p.bio)+'</p><div class="chips" style="gap:6px">'+(p.ints||[]).map(function(i){return '<span class="tag">'+esc(i)+'</span>'}).join('')+'</div>'+
     '<div class="acts">'+act+'<button class="btn sm warn" data-act="report" data-id="'+p.id+'">রিপোর্ট</button><button class="btn sm warn" data-act="block" data-id="'+p.id+'">ব্লক</button></div></article>';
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
  var ids=visibleChats();
  if(!ids.length){el.innerHTML='<div class="card empty">'+(S.me.g==='m'?'এখনো কেউ মেসেজ করেননি। মেয়েরা আগে মেসেজ করলে এখানে দেখা যাবে।':'এখনো কোনো কথা শুরু হয়নি। "খুঁজুন" থেকে কাউকে বেছে নিন।')+'</div>';return}
  el.innerHTML=ids.map(function(id){var c=S.chats[id],p=S.users[otherOf(id)]||{id:otherOf(id),name:'…'};
    return '<button class="citem" data-act="openchat" data-id="'+id+'"'+(S.open===id?' aria-current="true"':'')+'>'+avatar(p,'sm')+'<span class="t"><b>'+esc(p.name)+'</b><span class="last">'+esc(c.lastText)+'</span></span></button>'}).join('');
}
function ensureMsgs(){
  if(!S.open){return}
  if(S.msgsFor===S.open&&msgUnsub)return;
  if(msgUnsub){msgUnsub();msgUnsub=null}
  S.msgsFor=S.open;S.msgs=[];
  var id=S.open;
  msgUnsub=db.collection('chats').doc(id).collection('messages').orderBy('t').onSnapshot(function(qs){
    if(S.open!==id)return;
    S.msgs=qs.docs.map(function(d){return d.data({serverTimestamps:'estimate'})});
    thread();markRead(id);
  },fail);
}
function thread(){
  var el=document.getElementById('thread');if(!el)return;
  if(!S.open){el.innerHTML='<div class="empty">একটা চ্যাট বেছে নিন।</div>';return}
  var id=S.open,oid=otherOf(id),p=S.users[oid]||{id:oid,name:'…',ints:[]},c=S.chats[id]||{},locked=(c.blockedBy||[]).length>0;
  var old=document.getElementById('msg'),val=old?old.value:'',had=old&&document.activeElement===old;
  el.innerHTML='<div class="th"><button class="btn sm ghost back" data-act="backlist">‹ ফিরুন</button>'+avatar(p,'sm')+'<div class="grow"><b>'+esc(p.name)+'</b><div class="meta">'+esc(p.area||'')+(p.ver?' · যাচাইকৃত':'')+'</div></div>'+
   '<button class="btn sm ghost" data-act="call">ভিডিও কল</button><button class="btn sm warn" data-act="report" data-id="'+oid+'">রিপোর্ট</button><button class="btn sm warn" data-act="block" data-id="'+oid+'">ব্লক</button></div>'+
   '<div class="msgs" id="msgs" role="log" aria-live="polite">'+S.msgs.map(function(m){var d=m.t&&m.t.toDate?m.t.toDate():new Date();return '<div class="m '+(m.from===S.uid?'me':'them')+'">'+esc(m.x)+'<small>'+fmt(d)+'</small></div>'}).join('')+'</div>'+
   (locked?'<div class="lock">এই চ্যাটে আর মেসেজ পাঠানো যাবে না।</div>':'<form class="sendf" data-form="send"><label for="msg" style="position:absolute;left:-9999px">মেসেজ লিখুন</label><input class="in" id="msg" autocomplete="off" placeholder="একটা মেসেজ লিখুন…" maxlength="500"><button class="btn" type="submit">পাঠান</button></form>');
  var m=document.getElementById('msgs');m.scrollTop=m.scrollHeight;
  var n=document.getElementById('msg');if(n){n.value=val;if(had)n.focus()}
}
function meView(){
  var m=S.me;
  return '<div class="card narrow" style="margin-top:0"><div class="ph"><div class="av" style="background:var(--accent-soft);color:var(--accent-text)" aria-hidden="true">'+esc(m.name.charAt(0))+'</div><div><div class="name">'+esc(m.name)+'</div><div class="meta">'+bn(m.age)+' বছর · '+esc(m.area)+' · '+(m.g==='m'?'ছেলে':'মেয়ে')+'</div></div></div>'+
  '<p>'+esc(m.bio||'কোনো পরিচিতি লেখা হয়নি।')+'</p><div class="chips" style="gap:6px">'+(m.ints||[]).map(function(i){return '<span class="tag">'+esc(i)+'</span>'}).join('')+'</div>'+
  (AUTH==='open'?'<p class="note">আপনি কোড ছাড়া ঢুকেছেন। এই ব্রাউজারের তথ্য মুছে গেলে বা অন্য ফোনে খুললে এই অ্যাকাউন্ট ফিরে পাওয়া যাবে না।</p>':'')+
  '<p class="note">ব্লক করা: '+bn(Object.keys(S.blocked).length)+' জন</p>'+
  '<div class="row" style="flex-wrap:wrap">'+(AUTH==='phone'?'<button class="btn ghost" data-act="logout">বের হন</button>':'')+'<button class="btn warn" data-act="delacc">অ্যাকাউন্ট মুছুন</button></div></div>';
}

/* ---------- ডেটা ---------- */
function stopAll(){unsubs.forEach(function(u){try{u()}catch(e){}});unsubs=[];if(msgUnsub){msgUnsub();msgUnsub=null}S.msgsFor=null}
function enterApp(){
  stopAll();S.step='app';S.tab='find';S.open=null;
  unsubs.push(db.collection('chats').where('members','array-contains',S.uid).onSnapshot(function(qs){
    var c={};qs.forEach(function(d){c[d.id]=d.data()});S.chats=c;
    Promise.all(Object.keys(c).map(function(id){return getUser(otherOf(id))})).then(function(){
      Object.keys(c).forEach(function(id){handleCall(id,c[id])});
      if(S.step!=='app')return;
      updTabs();
      if(S.tab==='chats'){refreshList();if(S.open)thread();else if(window.innerWidth>720){render()}}
      if(S.tab==='find')results();
    });
  },fail));
  unsubs.push(db.collection('users').doc(S.uid).collection('blocked').onSnapshot(function(qs){S.blocked={};qs.forEach(function(d){S.blocked[d.id]=true});if(S.tab==='find')results()},fail));
  unsubs.push(db.collection('users').doc(S.uid).collection('likes').onSnapshot(function(qs){S.likes={};qs.forEach(function(d){S.likes[d.id]=true});if(S.tab==='find')results()},fail));
  loadFound();render();
}
function loadMe(){
  db.collection('users').doc(S.uid).get().then(function(s){
    if(s.exists){S.me=Object.assign({id:S.uid},s.data());enterApp()}
    else{S.step='setup';render()}
  }).catch(function(e){fail(e);S.step='phone';render()});
}
function startChat(pid){
  var id=cid(S.uid,pid),ref=db.collection('chats').doc(id),p=S.users[pid]||{name:''};
  var first='আসসালামু আলাইকুম, '+p.name+'। কেমন আছেন?';
  ref.set({members:[S.uid,pid].sort(),startedBy:S.uid,blockedBy:[],lastText:'',lastFrom:S.uid,lastAt:TS()})
   .then(function(){return ref.collection('messages').add({from:S.uid,x:first,t:TS()})})
   .then(function(){return ref.update({lastText:first,lastFrom:S.uid,lastAt:TS()})})
   .then(function(){S.open=id;S.tab='chats';render()})
   .catch(fail);
}
function sendMsg(x){
  var id=S.open,ref=db.collection('chats').doc(id);
  return ref.collection('messages').add({from:S.uid,x:x,t:TS()}).then(function(){return ref.update({lastText:x,lastFrom:S.uid,lastAt:TS()})}).catch(fail);
}
function doBlock(pid){
  var id=cid(S.uid,pid),w=[db.collection('users').doc(S.uid).collection('blocked').doc(pid).set({t:TS()})];
  if(S.chats[id])w.push(db.collection('chats').doc(id).update({blockedBy:firebase.firestore.FieldValue.arrayUnion(S.uid)}));
  return Promise.all(w).then(function(){if(S.open===id){S.open=null;if(msgUnsub){msgUnsub();msgUnsub=null;S.msgsFor=null}}});
}

/* ---------- ভিডিও কল ---------- */
var shownCalls={};
var pc=null,localStream=null,callId=null,callChat=null,role=null,iceUnsub=null,pendingIce=[],ringT=null;
function iceServers(){var a=[{urls:'stun:stun.l.google.com:19302'}];if(CFG.turn&&CFG.turn.urls)a.push(CFG.turn);return a}
function getMedia(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject({message:'ক্যামেরা চালাতে HTTPS ঠিকানা লাগে।'});
  return navigator.mediaDevices.getUserMedia({video:true,audio:true}).then(function(s){localStream=s}).catch(function(){throw {message:'ক্যামেরা বা মাইকের অনুমতি দেওয়া হয়নি।'}});
}
function showCallUI(text){
  var d=document.getElementById('callui');
  if(!d){d=document.createElement('div');d.id='callui';d.className='callui';
    d.innerHTML='<video id="rv" autoplay playsinline></video><video id="lv" autoplay muted playsinline></video><div class="ctext" id="ctext" role="status"></div><div class="cbtns"><button class="btn sm" data-act="mute" id="bmute">মাইক বন্ধ</button><button class="btn sm" data-act="cam" id="bcam">ক্যামেরা বন্ধ</button><button class="btn sm warn" style="background:#fff" data-act="hang">কল কাটুন</button></div>';
    document.body.appendChild(d)}
  document.getElementById('lv').srcObject=localStream;document.getElementById('ctext').textContent=text;
}
function setCallText(t){var e=document.getElementById('ctext');if(e)e.textContent=t}
function makePC(chat){
  pc=new RTCPeerConnection({iceServers:iceServers()});pendingIce=[];
  pc.onicecandidate=function(e){if(e.candidate)db.collection('chats').doc(chat).collection('ice').add({from:S.uid,callId:callId,c:e.candidate.toJSON()}).catch(function(){})};
  pc.ontrack=function(e){var rv=document.getElementById('rv');if(rv&&rv.srcObject!==e.streams[0]){rv.srcObject=e.streams[0];setCallText('সংযুক্ত')}};
  pc.onconnectionstatechange=function(){if(pc&&pc.connectionState==='failed'){toast('সংযোগ হয়নি। দুজনের নেটওয়ার্ক আলাদা হলে TURN সার্ভার লাগতে পারে।');hangUp()}};
  localStream.getTracks().forEach(function(t){pc.addTrack(t,localStream)});
  iceUnsub=db.collection('chats').doc(chat).collection('ice').onSnapshot(function(qs){qs.docChanges().forEach(function(ch){if(ch.type!=='added')return;var d=ch.doc.data();if(d.from===S.uid||d.callId!==callId)return;addIce(d.c)})});
}
function addIce(c){if(pc&&pc.remoteDescription&&pc.remoteDescription.type)pc.addIceCandidate(new RTCIceCandidate(c)).catch(function(){});else pendingIce.push(c)}
function flushIce(){var a=pendingIce;pendingIce=[];a.forEach(addIce)}
function cleanupCall(){
  clearTimeout(ringT);
  if(iceUnsub){iceUnsub();iceUnsub=null}
  if(pc){try{pc.close()}catch(e){}pc=null}
  if(localStream){localStream.getTracks().forEach(function(t){t.stop()});localStream=null}
  var d=document.getElementById('callui');if(d)d.remove();
  callId=null;callChat=null;role=null;pendingIce=[];
}
function setStatus(chat,status){return db.collection('chats').doc(chat).update({'call.status':status}).catch(function(){})}
function hangUp(){var c=callChat;cleanupCall();if(c)setStatus(c,'ended')}
function callErr(e){var c=callChat;cleanupCall();if(c)setStatus(c,'ended');toast(fbErr(e))}
function startCall(){
  var id=S.open;if(!id||pc)return;
  if((S.chats[id]&&(S.chats[id].blockedBy||[]).length)){toast('এই চ্যাটে কল করা যাবে না।');return}
  getMedia().then(function(){
    role='caller';callId=String(Date.now());callChat=id;showCallUI('কল করা হচ্ছে…');makePC(id);
    return pc.createOffer();
  }).then(function(o){return pc.setLocalDescription(o)}).then(function(){
    ringT=setTimeout(function(){toast('কেউ ধরেননি');hangUp()},45000);
    return db.collection('chats').doc(id).update({call:{id:callId,from:S.uid,status:'ringing',at:Date.now(),offer:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}}});
  }).catch(callErr);
}
function acceptCall(id,call){
  mclose();
  getMedia().then(function(){
    role='callee';callId=call.id;callChat=id;showCallUI('সংযুক্ত হচ্ছে…');makePC(id);
    return pc.setRemoteDescription(call.offer);
  }).then(function(){flushIce();return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){
    return db.collection('chats').doc(id).update({'call.status':'accepted','call.answer':{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  }).catch(callErr);
}
function handleCall(id,c){
  var call=c.call;
  if(!call){if(callChat===id&&pc)cleanupCall();return}
  if(callChat===id&&callId===call.id){
    if(role==='caller'&&call.status==='accepted'&&call.answer&&pc&&!pc.remoteDescription){clearTimeout(ringT);pc.setRemoteDescription(call.answer).then(flushIce).catch(callErr);setCallText('সংযুক্ত হচ্ছে…')}
    if(call.status==='ended'||call.status==='declined'){toast(call.status==='declined'?'কল ধরা হয়নি':'কল শেষ হয়েছে');cleanupCall()}
    return;
  }
  var m=document.getElementById('modal');
  if(call.status==='ringing'&&call.from!==S.uid&&!pc&&Date.now()-call.at<60000){
    if(!shownCalls[call.id]){
      shownCalls[call.id]=1;
      var p=S.users[call.from]||{name:'কেউ'};
      modal('<h2 id="mt" style="font-size:22px">'+esc(p.name)+' ভিডিও কল করছেন</h2><div class="row" style="flex-wrap:wrap"><button class="btn" data-act="accept" data-id="'+id+'">ধরুন</button><button class="btn warn" data-act="decline" data-id="'+id+'">কাটুন</button></div>');
      m.setAttribute('data-call',call.id);
    }
  }else if(call.status!=='ringing'&&m.getAttribute('data-call')===call.id){mclose();m.removeAttribute('data-call')}
}

/* ---------- ঘটনা ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-act]');if(!t)return;
  var a=t.getAttribute('data-act'),id=t.getAttribute('data-id');
  if(a==='mclose'){if(e.target!==t)return;mclose();return}
  if(a==='mcancel'){mclose();return}
  if(a==='tab'){S.tab=t.getAttribute('data-v');render();return}
  if(a==='back-phone'){S.step='phone';render();return}
  if(a==='refresh'){loadFound();results();return}
  if(a==='startchat'){startChat(id);return}
  if(a==='openchat'){S.open=id;S.tab='chats';render();return}
  if(a==='backlist'){S.open=null;if(msgUnsub){msgUnsub();msgUnsub=null;S.msgsFor=null}render();return}
  if(a==='like'){var r=db.collection('users').doc(S.uid).collection('likes').doc(id);(S.likes[id]?r.delete():r.set({t:TS()}).then(function(){toast('পছন্দ করে রাখা হয়েছে')})).catch(fail);return}
  if(a==='block'){var p=S.users[id]||{name:''};modal('<h2 id="mt" style="font-size:22px">'+esc(p.name)+'কে ব্লক করবেন?</h2><p>ব্লক করলে তাঁর প্রোফাইল আর চ্যাট আপনার কাছে দেখা যাবে না এবং তিনি মেসেজ পাঠাতে পারবেন না।</p><div class="row" style="flex-wrap:wrap"><button class="btn warn" data-act="doblock" data-id="'+id+'">ব্লক করুন</button><button class="btn ghost" data-act="mcancel">বাতিল</button></div>');return}
  if(a==='doblock'){doBlock(id).then(function(){mclose();toast('ব্লক করা হয়েছে');render()}).catch(fail);return}
  if(a==='report'){var q=S.users[id]||{name:''};modal('<h2 id="mt" style="font-size:22px">'+esc(q.name)+'কে রিপোর্ট করুন</h2><form data-form="report" data-id="'+id+'"><div class="opts" role="radiogroup" aria-label="কারণ">'+REASONS.map(function(r,i){return '<label class="opt"><input type="radio" name="r" value="'+r+'"'+(i===0?' checked':'')+'>'+r+'</label>'}).join('')+'</div><label class="opt" style="margin:8px 0"><input type="checkbox" id="alsob" checked style="accent-color:var(--accent);width:20px;height:20px">একই সাথে ব্লকও করুন</label><div class="row" style="flex-wrap:wrap"><button class="btn" type="submit">রিপোর্ট পাঠান</button><button class="btn ghost" type="button" data-act="mcancel">বাতিল</button></div></form>');return}
  if(a==='call'){startCall();return}
  if(a==='hang'){hangUp();return}
  if(a==='mute'){if(localStream){var on=localStream.getAudioTracks().some(function(x){return x.enabled});localStream.getAudioTracks().forEach(function(x){x.enabled=!on});t.textContent=on?'মাইক চালু':'মাইক বন্ধ'}return}
  if(a==='cam'){if(localStream){var on2=localStream.getVideoTracks().some(function(x){return x.enabled});localStream.getVideoTracks().forEach(function(x){x.enabled=!on2});t.textContent=on2?'ক্যামেরা চালু':'ক্যামেরা বন্ধ'}return}
  if(a==='accept'){var call=S.chats[id]&&S.chats[id].call;if(call)acceptCall(id,call);else mclose();return}
  if(a==='decline'){mclose();setStatus(id,'declined');return}
  if(a==='logout'){stopAll();auth.signOut().then(function(){S.me=null;S.uid=null;S.chats={};S.found=[];S.step='phone';render()});return}
  if(a==='delacc'){modal('<h2 id="mt" style="font-size:22px">অ্যাকাউন্ট মুছে ফেলবেন?</h2><p>আপনার প্রোফাইল মুছে যাবে এবং আর ফিরে পাওয়া যাবে না।</p><div class="row" style="flex-wrap:wrap"><button class="btn warn" data-act="dodel">মুছে ফেলুন</button><button class="btn ghost" data-act="mcancel">বাতিল</button></div>');return}
  if(a==='dodel'){
    var u=S.uid,ref=db.collection('users').doc(u);
    stopAll();
    ref.collection('private').doc('info').delete().then(function(){return ref.delete()}).then(function(){return auth.currentUser.delete().catch(function(){return auth.signOut()})}).then(function(){mclose();S.me=null;S.uid=null;S.chats={};S.step='phone';render();toast('অ্যাকাউন্ট মুছে ফেলা হয়েছে')}).catch(fail);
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
    if(AUTH==='phone'){
      if(!window.kRV)window.kRV=new firebase.auth.RecaptchaVerifier('rc',{size:'invisible'});
      auth.signInWithPhoneNumber('+88'+v,window.kRV).then(function(r){window.kConf=r;S.step='code';render()}).catch(function(x){err.textContent=fbErr(x);btn.disabled=false;try{window.kRV.clear()}catch(z){}window.kRV=null});
    }else{
      auth.signInAnonymously().catch(function(x){err.textContent=fbErr(x);btn.disabled=false});
    }
    return;
  }
  if(k==='code'){
    var cd=en(document.getElementById('cd').value).replace(/\D/g,'');
    if(cd.length<6){err.textContent='ছয় সংখ্যার কোড লিখুন।';return}
    window.kConf.confirm(cd).catch(function(x){err.textContent=fbErr(x)});return;
  }
  if(k==='setup'){
    var nm=document.getElementById('nm').value.trim(),g=(f.querySelector('input[name="g"]:checked')||{}).value,ag=parseInt(en(document.getElementById('ag').value),10);
    if(!nm){err.textContent='নাম লিখুন।';return}
    if(!g){err.textContent='ছেলে নাকি মেয়ে, বেছে নিন।';return}
    if(!(ag>=18&&ag<=70)){err.textContent='বয়স ১৮ থেকে ৭০ এর মধ্যে দিন। এই সাইট শুধু প্রাপ্তবয়স্কদের জন্য।';return}
    var ints=[].slice.call(f.querySelectorAll('input[name="int"]:checked')).map(function(x){return x.value});
    var me={name:nm,g:g,age:ag,area:document.getElementById('ar').value,ints:ints,bio:document.getElementById('bi').value.trim(),ver:false};
    document.getElementById('go').disabled=true;
    var ref=db.collection('users').doc(S.uid),b=db.batch();
    b.set(ref,Object.assign({createdAt:TS()},me));
    b.set(ref.collection('private').doc('info'),{phone:S.phone||''});
    b.commit().then(function(){S.me=Object.assign({id:S.uid},me);enterApp()}).catch(function(x){document.getElementById('go').disabled=false;err.textContent=fbErr(x)});
    return;
  }
  if(k==='send'){
    var inp=document.getElementById('msg'),x=inp.value.trim();if(!x||!S.open)return;
    inp.value='';sendMsg(x);return;
  }
  if(k==='report'){
    var pid=f.getAttribute('data-id'),r=f.querySelector('input[name="r"]:checked').value,bl=document.getElementById('alsob').checked;
    db.collection('reports').add({by:S.uid,against:pid,reason:r,t:TS()}).then(function(){return bl?doBlock(pid):null}).then(function(){mclose();toast(bl?'রিপোর্ট জমা হয়েছে এবং ব্লক করা হয়েছে':'রিপোর্ট জমা হয়েছে');render()}).catch(fail);
    return;
  }
});
document.addEventListener('input',function(e){
  var t=e.target,id=t.id;
  if(id==='fmin'||id==='fmax'){var v=parseInt(en(t.value),10);if(isNaN(v))return;S.f[id==='fmin'?'min':'max']=v;results()}
  else if(id==='far'){S.f.area=t.value;results()}
  else if(id==='fint'){S.f.int=t.value;results()}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.getElementById('modal').hidden)mclose()});

/* ---------- শুরু ---------- */
function ready(){var c=CFG.firebase;return c&&c.apiKey&&String(c.apiKey).indexOf('YOUR')<0&&c.projectId}
if(!ready()){
  app.innerHTML=head()+'<div class="card narrow"><h1 style="font-size:26px">Firebase এখনো বসানো হয়নি</h1><p>firebase-config.js ফাইলে আপনার Firebase প্রজেক্টের তথ্য বসান। কীভাবে করতে হবে তা SETUP.txt ফাইলে ধাপে ধাপে লেখা আছে।</p></div>';
  return;
}
firebase.initializeApp(CFG.firebase);
auth=firebase.auth();db=firebase.firestore();TS=firebase.firestore.FieldValue.serverTimestamp;
render();
auth.onAuthStateChanged(function(u){
  if(!u){stopAll();S.uid=null;S.me=null;if(S.step!=='code'){S.step='phone';render()}return}
  S.uid=u.uid;loadMe();
});
})();
