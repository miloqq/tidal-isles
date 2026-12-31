'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),panel=$('panel');
const tall=matchMedia('(max-width:700px) and (orientation:portrait)');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='tide-mail:bay:1',names=['浪花','雾团','双帆','极光'];
const memories=['票背有一行歪歪扭扭的小字：“我要给十年后的我寄封信。”','雾团怀里藏着一张旧船票，出发的日期正好是十年前。','两艘小船画在票背。一艘是你的，另一艘像阿泡的帽子。','邮戳下压着一句话：“长大的你，还会在课本边上画海吗？”'];
let saved={done:[],stars:[]};
try{
 const raw=JSON.parse(localStorage.getItem(KEY));
 if(raw&&['done','stars'].every(k=>Array.isArray(raw[k])&&raw[k].every(x=>Number.isInteger(x)&&x>=0&&x<4)))saved=raw
}catch{}
let level=0,variant=0,l,trace,selected,guide,turns,shots,won,helped,first,preview,burst,until,flight,delay,drag,busy=false;
const now=()=>performance.now()/1000;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function persist(k){if(!saved[k].includes(level))saved[k].push(level);
 try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}hud()}
function hud(){
 $('score').textContent=saved.stars.length+'/4';
 $('map').innerHTML=Optics.levels.map((v,i)=>'<button data-stage="'+i+'" title="'+v.name+'" aria-label="第'+(i+1)+'站 '+v.name+'" class="'+(saved.done.includes(i)?'done ':'')+(level===i?'active':'')+'"'+(level===i?' aria-current="step"':'')+'>'+(saved.done.includes(i)&&level!==i?'✓':i+1)+'</button>').join('');
 $('stage').textContent='0'+(level+1)+' / 04';
 $('name').textContent=l.name; $('objective').textContent=l.monster?l.quest:level===1?'雾已散开 · 点亮灯塔':l.quest;
 $('swap').textContent=l.ms.length===1?'转镜':(selected+1)+' 号镜';
 $('swap').disabled=l.ms.length===1;
 $('guide').setAttribute('aria-pressed',String(guide));
 $('fire').disabled=busy;
 $('fire').innerHTML=icon('mail')+(won?'读回信':'寄出光信');
 $('tips').textContent=tall.matches?'点镜子或拖动镜面 · 星邮票可收集':'点镜子或拖动镜面 · ← → 转镜 · 空格寄信';
}
function toast(msg,len=2.2){
 $('callout').hidden=!msg;$('callout').textContent=msg;until=now()+len
}
function tell(msg,tag='见习领航员'){$('talk').textContent=msg;$('status').textContent=tag}
function init(i,v=0){
 if(panel.open)panel.close();
 clearTimeout(delay);drag=null;busy=false;level=i;variant=v;l=Optics.create(i,v);
 if(saved.stars.includes(i))l.star=null;
 selected=turns=shots=0;guide=won=helped=preview=false;flight=burst=first=null;
 Art.init(canvas,tall.matches,i);trace=Optics.ray(l);
 tell(v?'海风换了方向。这封回信，能不用引航就寄到吗？':l.intro);
 hud();toast('')
}
function change(a){
 if(busy)return;
 const m=l.ms[selected];const value=Optics.quantize(a);
 if(m.a===value)return;
 m.a=value;turns++;won=false;trace=Optics.ray(l);toast('');hud();
 if(l.fog&&!preview){tell(guide?'白色虚线垂直镜面。想想光会从它的哪一侧出去。':'雾里看不见反射光。试着预判光路，再寄出信。','无迹海峡');return}
 if(trace.type==='star')tell('航线上有金色邮票！寄一封光信就能把它收进收藏册。','发现支线');
 else if(trace.type==='monster')tell('瞄准它了！寄信叫醒它。','发现雾团');
 else if(trace.type==='tower')tell('光已经碰到塔灯。寄出光信吧！','航路接通');
 else if(trace.type==='locked')tell('先让光照到紫色小雾团，才能拿回火种。','灯塔还没醒');
 else if(trace.type==='rock')tell('礁石会挡光，得让光换个方向。','礁石挡路');
 else if(trace.type==='boat')tell('光回到小船了！它刚好垂直撞上了镜子。','沿原路返回');
 else if(trace.segments.length===1)tell('镜面和光平行了，光擦着镜子直走。','擦肩而过');
 else if(level===2&&trace.segments.length>2)tell('第一棒接上了。点 2 号镜，试试只调整最后一段。','双镜接力');
 else if(guide)tell('白虚线是法线，垂直镜面。光在它两边张开的角一样大。','观察光路');
 else tell(['金色是来光，白虚线是去向。让光的末端碰到红顶灯塔。','先叫醒紫色的雾团，再送信到灯塔。','先把 1 号镜的光引向 2 号镜，再调后者。','引航已经开启。试着看懂走向，下次自己来。'][level],'转动镜面');
 if(level===1&&!l.monster&&trace.type==='sea')tell('小雾团醒了，现在把光送回塔顶。','灯塔已解锁')
}
function select(i){if(!busy){selected=i;hud()}}
function turn(n){change(l.ms[selected].a+Optics.step*n)}
function modal(mark,title,copy,buttons){
 $('mark').textContent=mark;$('heading').textContent=title;$('copy').innerHTML=copy;
 $('actions').replaceChildren();
 for(const [label,action,strong] of buttons){
   let b=document.createElement('button');b.textContent=label;b.className=strong?'cta':'';b.onclick=()=>{panel.close();if(action)action()};$('actions').append(b)
 }
 if(!panel.open)panel.showModal()
}
function letter(){
 let all=saved.done.length===4;
 let text='<p>'+l.note+'</p><p><small>'+l.why+'</small></p>';
 if(level===3)text+='<p><small>本次寄出 '+shots+' 次 · '+(first?'首次到塔':'调整后到塔')+' · '+(helped?'使用过辅助':'独立航行')+'。只记航行经过，不评成绩。</small></p>';
 if(!saved.stars.includes(level))text+='<small>这片海还有一枚'+names[level]+'邮票，可随时回来收集。</small>';
 const actions=[['看光路倒放',()=>shoot(true)]];
 if(level<3)actions.push(['下一站 →',()=>init(level+1),true]);
 else{
   actions.push([all?'翻开收藏册':'去未送达的站',()=>all?album():init([0,1,2,3].find(i=>!saved.done.includes(i)))]);
   actions.push(['换风向再寄',()=>init(3,(variant+1)%3),true])
 }
 modal('收件回执　/　'+l.name,level===3&&all?'四封信，都送到了！':'信到了！',text,actions)
}
function arrive(type){
 flight=null;busy=false;burst={time:now(),point:trace.end};
 if(type==='return'){burst.point=l.from;hud();letter();return}
 if(type==='tower'){
   won=true;persist('done');tell('灯塔收到信了。光还能沿着原来的路回来。','投递成功');
   busy=true;hud(); delay=setTimeout(()=>{busy=false;hud();letter()},540);return
 }
 if(type==='star'){
   l.star=null;persist('stars');toast('收进一枚「'+names[level]+'」邮票');
   tell(memories[level],'邮票背面');
 }else if(type==='monster'){
   l.monster=null;toast('火种归还 · 灯塔开启');tell('它醒了！火种飞回了红顶灯塔，把信也送过去吧。','雾团的新朋友')
 }else{
   const msg={sea:'光落在海面上了。',locked:'雾团还抱着火种。',boat:'光沿原路回来了。',rock:'礁石把光拦住了。',loop:'光在镜间打转。'};
   toast(msg[type]||'再试一次');tell((msg[type]||'')+(l.fog?'看看刚才的光迹，换个方向试试。':l.monster?'试试先照亮紫色雾团。':'轻转镜面，留意光落点的变化。'),'海上回声')
 }
 trace=Optics.ray(l);hud()
}
function shoot(reverse=false){
 if(busy||panel.open)return;
 if(won&&!reverse){letter();return}
 busy=true;toast('');
 if(!reverse){shots++;if(shots===1) first=trace.type==='tower'}
 flight={start:now(),reverse,duration:reduce.matches?.14:Math.min(1.35,Math.max(.5,trace.length/850))};
 hud()
}
function loop(ms){
 const t=ms/1000;let travel=-1;
 if(flight){
   let q=Math.min(1,Math.max(0,(t-flight.start)/flight.duration));
   travel=trace.length*(flight.reverse?1-q:q);
   if(q>=1){
     let kind=flight.reverse?'return':trace.type;
     flight=null;
     if(l.fog&&!preview&&kind!=='tower'&&kind!=='return'){
       flight={start:t,duration:Infinity,hold:true};
       delay=setTimeout(()=>arrive(kind),850)
     }else arrive(kind)
   }
 }
 if(until<t)$('callout').hidden=true;
 Art.scene({l,trace,selected,guide,show:!l.fog||preview||!!flight||won,travel:flight?.hold?-1:travel,won,burst,turns},reduce.matches?0:t);
 requestAnimationFrame(loop)
}
function album(){
 if(busy)return;
 modal('每站一枚　/　'+saved.stars.length+' 枚已收集','我的海湾邮册',
 '<p>让光信飞向金色邮票，再转镜寄给灯塔。收集不影响通关。</p>'+names.map((n,i)=>'<button class="row" data-go="'+i+'"><span style="margin:0" class="'+(saved.stars.includes(i)?'':'missing')+'">'+icon('token')+'</span>'+n+' · '+Optics.levels[i].name+'<span>'+(saved.stars.includes(i)?'已收藏':'去收集')+' ↗</span></button>').join('')+'<p><small>仅在本机记住邮票和送达的航段。浏览器未允许存储时，仅本次有效。</small></p>',[['清空进度',()=>modal('本机进度','重新出航？','清除本机四个航段的送达记录和邮票。',[['取消'],['确认清空',()=>{saved={done:[],stars:[]};try{localStorage.removeItem(KEY)}catch{}init(0)},true]])],['回到海图',null,true]]);
 $('copy').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>init(+b.dataset.go))
 for(const i of saved.stars){
   const entry=document.createElement('small');entry.className='memory';entry.textContent=memories[i];
   $('copy').querySelector('[data-go="'+i+'"]').after(entry)
 }
}
function hint(){
 if(busy)return;
 helped=true;
 const tips=['先看镜心，再看船和灯塔。让法线平分镜心望向这两处的夹角。','小雾团在镜心正'+(tall.matches?'右':'上')+'方。先把光反射给它，再找塔。','先调整 1 号镜，让它照到 2 号镜。接通后，选中 2 号镜单独转动。','想象从镜心向船、向灯塔各拉一根绳子，让白色法线夹在中间，平分两绳的夹角。'];
 modal('阿泡的引航手册','看光，不用猜','<p>'+(level===1&&!l.monster?tips[0]:tips[level])+'</p><small>法线是与镜面垂直的辅助线。入射角和反射角，都从法线开始量。</small>',
 [['自己试试'],[l.fog?'显示完整光路':'打开法线',()=>{preview=true;guide=true;hud();tell('镜面转动时，法线也跟着转。白虚线两边的夹角一样大。','引航已开启')},true]])
}
$('ccw').onclick=()=>turn(-1);$('cw').onclick=()=>turn(1);$('swap').onclick=()=>select(1-selected);
$('fire').onclick=()=>shoot();$('hint').onclick=hint;$('collection').onclick=album;
$('reset').onclick=()=>init(level,variant);
$('guide').onclick=()=>{if(busy)return;guide=!guide;if(guide)helped=true;hud();tell(guide?'法线就是垂直于镜面的短虚线。数字表示入射光与法线的夹角。':l.intro,guide?'法线已开启':'见习领航员')};
$('map').onclick=e=>{let b=e.target.closest('button');if(b)init(+b.dataset.stage)};
$('help').onclick=()=>{if(!busy)modal('潮汐邮局　/　借光送信','每一束光，都是一封信',
 '<p>① 从小船的金色灯光出发，转动圆盘中的镜子，让光反射到红顶塔灯。点击「寄出光信」投递。</p><p>② 点镜子转一格，拖住镜面调整方向，或使用左右旋转按钮。双镜时点另一面镜子切换。</p><p>③ 让光信先经过金色邮票可收藏它。每站随时重来，不消耗体力。</p><small>方向键左右转动、上下换镜、空格寄出。数字 1–4 切换航段，R 重置。原理提示在「引航」。</small>',[['出发！',null,true]])};
