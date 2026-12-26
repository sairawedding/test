const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], on=(id,f)=>$(id).addEventListener('click',f)
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let te=false,opened=false,busy=false,blessing=false,showered=false
const lang=(en,t)=>te?t:en
const SCRIPT_URL='https://script.google.com/macros/s/AKfycbxqt_PMLebzFEfc2YALZgWw5exE56Ip-WvZbMoQM4t4eW7uguzT_E6XeldeRQdDYbzsgA/exec'
const VERSION='Royal plum TEST'
const sound=$('#sound'), audio=$('#audio')
let muted=false,playing=false
try{muted=sessionStorage.getItem('saira-muted')==='yes'}catch{}
function audioUI(){
 const active=playing&&!muted
 sound.setAttribute('aria-pressed',String(active))
 sound.setAttribute('aria-label',active?lang('Mute music','సంగీతం ఆపండి'):lang('Play music','సంగీతం వినండి'))
 $('.soundText').textContent=active?lang('Mute','ఆపు'):muted?lang('Unmute','విను'):lang('Play','విను')
}
function soundtrack(){
 if(muted)return
 audio.play().catch(()=>{})
}
function storeMute(value){
 muted=value
 try{sessionStorage.setItem('saira-muted',value?'yes':'no')}catch{}
}
audio.addEventListener('play',()=>{playing=true;audioUI()})
audio.addEventListener('pause',()=>{playing=false;audioUI()})
function toggleSong(){
 if(playing){storeMute(true);audio.pause()}else{storeMute(false);soundtrack()}
 audioUI()
}
on('#sound',()=>{
 if(!opened&&!busy){storeMute(false);enter();return}
 toggleSong()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)audio.pause()})
