/* Game coordinates are CSS-independent. Angles clockwise in screen space. */
const Optics = (() => {
  const rad=Math.PI/180, half=52, step=7.5;
  const at=(x,y)=>({x,y}), unit=a=>at(Math.cos(a*rad),Math.sin(a*rad));
  const diff=(a,b)=>at(a.x-b.x,a.y-b.y);
  const dot=(a,b)=>a.x*b.x+a.y*b.y, cross=(a,b)=>a.x*b.y-a.y*b.x;
  const move=(p,v,t)=>at(p.x+t*v.x,p.y+t*v.y);
  const reflect=(v,a)=>{const n=unit(a+90); return move(v,n,-2*dot(v,n))};
  const angle=v=>Math.atan2(v.y,v.x)/rad;
  const quantize=a=>((Math.round(a/step)%24+24)%24)*step;
  const mirror=(x,y,a)=>({x,y,a:quantize(a)});
  const levels=[
    {name:'白沙灯塔',quest:'让光信抵达灯塔',from:at(135,367),heading:0,ms:[mirror(508,367,-45)],
     to:at(758,117),star:at(376,138.37),rock:[at(733,375)],
     intro:'我是阿泡！转一转海上的镜子，把船灯的光送进红顶灯塔。',
     note:'灯亮了！爷爷在白沙湾看见了回家的航道。',why:'镜面转一点，光就跑得更远。试试打开法线：两束光与法线的夹角相等。'},
    {name:'雾团来客',quest:'先照亮雾团，再投递',from:at(856,360),heading:180,ms:[mirror(485,360,7.5)],
     to:at(245,120),star:at(715,130),monster:at(485,128),rock:[at(282,383)],
     intro:'小雾团吞掉了灯塔的火种。先给它寄一束光，再把信送进塔里。',
     note:'一团雾也在等信。它吐出火种，偷偷跟在了船尾。',why:'这次来光换了方向。别记按了几下，看从镜子指向船和收件人的两个方向，法线正好平分它们的夹角。'},
    {name:'双镜礁湾',quest:'绕开礁石，接通两面镜子',from:at(120,366),heading:0,
     ms:[mirror(353,366,-7.5),mirror(591,128,22.5)],to:at(829,366),
     star:at(353,130),rock:[at(578,364)],
     intro:'礁石挡住了直路。先转 1 号镜照到 2 号镜，再点 2 号镜接力。',
     note:'两道光转过暗礁，搁浅的夜班船也跟着开动了。',why:'同一束光可以连续反射。每碰一面新镜子，就要相对那一面的法线重新找角。'},
    {name:'无迹海峡',quest:'雾中投递 · 发出后才显光路',from:at(205,409),heading:-90,
     ms:[mirror(205,162,22.5)],to:at(765,312.05),star:at(438,395),rock:[at(757,130)],fog:true,
     intro:'最后一封，收件人是你。雾藏起了反射光，先摆好镜子再寄。卡住就点「引航」。',
     note:'“我把第一片海寄给未来的你。”落款，是小时候的自己。',why:'换了船的位置，规律没换。下次不看光路，先想从镜心指向船与灯塔的两条线，再把法线放在正中。'}
  ];
  function create(i,variant=0){
    const l=JSON.parse(JSON.stringify(levels[i]));
    if(i===3 && variant%3===1){
      Object.assign(l,{from:at(810,112),heading:90,ms:[mirror(810,361,105)],to:at(394,120.82),star:at(596,147),rock:[at(399,397)]});
    }else if(i===3 && variant%3===2){
      Object.assign(l,{from:at(860,139),heading:180,ms:[mirror(554,139,15)],to:at(138,379.18),star:at(554,380),rock:[at(774,355)]});
    }
    return l;
  }
  function disk(origin,d,c,r){
    const v=diff(c,origin), proj=dot(v,d);
    const disc=r*r-cross(v,d)**2;
    if(disc<0||proj<=0)return Infinity;
    return proj-Math.sqrt(disc);
  }
  function ray(l){
    let p=l.from,d=unit(l.heading),segments=[],last=-1;
    for(let i=0;i<12;i++){
      let t=Math.min(d.x>0?(1000-p.x)/d.x:d.x<0?-p.x/d.x:Infinity,
                     d.y>0?(520-p.y)/d.y:d.y<0?-p.y/d.y:Infinity);
      let type='sea',index=-1;
      function hit(dist,kind,j=-1){if(dist>1e-5 && dist<t){t=dist;type=kind;index=j}}
      l.ms.forEach((m,j)=>{
        if(j===last)return;
        const u=unit(m.a),denom=cross(d,u);
        if(Math.abs(denom)<1e-8)return;
        const v=diff(m,p);
        if(Math.abs(cross(v,d)/denom)<=half)hit(cross(v,u)/denom,'mirror',j)
      });
      l.rock.forEach(r=>hit(disk(p,d,r,46),'rock'));
      hit(disk(p,d,l.to,31),l.monster?'locked':'tower');
      if(l.monster)hit(disk(p,d,l.monster,38),'monster');
      if(l.star)hit(disk(p,d,l.star,29),'star');
      if(i)hit(disk(p,d,l.from,27),'boat');
      const end=move(p,d,t);
      segments.push({p,end,d,t,type,index});
      if(type!=='mirror')break;
      last=index; p=end; d=reflect(d,l.ms[index].a);
    }
    const lastHit=segments.at(-1);
    return {segments,type:lastHit.type==='mirror'?'loop':lastHit.type,
            length:segments.reduce((s,v)=>s+v.t,0),end:lastHit.end}
  }
  return {create,ray,rad,angle,step,quantize,unit,dot,reflect,move,levels}
})();
if(typeof module!=='undefined')module.exports=Optics;