$('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
function pointer(e){
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 return tall.matches?{x:y*1000,y:(1-x)*520}:{x:x*1000,y:y*520}
}
canvas.onpointerdown=e=>{
 if(busy||drag||e.button!==0)return;
 const p=pointer(e),i=l.ms.findIndex(m=>Math.hypot(p.x-m.x,p.y-m.y)<82);
 if(i===-1){
   if(l.star&&Math.hypot(p.x-l.star.x,p.y-l.star.y)<55)toast('用光信击中邮票，就能收集它');
   else if(Math.hypot(p.x-l.to.x,p.y-l.to.y)<66)toast('收件灯塔 · 把光送到这里');
   else toast('点海面上的圆形转镜');
   return
 }
 canvas.setPointerCapture(e.pointerId);drag={p,id:e.pointerId,moved:false,same:i===selected};select(i)
};
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||busy)return;
 const p=pointer(e),m=l.ms[selected];
 if(Math.hypot(p.x-drag.p.x,p.y-drag.p.y)>6)drag.moved=true;
 if(drag.moved&&Math.hypot(p.x-m.x,p.y-m.y)>14)change(Math.atan2(p.y-m.y,p.x-m.x)/Optics.rad)
};
canvas.onpointerup=e=>{if(drag?.id===e.pointerId){if(!drag.moved&&drag.same)turn(1);drag=null}};
canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
document.addEventListener('keydown',e=>{
 if(panel.open||e.altKey||e.ctrlKey||e.metaKey||busy)return;
 if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible'))return;
 const actions={ArrowLeft:()=>turn(-1),ArrowRight:()=>turn(1),ArrowUp:()=>select(l.ms.length-1-selected),ArrowDown:()=>select(l.ms.length-1-selected),Space:()=>shoot(),KeyR:()=>init(level,variant)};
 if(actions[e.code]){e.preventDefault();actions[e.code]()}
 else if(/^Digit[1-4]$/.test(e.code))init(Number(e.code.slice(-1))-1)
});
tall.addEventListener('change',()=>{Art.init(canvas,tall.matches,level);hud()});
init([0,1,2,3].find(i=>!saved.done.includes(i))??0);requestAnimationFrame(loop);