audioUI()
function visitorId(){
 let v
 try{v=localStorage.getItem('saira-visitor')}catch{}
 if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);try{localStorage.setItem('saira-visitor',v)}catch{}}
 return v
}
const device=/iPhone|iPad/.test(navigator.userAgent)?'iPhone/iPad':/Android/.test(navigator.userAgent)?'Android':'Computer'
function ping(type,extra){
 fetch(SCRIPT_URL,{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({type,visitor:visitorId(),lang:te?'te':'en',device,version:VERSION,...extra})}).catch(()=>{})
}
async function send(data){
 const r=await fetch(SCRIPT_URL,{method:'POST',body:JSON.stringify({visitor:visitorId(),lang:te?'te':'en',version:VERSION,...data})})
 return r.json()
}
ping('visit')
const translations=$$('[data-te]').map(x=>[x,x.innerHTML])
on('#language',()=>{
 te=!te;document.documentElement.lang=lang('en','te')
 for(const [x,en] of translations)x.innerHTML=lang(en,x.dataset.te)
 $('#language').textContent=lang('తెలుగు','English');$('#language').lang=lang('te','en')
 $('#home').ariaLabel=lang('Invitation cover','ఆహ్వానం')
 $('#scratch').ariaLabel=lang('Reveal our hashtag','హ్యాష్‌ట్యాగ్ చూడండి')
 audioUI();timer();hint();thanks();blessUI();updateSteps()
})
const book=$('#book'),cover=$('#cover'),main=$('main')
function enter(){
 if(busy||opened)return;busy=true;soundtrack();ping('opened')
 
 window.scrollTo(0,0)
 const finish=()=>{
  book.hidden=true;book.querySelectorAll('.leaf').forEach(x=>x.remove());cover.hidden=false
  main.inert=false;document.body.classList.remove('closed');busy=false;opened=true
  $('#family').setAttribute('tabindex','-1');$('#family').focus({preventScroll:true})
 }
 if(!motion){finish();return}
 const leaves=[-1,1].map(sign=>{
  const page=document.createElement('div'),paper=cover.cloneNode(true)
  paper.removeAttribute('id');paper.className='copy';paper.querySelector('#open').removeAttribute('id')
  paper.querySelector('button').className='primary fakeopen';paper.inert=true;page.className='leaf';page.append(paper);book.append(page)
  return page.animate([{transform:'rotateY(0)'},{transform:'rotateY('+sign*109+'deg)'}],{duration:1640,easing:'cubic-bezier(.53,.02,.19,1)',fill:'forwards'}).finished
 })
 cover.hidden=true
 $('.inside').animate([{opacity:0,transform:'translateY(16px) scale(.93)'},{opacity:1,transform:'none'}],{duration:1600,delay:380,fill:'backwards'})
 burst(w<600?27:56);Promise.all(leaves).then(finish)
}
on('#open',enter)
function reset(){
 if(!opened||busy)return
 opened=false;document.body.classList.add('closed');window.scrollTo(0,0);book.hidden=false;main.inert=true
 if(motion)book.animate([{opacity:0},{opacity:1}],{duration:630})
 $('#open').focus({preventScroll:true});resetGold();showered=false;thanks()
}
on('#replay',reset);on('#home',reset)
on('#eventsLink',()=>$('#events').scrollIntoView({behavior:motion?'smooth':'instant'}))
function timer(){
 const remaining=Math.max(0,Math.floor((Date.parse('2027-02-12T11:06:00-05:00')-Date.now())/1000))
 const units=lang(['Days','Hours','Minutes','Seconds'],['రోజులు','గంటలు','నిమిషాలు','సెకన్లు'])
 $('#countdown').innerHTML=remaining?[remaining/86400,remaining/3600%24,remaining/60%60,remaining%60].map((x,i)=>'<span>'+String(Math.floor(x)).padStart(2,'0')+'<small>'+units[i]+'</small></span>').join(''):lang('Thank you for your blessings!','మీ ఆశీస్సులకు ధన్యవాదాలు!')
}
timer();setInterval(timer,1000)
const petals=$('#petals'),ctx=petals.getContext('2d'),rand=Math.random
let w,h,flowers=[],last=0,raf=0
function resize(){
 const d=Math.min(devicePixelRatio,2);w=innerWidth;h=innerHeight;petals.width=w*d;petals.height=h*d;ctx.setTransform(d,0,0,d,0,0)
}
function petal(start=false,shower=false){
 return {x:rand()*w,y:start?rand()*h:-30,z:rand()*520-300,angle:rand()*6,spin:.7+rand()*1.6,speed:shower?140+rand()*250:28+rand()*32,amplitude:14+30*rand(),size:4+rand()*6,color:Math.floor(rand()*4),shower}
}
function burst(n){if(!motion)return;for(let i=0;i<n;i++)flowers.push(petal(false,true));start()}
function start(){if(!raf&&motion)raf=requestAnimationFrame(frame)}
function frame(t){
 raf=0;const dt=Math.min(.045,(t-last)/1000);last=t;ctx.clearRect(0,0,w,h)
 flowers=flowers.filter(f=>{
  const a=f.angle+=dt*f.spin,depth=800/(800-f.z-45*Math.sin(a))
  f.y+=f.speed*dt*depth
  if(f.y>h+45){if(f.shower||opened)return false;Object.assign(f,petal())}
  if(opened&&!f.shower)return false
  let x=f.x+Math.sin(a*.8)*f.amplitude,y=f.y,r=f.size*depth
  if(!opened&&!f.shower){
   const nx=x/w,ny=y/h
   if(w<=h&&nx>.18&&nx<.81&&ny>.07&&ny<.32)return true
   if(w>h&&nx>.51&&nx<.95&&ny>.08&&ny<.61)return true
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r*(.15+.85*Math.abs(Math.cos(a*.82))))
  ctx.globalAlpha=f.shower?.7:.63
  if(!f.shower&&((w>h&&x<w*.42&&y>h*.18&&y<h*.83)||(w<=h&&y>h*.53)))ctx.globalAlpha=.16
  let g=ctx.createLinearGradient(-1,0,1,1);g.addColorStop(0,['#dd1662','#ff9347','#ac47b3','#ffb61b'][f.color]);g.addColorStop(1,['#ffbaad','#fff2ac','#ffbadd','#ffdc79'][f.color]);ctx.fillStyle=g
  ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.4,-.86,1.25,-.75,1,.22);ctx.bezierCurveTo(.87,.98,-.2,.61,-1,0);ctx.fill();ctx.restore();return true
 })
 if(flowers.length)start()
}
resize();window.addEventListener('resize',resize)
function drift(){flowers=Array.from({length:w<700?17:31},()=>petal(true));start()}
drift();$('#home').addEventListener('click',drift);$('#replay').addEventListener('click',drift)
const rice=$('#rice'),rc=rice.getContext('2d');rice.width=rice.height=850
let rain=0
let blessings=0,pendingBless=0
function blessUI(){$('#blessCount').textContent=blessings?lang(blessings.toLocaleString()+' blessings showered so far',blessings.toLocaleString()+' ఆశీస్సులు ఇప్పటివరకు కురిశాయి'):''}
fetch(SCRIPT_URL+'?action=stats').then(r=>r.json()).then(d=>{if(d&&d.blessings){blessings+=Number(d.blessings)||0;blessUI()}}).catch(()=>{})
setInterval(()=>{if(pendingBless){ping('bless',{count:pendingBless});pendingBless=0}},4000)
addEventListener('pagehide',()=>{if(pendingBless){ping('bless',{count:pendingBless});pendingBless=0}})
function thanks(){$('#thanks').textContent=showered?lang('Thank you for your blessings!','మీ ఆశీస్సులకు ధన్యవాదాలు!'):''}
function shower(){
 showered=true;thanks();blessings++;pendingBless++;blessUI();if(!motion)return
 if(innerWidth<901) $('.ritual').scrollIntoView({block:'start',behavior:'smooth'})
 riceFall()
}
function riceFall(){
 if(!motion)return
 burst(50);celebrate($('.ritual'));cancelAnimationFrame(rain);let begun=performance.now()
 const grains=Array.from({length:510},(_,i)=>({x:rand()*850,y:-6,dx:rand()*200-100,delay:rand()*1.8,a:rand()*9,c:['#ffc113','#ffea74','#fff4c9','#ea8b09'][i%4]}))
 function fall(now){
  let t=(now-begun)*.001;rc.clearRect(0,0,850,850)
  grains.forEach(g=>{let age=t-g.delay;if(age<0)return;let y=g.y+600*age*age;if(y>850)return
   let x=g.x+g.dx*age;if((x>160&&x<284&&y>245&&y<354)||(x>520&&x<627&&y>300&&y<417))return;rc.save();rc.translate(x,y);rc.rotate(g.a+age*6);rc.globalAlpha=Math.min(1,(850-y)/260);rc.fillStyle=g.c;rc.beginPath();rc.ellipse(0,0,2.4,6,0,0,Math.PI*2);rc.fill();rc.restore()
  });if(t<3.2)rain=requestAnimationFrame(fall)
 }rain=requestAnimationFrame(fall)
}
on('#shower',shower);on('.ritual',shower)

const fx=document.createElement('canvas');fx.setAttribute('aria-hidden','true');fx.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';document.body.append(fx)
const fc=fx.getContext('2d');let FW=0,FH=0,bits=[],fxOn=false
function fxSize(){const d=Math.min(devicePixelRatio,2);FW=innerWidth;FH=innerHeight;fx.width=FW*d;fx.height=FH*d;fc.setTransform(d,0,0,d,0,0)}
fxSize();addEventListener('resize',fxSize)
const paper=['#f6d898','#d4ae5c','#f6679f','#c8102e','#ff9347','#de9cfe','#ffffff']
const pickC=a=>a[Math.floor(rand()*a.length)]
function cannon(left){for(let i=0;i<90;i++){const ang=left?-1.05+(rand()-.5)*.9:-Math.PI+1.05+(rand()-.5)*.9,sp=9+rand()*9;bits.push({k:'c',x:left?0:FW,y:FH,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-4,r:rand()*6,vr:(rand()-.5)*.4,w:6+rand()*7,h:4+rand()*6,c:pickC(paper),s:rand()*6})}}
function paperRain(n){for(let i=0;i<n;i++)bits.push({k:'c',x:rand()*FW,y:-20-rand()*FH*.4,vx:(rand()-.5)*2,vy:2+rand()*3,r:rand()*6,vr:(rand()-.5)*.3,w:6+rand()*6,h:4+rand()*6,c:pickC(paper),s:rand()*6})}
function rocket(x,y){bits.push({k:'r',x,y:FH+10,ty:y,vy:-(11+rand()*3),c:pickC(['#f6d898','#ff8fab','#ffd166','#de9cfe','#ffffff'])})}
function pop(x,y,c){for(let i=0;i<70;i++){const a=i/70*Math.PI*2,sp=2+rand()*4.5;bits.push({k:'s',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,c:rand()<.3?'#fff':c,life:1,d:.012+rand()*.012})}}
function paperBombs(){if(!motion)return;cannon(true);cannon(false);for(let i=0;i<6;i++)setTimeout(()=>rocket(FW*(.15+rand()*.7),FH*(.15+rand()*.3)),250+i*380);setTimeout(()=>paperRain(80),600);if(!fxOn){fxOn=true;requestAnimationFrame(fxTick)}}
function fxTick(){
 fc.clearRect(0,0,FW,FH);const next=[]
 for(const p of bits){
  if(p.k==='c'){p.vy=Math.min(p.vy+.18,5.5);p.vx*=.985;p.x+=p.vx+Math.sin((p.y+p.s*40)/40)*.8;p.y+=p.vy;p.r+=p.vr;fc.save();fc.translate(p.x,p.y);fc.rotate(p.r);fc.fillStyle=p.c;fc.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));fc.restore();if(p.y<FH+30)next.push(p)}
  else if(p.k==='r'){p.y+=p.vy;p.vy*=.985;fc.fillStyle=p.c;fc.beginPath();fc.arc(p.x,p.y,2.5,0,7);fc.fill();fc.fillStyle='rgba(255,220,150,.35)';fc.fillRect(p.x-1,p.y,2,18);if(p.y<=p.ty||p.vy>-2)pop(p.x,p.y,p.c);else next.push(p)}
  else{p.vy+=.05;p.vx*=.97;p.vy*=.97;p.x+=p.vx;p.y+=p.vy;p.life-=p.d;fc.globalAlpha=Math.max(p.life,0);fc.fillStyle=p.c;fc.beginPath();fc.arc(p.x,p.y,2.2,0,7);fc.fill();fc.globalAlpha=1;if(p.life>0)next.push(p)}
 }
 bits=next;if(bits.length)requestAnimationFrame(fxTick);else{fxOn=false;fc.clearRect(0,0,FW,FH)}
}
const scratch=$('#scratch'),gold=$('#scratch canvas'),gc=gold.getContext('2d',{willReadFrequently:true})
let drawn=false,down=false,points=0
function resetGold(){
 drawn=false;$('#tagShare').hidden=true;$('#tagShare .copyresult').replaceChildren();scratch.classList.remove('done');let g=gc.createLinearGradient(0,0,750,235)
 ;['#b47a28','#f7d58e','#dfb257','#ffe3a4','#b77721'].forEach((col,i)=>g.addColorStop(i/4,col))
 gc.globalCompositeOperation='source-over';gc.fillStyle=g;gc.fillRect(0,0,750,245)
 for(let i=0;i<43000;i++){gc.fillStyle=rand()>.5?'#fff4cc55':'#8c561829';gc.fillRect(rand()*750,rand()*245,2,2)}
 gc.strokeStyle='#81511f';gc.lineWidth=2;gc.strokeRect(14,14,722,217)
 gc.save();gc.translate(375,122)
 for(let i=0;i<16;i++){gc.rotate(Math.PI/8);gc.beginPath();gc.ellipse(0,43,14,36,0,0,2*Math.PI);gc.stroke()}
 for(let x of [-197,197]){gc.beginPath();gc.moveTo(x-85,0);gc.lineTo(x+85,0);gc.stroke();gc.fillStyle='#85561e';gc.fillRect(x-6,-6,12,12)}
 gc.restore();hint()
}
function hint(){$('#hint').textContent=drawn?lang('Tag your wedding moments with #SaiRa','మీ పెళ్లి జ్ఞాపకాలకు #SaiRa జోడించండి'):lang('Scratch the gold or tap to reveal','బంగారు కార్డుపై రుద్దండి లేదా తాకండి')}
function reveal(){if(drawn)return;drawn=true;celebrate(scratch);paperBombs();$("#tagShare").hidden=false;scratch.classList.add('done');hint();burst(60);$('#hint').setAttribute('aria-live','polite')}
function erase(e){
 if(!down||drawn)return;let rect=gold.getBoundingClientRect()
 gc.globalCompositeOperation='destination-out';gc.beginPath();gc.arc((e.clientX-rect.left)/rect.width*750,(e.clientY-rect.top)/rect.height*245,55,0,2*Math.PI);gc.fill()
 if(++points%5===0){
  const data=gc.getImageData(0,0,750,245).data;let k=0;for(let j=3;j<data.length;j+=88)k+=data[j]===0?1:0
  if(k>data.length/88*.31)reveal()
 }
}
scratch.onpointerdown=e=>{down=true;points=0;scratch.setPointerCapture(e.pointerId);erase(e)}
scratch.onpointermove=erase;scratch.onpointerup=e=>{down=false;if(points<=4)reveal()};scratch.onpointercancel=()=>down=false
scratch.onclick=e=>{if(!e.detail)reveal()};resetGold()

const touched=new Set()
const vows=[['Take your first step: tell us your name','మొదటి అడుగు: మీ పేరు చెప్పండి'],['Step 2: for nourishment','రెండవ అడుగు: అన్నపానాల కోసం'],['Step 3: for strength','మూడవ అడుగు: బలం కోసం'],['Step 4: for prosperity','నాల్గవ అడుగు: సిరిసంపదల కోసం'],['Step 5: for wisdom','ఐదవ అడుగు: జ్ఞానం కోసం'],['Step 6: for family','ఆరవ అడుగు: కుటుంబం కోసం'],['Step 7: for lifelong friendship','ఏడవ అడుగు: జీవితాంతం స్నేహం కోసం'],['Seven steps together. You are family now!','ఏడడుగులు కలిసి నడిచారు. ఇక మీరూ మా కుటుంబమే!']]
$('#steps').innerHTML=Array.from({length:7},(_,i)=>'<div><svg viewBox="0 0 30 50"><use href="#foot"/></svg><span>'+(i+1)+'</span></div>').join('')
function updateSteps(force){
 const show=!blessing
 $('#steps').hidden=!show;$('#vow').hidden=!show
 if(!show)return
 const n=force??[fields.guest.value.trim(),fields.phone.value.trim(),fields.email.value.trim(),touched.has('reply'),touched.has('guests')||fields.reply.value==='no',fields.root.value,fields.note.value.trim()].filter(Boolean).length
 ;[...$('#steps').children].forEach((d,i)=>d.classList.toggle('on',i<n))
 $('#vow').textContent=lang(...vows[n])
}
const MAX=25*1024*1024
let chosen=[]
const upLabels={big:['Too large','చాలా పెద్దది'],done:['Uploaded ✓','అప్‌లోడ్ అయింది ✓'],fail:['Failed, try again','విఫలమైంది, మళ్లీ ప్రయత్నించండి'],busy:['Uploading…','అప్‌లోడ్ అవుతోంది…']}
$('#upFiles').addEventListener('change',e=>{
 chosen=Array.from(e.target.files||[])
 const list=$('#fileList');list.replaceChildren()
 chosen.forEach((f,i)=>{
  const row=document.createElement('div');row.className='file'
  const nm=document.createElement('span');nm.textContent=f.name
  const st=document.createElement('span');st.id='st'+i;st.textContent=f.size>MAX?lang(...upLabels.big):(f.size/1048576).toFixed(1)+' MB';if(f.size>MAX)st.className='bad'
  const bar=document.createElement('i');bar.id='bar'+i
  row.append(nm,st,bar);list.append(row)
 })
 $('#upBtn').disabled=!chosen.some(f=>f.size<=MAX)
})
function readB64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(file)})}
on('#upBtn',async()=>{
 const btn=$('#upBtn'),label=btn.innerHTML;btn.disabled=true;btn.textContent=lang(...upLabels.busy)
 let ok=0
 for(let i=0;i<chosen.length;i++){
  const f=chosen[i],st=$('#st'+i),bar=$('#bar'+i)
  if(f.size>MAX||st.classList.contains('ok'))continue
  bar.style.width='35%'
  try{
   const data=await readB64(f);bar.style.width='70%'
   const res=await send({type:'upload',name:$('#upName').value.trim(),fileName:f.name,mimeType:f.type||'application/octet-stream',data})
   if(!res||!res.ok)throw Error()
   bar.style.width='100%';st.textContent=lang(...upLabels.done);st.className='ok';ok++
  }catch{bar.style.width='0';st.textContent=lang(...upLabels.fail);st.className='bad'}
 }
 btn.innerHTML=label
 btn.disabled=!chosen.some((f,i)=>f.size<=MAX&&!$('#st'+i).classList.contains('ok'))
 if(ok){burst(60);celebrate(btn)}
})
const modal=$('dialog[aria-labelledby=modalTitle]'),form=$('form'),fields=form.elements
let replyId, pending=false, saved=false
const statusLine=$('.response'),saveBtn=$('#save'),shareBox=$('.waBackup')
function showDialog(wish){
 if(pending){modal.showModal();return}
 blessing=wish;saved=false;form.reset();shareBox.hidden=true;$('.waBackup .copyresult').replaceChildren()
 statusLine.textContent='';saveBtn.disabled=false;$('#waOptions').hidden=false
 fields.note.setCustomValidity('');$('#attendance').hidden=wish;fields.guests.disabled=wish;fields.kids.disabled=wish;$('#number').hidden=false;fields.note.required=wish
 for(const input of form.querySelectorAll('input,textarea,select'))if(input!==fields.guests&&input!==fields.kids)input.disabled=wish&&!!input.closest('#attendance')
 touched.clear();updateSteps()
 $('#modalTitle').textContent=wish?lang('Your blessing','మీ ఆశీస్సులు'):lang('Celebrate with us','మా వేడుకకు రండి')
 saveBtn.textContent=wish?lang('Send blessing','ఆశీస్సులు పంపండి'):lang('Send RSVP','జవాబు పంపండి')
 replyId=crypto.randomUUID()
 modal.showModal();modal.scrollTop=0
}
$$('.rsvp').forEach(x=>x.onclick=()=>showDialog(false))
on('#message',()=>showDialog(true));on('dialog[aria-labelledby=modalTitle] .close',()=>modal.close())
fields.reply.onchange=()=>{$('#number').hidden=fields.guests.disabled=fields.kids.disabled=fields.reply.value==='no'}
form.oninput=e=>{if(e.target.name)touched.add(e.target.name);updateSteps();fields.note.setCustomValidity('');shareBox.hidden=true;$('#waOptions').hidden=false;statusLine.textContent='';replyId=crypto.randomUUID()}
function valid(){
 if(blessing&&!fields.note.value.trim())fields.note.setCustomValidity(lang('Please write a blessing.','మీ ఆశీస్సులు రాయండి.'))
 return form.reportValidity()
}
function payload(){
 const attendance=blessing?'wish':fields.reply.value
 return {id:replyId,guest:fields.guest.value.trim(),attendance,guests:blessing||attendance==='no'?0:Number(fields.guests.value),kids:blessing||attendance==='no'?0:Number(fields.kids.value),message:fields.note.value.trim()}
}
form.onsubmit=async ev=>{
 ev.preventDefault()
 if(pending||saved||!valid())return
 const data=payload()
 pending=true;saveBtn.disabled=true
 const locked=[...form.querySelectorAll('input:enabled,textarea:enabled,select:enabled,button:enabled')]
 locked.forEach(x=>x.disabled=true)
 statusLine.textContent=lang('Saving…','పంపుతున్నాం…')
 const control=new AbortController(),timeout=setTimeout(()=>control.abort(),12000)
 try{
  const choice=fields.reply.selectedOptions[0].textContent
  const body=blessing?{type:'wish',name:data.guest,message:data.message}:{type:'rsvp',name:data.guest,phone:fields.phone.value.trim(),email:fields.email.value.trim(),attending:data.attendance==='no'?'No':'Yes',guests:String(data.guests),children:String(data.kids),rootingFor:fields.root.value,message:'['+choice+'] '+data.message}
  const res=await send(body)
  if(!res||!res.ok)throw Error()
  saved=true
  if(!blessing)updateSteps(7)
  statusLine.textContent=blessing?lang('Thank you! Your blessing has been saved.','ధన్యవాదాలు! మీ ఆశీస్సులు అందాయి.'):lang('Thank you! Your RSVP has been saved.','ధన్యవాదాలు! మీ జవాబు అందింది.')
  saveBtn.textContent=lang('Received ✓','అందింది ✓')
  if(modal.open)celebrate(saveBtn)
 }catch{
  statusLine.textContent=lang('We couldn’t confirm receipt. Retry or use WhatsApp below.','జవాబు అందిందో తెలియలేదు. మళ్లీ పంపండి లేదా వాట్సాప్ వాడండి.')
 }finally{
  clearTimeout(timeout);pending=false;saveBtn.disabled=saved
  locked.forEach(x=>x.disabled=saved&&x.tagName!=='BUTTON')
  if(!modal.open)return
  statusLine.scrollIntoView({block:'nearest'})
 }
}
function whatsapp(){
 if(!saved&&!valid())return
 const data=payload(),lines=[lang('Dear Sai Tejasri & Rakesh,','ప్రియమైన సాయి తేజ శ్రీ, రాకేష్‌కి,'),'']
 if(!blessing){lines.push('RSVP – '+fields.reply.selectedOptions[0].textContent);if(data.guests)lines.push(lang('Adults – ','పెద్దలు – ')+data.guests);if(data.kids)lines.push(lang('Kids – ','పిల్లలు – ')+data.kids);lines.push('')}
 if(data.message)lines.push(data.message,'')
 lines.push(data.guest,'#SaiRa')
 const note=lines.join('\n')
 $('.waLink').href='https://api.whatsapp.com/send?text='+encodeURIComponent(note)
 $('.draft').textContent=note;shareBox.hidden=false;$('#waOptions').hidden=true
 $('#copyNote').onclick=()=>copyInto(shareBox,note)
 $('#shareNote').hidden=!navigator.share
 $('#shareNote').onclick=()=>shareNow({text:note},shareBox,note)
 shareBox.scrollIntoView({block:'nearest'})
 if(navigator.share)shareNow({text:note},shareBox,note)
}
on('#waOptions',whatsapp)
async function shareNow(data,box,fallback){
 try{await navigator.share(data)}catch(err){if(err.name!=='AbortError')await copyInto(box,fallback)}
}
const occasions={"wedding":{"name":"Sai Tejasri & Rakesh | Sumuhurtham","where":"Reflections Banquet Hall, 215 Advantage Drive, Suite 100, Cumming, GA 30040","start":"20270212T160600Z","end":"20270212T170600Z","msg":"Mesha Lagnam. Lunch follows.","body":"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SaiRa//Wedding Invitation//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:saira-20270212T160600Z@wedding.local\r\nDTSTAMP:20261220T183000Z\r\nSEQUENCE:1\r\nDTSTART:20270212T160600Z\r\nDTEND:20270212T170600Z\r\nSUMMARY:Sai Tejasri & Rakesh | Sumuhurtham\r\nLOCATION:Reflections Banquet Hall\\, 215 Advantage Drive\\, Suite 100\\, \r\n Cumming\\, GA 30040\r\nDESCRIPTION:Mesha Lagnam. Lunch follows. Calendar hold only. End time \r\n is approximate.\r\nSTATUS:CONFIRMED\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"},"vratham":{"name":"Sai Tejasri & Rakesh | Satyanarayana Swamy Vratham","where":"Family residence, 4653 Amethyst Cv, Kennesaw, GA 30144","start":"20270214T153000Z","end":"20270214T163000Z","msg":"Satyanarayana Swamy Vratham.","body":"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SaiRa//Wedding Invitation//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:saira-20270214T153000Z@wedding.local\r\nDTSTAMP:20261220T183000Z\r\nSEQUENCE:1\r\nDTSTART:20270214T153000Z\r\nDTEND:20270214T163000Z\r\nSUMMARY:Sai Tejasri & Rakesh | Satyanarayana Swamy Vratham\r\nLOCATION:Family residence\\, 4653 Amethyst Cv\\, Kennesaw\\, GA 30144\r\nDESCRIPTION:Satyanarayana Swamy Vratham. Calendar hold only. End time \r\n is approximate.\r\nSTATUS:CONFIRMED\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"}}
async function copyInto(el,str){
 const result=el.querySelector('.copyresult')
 result.replaceChildren()
 try{await navigator.clipboard.writeText(str);result.textContent=lang('Copied','కాపీ అయింది')}
 catch{
 const field=document.createElement('textarea');field.readOnly=true;field.value=str;result.append(field);field.focus();field.select();field.setSelectionRange(0,str.length)
 result.append(lang('Press and hold to copy.','కాపీ చేయడానికి నొక్కి పట్టుకోండి.'))
 }
}
function remember(){
 try{sessionStorage.setItem('saira-return',JSON.stringify({te,y:scrollY,time:Date.now()}))}catch{}
}
$$('a[href]').forEach(link=>link.addEventListener('click',remember))
$$('[data-copy]').forEach(btn=>{
 const box=btn.closest('[data-zone]'),kind=btn.dataset.copy
 btn.addEventListener('click',()=>{
  const value=kind==='address'?'215 Advantage Drive, Suite 100, Cumming, GA 30040':box.querySelector('.google').href
  copyInto(box,value)
 })
})
for(const zone of $$('[data-zone]')){
 const id=zone.dataset.zone,links=zone.querySelectorAll('a'),help=zone.querySelector('details')
 links.forEach(a=>a.addEventListener('click',()=>{
  if(a.hasAttribute('download')){
   if(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&navigator.platform==='MacIntel'){
    const output=zone.querySelector('.copyresult')
    output.textContent=lang('Open the downloaded file to add the event. If the file doesn’t open here, use Share calendar file or open this invitation in Safari.','ఫైల్ తెరిచి కార్యక్రమాన్ని జోడించండి. కుదరకపోతే సఫారీలో ఆహ్వానాన్ని తెరవండి.')
   }
   return
  }
  setTimeout(()=>{if(document.visibilityState==='visible'&&help)help.open=true},1550)
 }))
 const sh=zone.querySelector('.fileShare')
 if(!sh||!navigator.share)continue
 try{
  const file=new File([occasions[id].body],'SaiRa-'+id+'.ics',{type:'text/calendar'})
  if(!navigator.canShare?.({files:[file]}))continue
  sh.hidden=false
  sh.onclick=async()=>{
   try{await navigator.share({files:[file]})}
   catch(err){if(err.name!=='AbortError'){help.open=true;zone.querySelector('.copyresult').textContent=lang('Use the calendar file or copy the event below.','క్యాలెండర్ ఫైల్ వాడండి లేదా వివరాలు కాపీ చేయండి.')}}
  }
 }catch{}
}
window.addEventListener('pageshow',e=>{
 let saved
 try{saved=JSON.parse(sessionStorage.getItem('saira-return'));sessionStorage.removeItem('saira-return')}catch{}
 if(!saved||e.persisted||Date.now()-saved.time>1800000||performance.getEntriesByType('navigation')[0]?.type!=='back_forward')return
 if(saved.te!==te)$('#language').click()
 opened=true;main.inert=false;book.hidden=true;document.body.classList.remove('closed')
 requestAnimationFrame(()=>window.scrollTo(0,saved.y))
})
on('#copyTag',()=>copyInto($('#tagShare'),'#SaiRa'))
function celebrate(anchor){
 if(!motion)return
 const rect=anchor.getBoundingClientRect()
 let x=rect.x+rect.width/2,y=rect.y+rect.height/2
 if(y>innerHeight||y<0)y=innerHeight*.43
 for(let i=0;i<44;i++){
  let star=document.createElement('span')
  star.className='starburst';star.setAttribute('aria-hidden','true')
  star.style.left=x+'px';star.style.top=y+'px';star.style.fontSize=12+rand()*18+'px'
  star.textContent=i%4===0?'♥':i%4===1?'✿':'✦'
  star.style.color=['#ffda72','#ffd7e2','#f6679f','#f7a42b','#de9cfe'][i%5]
  document.body.append(star)
  const theta=i*2.4,dx=Math.cos(theta)*(120+rand()*235),dy=Math.sin(theta)*(55+rand()*160)-90
  const fly=(a,b,angle,s)=>'translate3d('+a+'px,'+b+'px,0) rotate('+angle+'deg) scale('+s+')'
  star.animate([{transform:fly(0,0,0,.2),opacity:0},{transform:fly(dx*.62,dy*.84,30,1),opacity:.9,offset:.28},{transform:fly(dx,dy+104,170,.43),opacity:0}],{duration:1040+rand()*720,delay:rand()*170,easing:'ease-out'}).finished.finally(()=>star.remove())
 }
}
if(motion){
 for(const sky of $$('.shine')){
  for(let i=0;i<24;i++){
   let star=document.createElement('i');star.style.left=(i%2?4+rand()*20:76+rand()*20)+'%';star.style.top=(8+rand()*80)+'%';star.style.animationDelay=-rand()*6+'s';star.style.animationDuration=(3+rand()*4)+'s';sky.append(star)
  }
 }
}

function autoPlay(target,play){
 if(!target||!('IntersectionObserver' in window))return
 let timer=0
 new IntersectionObserver(list=>{
  const seen=list[0].isIntersecting
  clearTimeout(timer)
  if(seen)timer=setTimeout(()=>{if(opened)play()},1000)
 },{threshold:.5}).observe(target)
}
autoPlay($('.ritual'),riceFall)
autoPlay($('#scratch'),paperBombs)
autoPlay($('.schedule article'),paperBombs)
if('IntersectionObserver' in window){const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.4});document.querySelectorAll('.glow').forEach(e=>io.observe(e))}else document.querySelectorAll('.glow').forEach(e=>e.classList.add('in'))
