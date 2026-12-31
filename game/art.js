/* Original vector sprites, drawn in local coordinates so they stay upright on phones. */
const Art=(()=>{
  let g,W,H,portrait,sea,seed=1;
  const {rad}=Optics,tau=Math.PI*2,ink='#103948',mint='#bdffef',paper='#fff6d8';
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const pos=p=>portrait?{x:520-p.y,y:p.x}:p;
  const orient=a=>a+(portrait?90:0);
  function paint(f,s,w){if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke()}}
  function path(d,f,s,w=2){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}}
  function oval(x,y,a,b,f,s,w=2,rot=0){g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);paint(f,s,w)}
  function dot(x,y,r,f,s,w=2){oval(x,y,r,r,f,s,w)}
  function box(x,y,w,h,r,f,s,z=2){g.beginPath();g.roundRect(x,y,w,h,r);paint(f,s,z)}
  function line(a,b,c,d,col,w=2){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);paint(null,col,w)}
  function txt(s,x,y,size,c=paper){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='800 '+size+'px "PingFang SC",sans-serif';g.fillText(s,x,y)}
  function at(p,fn,r=0,k=1){g.save();g.translate(p.x,p.y);g.rotate(r);g.scale(k,k);fn();g.restore()}
  function glow(x,y,r,center){let c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,center);c.addColorStop(1,'#ffffff00');dot(x,y,r,c)}
  function gem(x,y,r,c){at({x,y},()=>path('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',c),0,r/10)}
  function palm(x,y,s,flip){
    at({x,y},()=>{
      if(flip)g.scale(-1,1);
      path('M-3 3 Q-4 -28 19 -46 Q3 -25 6 3Z','#966446',ink,2.4);
      for(let j=0;j<4;j++)line(1+j*j*.75,-j*8,5+j*j*.8,-j*8+1,'#efab65',3);
      for(let k=0;k<6;k++)at({x:16,y:-42},()=>{
        path('M0 0 Q7 -19 25 -11 L20 -10 Q32 -10 37 -1 Q27 -6 22 1 L22 -4 L17 2 L13 -2 Q7 3 0 0Z',k%2?'#55b65f':'#9ed852','#1b725b',2);
        path('M1 -1 Q16 -9 30 -5',null,'#d4ec6f',1.5)
      },[-2.8,-1.7,-.52,.38,1.05,2.65][k],k===1?.83:1);
      dot(13,-39,4,'#c38032',ink,1.2);dot(21,-40,4,'#f3af36',ink,1.2);
    },0,s)
  }
  function bush(x,y,s){
    at({x,y},()=>{for(let j=0;j<5;j++)at({x:0,y:0},()=>{
      path('M0 2 Q-15 -13 1 -25 Q13 -11 0 2',j%2?'#88c34f':'#33a873','#137361',1.5);
      line(0,-2,0,-15,'#c3ee67',1.4)
    },(j-2)*.62,j%2?.85:1)},0,s)
  }
  function bank(x,y,k,trees){
    at({x,y},()=>{
      for(let i=3;i>=0;i--)oval(0,4,91+i*11,46+i*10,['#9bf6e1','#53dbbf99','#4bdec15c','#83edc625'][i]);
      path('M-87 4 Q-88 -11 -53 -21 Q-51 -38 -28 -38 Q-4 -58 36 -39 Q65 -44 71 -16 Q99 -1 79 16 Q63 40 28 35 Q-18 54 -52 28 Q-94 24 -87 4Z','#d58d52',paper,3);
      path('M-86 0 Q-88 -14 -51 -22 Q-44 -46 -22 -39 Q8 -60 40 -38 Q69 -40 70 -17 Q96 2 72 16 Q44 29 24 27 Q-13 43 -48 21 Q-82 21 -86 0Z','#fbd384','#fff1b1',4);
      for(let i=0;i<20;i++)dot(rand()*123-62,rand()*30-10,rand()*2+.8,i%2?'#edb265':'#fff0ae');
      oval(-10,-9,57,22,'#bbce54');oval(-10,-13,50,21,'#84bc53');
      if(trees){palm(-28,-7,1.2,true);palm(-12,-16,1.52,false);palm(29,0,.91,false)}
      bush(-47,5,1.12);bush(17,11,.83);bush(-33,4,.9);bush(44,0,1.2);
      for(let i=0;i<8;i++){let u=rand()*82-48;dot(u,rand()*15-4,2.4,i%2?'#ff8b57':'#fff388')}
      path('M-91 22q20 16 31 14m95 6q28 1 47 -15m-60 24l-27 4',null,'#dbfff3',2)
    },0,k)
  }
  function reef(){
    oval(0,16,63,42,'#9bfff350');oval(0,17,54,34,'#326b78',mint,2);
    path('M-47 15L-36 -16L-17 -21L-9 -42L12 -49L32 -24L31 -9L47 4L42 25L19 37L-14 40L-40 29Z','#284459',ink,3);
    path('M-45 12L-34 -15L-15 -19L-8 -41L12 -47L7 -18L-6 -5L-9 24L-35 19Z','#647993');
    path('M-46 12L-34 -14L-15 -20L-23 5L-36 17ZM-15 -19L-8 -41L12 -47L6 -34Z','#97adad');
    path('M28 -9 L8 12 L14 31 L29 19 L44 4Z','#536c82');
    path('M-31 -8L-26 -13M-7 -32L4 -39M35 2L22 11M-55 27L-34 40M-4 46Q22 51 49 29',null,'#c0e8d9',3);
    bush(-22,20,.62)
  }
  function lighthouse(locked,won,t){
    at({x:0,y:68},()=>bank(0,0,.87,false));
    palm(-44,57,.78,true);
    path('M-17 1L-24 64Q0 77 24 64L17 1Z',paper,ink,3);
    path('M-20 27Q0 36 20 27L22 44Q0 54 -22 44Z','#f4603e',ink,1.6);
    path('M9 10L13 69L22 65L16 10Z','#9a737b55');
    box(-6,50,12,19,6,ink);dot(0,23,4,'#73deed',ink,2);
    box(-25,7,50,8,4,'#387373',ink,3);
    box(-17,-18,34,26,4,'#fcc757',ink,4);
    path('M-24 -17L-8 -32H7L24 -17Z','#ff6850',ink,3);
    line(0,-33,0,-52,ink,3);path('M1 -52L21 -48L1 -40Z','#ff744b',ink,2);
    if(locked){dot(0,-4,36,'#51486eda','#9886bb',3);box(-12,-8,24,20,5,'#c2bee9',ink);path('M-7 -8V-14A7 7 0 0 1 7 -14V-8',null,paper,4);dot(0,1,3,ink)}
    else{
      if(won)glow(0,0,127,'#fffdae');
      glow(0,-3,58,'#ffd437ed');dot(0,0,14,'#ffb42c',paper,2);gem(0,0,12,'#fff');
      g.setLineDash([6,7]);dot(0,0,29+Math.sin(t*3)*2,null,'#fffcd0',2.4);g.setLineDash([])
    }
  }
  function envelope(x,y,k){
    at({x,y},()=>{box(-15,-10,30,20,3,paper,ink,2);path('M-13 -8L0 2L13 -8',null,ink,1.8);dot(0,2,3.8,'#ed5e39')},0,k)
  }
  function boat(heading,t){
    const left=Math.cos(heading*rad)<-.5;
    oval(0,30,64,17,'#0e647689');oval(0,32,63,14,null,'#a4fff3',2);
    if(left)g.scale(-1,1);
    line(-39,-42,-39,9,ink,3);
    path('M-40 -41L-61 -38L-53 -33L-61 -27L-40 -28Z','#ff6c48',ink);
    box(-35,-29,36,39,7,paper,ink,3);
    box(-29,-22,24,13,3,'#42b6c1',ink,2);
    line(-16,-22,-16,-11,ink,2);box(-40,-34,47,9,4,'#e65036',ink,2.5);
    path('M-53 2L-30 3L-10 3L44 -5Q39 20 21 29L-28 29Q-49 23 -53 2Z','#da5333',ink,3);
    path('M-47 14Q-2 23 37 10L30 19Q-1 29 -41 21Z',paper);
    path('M-54 1Q-15 9 44 -6',null,'#ffc946',5);
    dot(-26,12,9,'#ff7950',ink,2);dot(-26,12,5,ink,paper,3);
    if(left)g.scale(-1,1);
    at({x:0,y:-4},()=>envelope(0,0,.88),.12);
    at({x:0,y:0},()=>{
      path('M4 -7L23 -14V14L4 7Z','#f8ae39',ink,3);box(20,-15,7,30,3,paper,ink);
      glow(29,0,23,'#fff28d')
    },heading*rad);
    path('M-42 33 Q-32 28 -21 33T2 33M15 31q21 6 34 -3',null,paper,3)
  }
  function stamp(t){
    glow(0,0,59,'#ffd8499a');
    at({x:0,y:Math.sin(t*2.7)*3},()=>{
      box(-20,-24,40,48,3,'#ffe58f',ink,3);box(-14,-18,28,36,2,'#ee8041','#fff7cb',2);
      for(let i=0;i<5;i++){dot(-20,8*i-16,2,ink);dot(20,8*i-16,2,ink)}
      path('M0 -13L4 -4L13 -3L6 4L8 13L0 9L-8 13L-6 4L-13 -3L-4 -4Z','#fff2a1');
    },.17);
    gem(26,-23,8+3*Math.sin(t*3),'#fff8bc');gem(-26,18,5,paper)
  }
  function monster(t){
    for(let i=0;i<6;i++)dot(36*Math.cos(i*1.04+t),29*Math.sin(i*1.04+t),18,'#8e7ac579');
    path('M-28 16Q-47 -40 -18 -29Q3 -41 22 -26Q47 -32 31 15L43 31L22 28L13 40L-1 30L-21 39L-25 27L-43 27Z','#8776c4',ink,3);
    oval(0,0,29,21,'#37385c');oval(-11,-1,4,7,'#ffedab');oval(11,-1,4,7,'#ffedab');
    path('M-3 10 Q0 5 4 10',null,paper,2);gem(0,-28,9,'#ffc644')
  }
  function mirror(a,on,number,t,first){
    oval(0,7,64,58,'#02394b65');
    dot(0,0,59,'#12485a',ink,3);dot(0,0,55,'#1d6773','#70a69c',3);dot(0,0,48,'#103d50','#112f41',2);
    if(on)dot(0,0,65+2*Math.sin(t*3),null,'#fff3af',2.8);
    for(let j=0;j<24;j++)at({x:0,y:0},()=>line(0,-51,0,j%3?-54:-58,j%3?'#7aa8a6':'#ffd070',j%3?1.5:3),j*tau/24);
    at({x:0,y:0},()=>{
      box(-53,-10,106,20,6,'#519bad',ink,3);box(-51,-7,102,14,4,'#a6ffe8','#e0fff7',1.8);
      path('M-39 6L-27 -6H-15L-27 6ZM5 6L17 -6H34L22 6Z','#ffffffc9');
      box(-56,-13,10,26,4,'#ffab3a',ink,2);box(46,-13,10,26,4,'#ffab3a',ink,2)
    },a*rad);
    if(number) {dot(0,0,14,'#ffca61',ink,2);txt(number,0,1,17,ink)}
    if(first){
      at({x:0,y:0},()=>path('M-26 -70Q-3 -78 19 -72L18 -79L32 -68L16 -63L17 -69Q-3 -74 -26 -67Z','#fff2b0'),.13*Math.sin(t*4))
    }
  }
  function background(stage){
    seed=70+stage;
    let grad=g.createLinearGradient(0,0,W*.4,H);
    let colors=[['#3bc9c3','#138fa4','#116681'],['#66cfd4','#418ead','#475d92'],['#53c7ad','#178f91','#0b6076'],['#5984a3','#305b86','#353d73']][stage];
    colors.forEach((v,i)=>grad.addColorStop(i*.5,v));g.fillStyle=grad;g.fillRect(0,0,W,H);
    for(let i=0;i<75;i++){
      let x=rand()*W,y=rand()*H;
      oval(x,y,rand()*140+20,rand()*39+7,i%2?'#7efcde12':'#00668010',null,1,-.28);
    }
    for(let i=0;i<4;i++)at(pos([{x:170,y:180},{x:900,y:280},{x:263,y:435},{x:650,y:231}][i]),()=>{
      path('M-21 -12Q-5 -5 5 -34Q6 -8 30 -3Q8 -4 1 16Q-20 2 -60 3Q-34 0 -21 -12','#06536b45')
    },.3+i*1.3,.7+i*.22);
    for(let i=0;i<330;i++){
      let x=rand()*W,y=rand()*H;
      line(x,y,x+rand()*19+3,y-1,i%3?'#a1f7e737':'#ffffff41',rand()*2+1);
    }
    let islands=[[[-7,96,1.42],[970,480,1.34],[880,-30,1.3],[290,555,1.05]],
      [[30,397,1.31],[945,50,1.24],[625,563,1.46]],
      [[149,0,1.47],[955,94,1.07],[-40,495,1.4],[343,555,.94]],
      [[88,4,1.16],[974,500,1.4],[495,543,.86]]][stage];
    for(let [x,y,k] of islands){let p=pos({x,y});bank(p.x,p.y,k,true)}
    for(let i=0;i<2100;i++){g.fillStyle='#feffff18';g.fillRect(rand()*W,rand()*H,1.6,1.6)}
  }
  function init(canvas,tall,stage){
    portrait=tall; W=tall?520:1000; H=tall?1000:520;
    canvas.width=W*2;canvas.height=H*2;
    sea=document.createElement('canvas');sea.width=W*2;sea.height=H*2;g=sea.getContext('2d');g.scale(2,2);
    g.lineJoin=g.lineCap='round';background(stage);
    g=canvas.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';
  }
  function water(t){
    g.drawImage(sea,0,0,W,H);seed=410;
    for(let i=0;i<48;i++){
      let x=rand()*W,y=rand()*H,r=Math.sin(i*13+t*2);
      if(r>.2)gem(x,y,r*(3+rand()*4),'#edffedbe');else rand()
    }
    for(let i=0;i<12;i++){
      let x=(t*12+113*i)%(W+80)-50,y=(i+1)*H/13+Math.sin(i+t)*7;
      at({x,y},()=>path('M-7 0Q1 -6 9 0Q1 6 -7 0L-12 4L-11 -4Z','#003d5547'),.15*Math.sin(i+3*t))
    }
  }
  function ray(s,t,solid){
    let a=pos(s.p),b=pos(s.end);
    g.save();
    g.shadowColor=solid?'#ffb613':'#bbfffa';g.shadowBlur=solid?15:4;
    if(solid){line(a.x,a.y,b.x,b.y,'#ffab28ad',11);line(a.x,a.y,b.x,b.y,'#ffe551',6);line(a.x,a.y,b.x,b.y,'#fffde6',2.7)}
    else{g.setLineDash([10,9]);g.lineDashOffset=-24*t;line(a.x,a.y,b.x,b.y,'#fff8d7dc',3)}
    g.restore();
    for(let k=.47;k<.87;k+=.37)at({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k},()=>path('M-5 -6L2 0L-5 6',null,solid?'#fffbd3':'#fff8d0',3),Math.atan2(b.y-a.y,b.x-a.x))
  }
  function normal(seg,m,full){
    let a=orient(m.a+90)*rad;
    let d=orient(Optics.angle(seg.d)+180)*rad;
    if(Math.cos(a-d)<0)a+=Math.PI;
    let h=Math.acos(Math.min(1,Math.max(0,Math.cos(a-d))));
    at(pos(seg.end),()=>{
      at({x:0,y:0},()=>{
        g.setLineDash([5,5]);line(-85,0,112,0,'#fffdf3',2);g.setLineDash([]);
        const side=Math.sin(d-a)>0?1:-1;
        function arc(s,col){
          const end=s*h;
          g.beginPath();g.arc(0,0,37,Math.min(0,end),Math.max(0,end));paint(null,col,3);
          if(h>.2)at({x:0,y:0},()=>line(33,0,41,0,col,2),end/2)
        }
        arc(side,'#ffcf60');if(full)arc(-side,'#fffbe6')
      },a);
      const deg=Math.round(h/rad*10)/10;
      let x=Math.max(-74,Math.min(74,Math.cos(a)*110)),y=Math.sin(a)*106;
      const label=full?deg+'° = '+deg+'°':'入射角 '+deg+'°';
      box(x-57,y-14,114,28,11,ink);txt(label,x,y+1,15)
    })
  }
  function scene(state,t){
    let {l,trace,selected,guide,show,travel,won,burst,turns}=state;
    water(t);
    for(let r of l.rock)at(pos(r),reef);
    if(l.star)at(pos(l.star),()=>stamp(t));
    if(l.monster)at(pos(l.monster),()=>monster(t));
    at(pos(l.to),()=>lighthouse(l.monster,won,t));
    const segments=trace.segments;
    segments.forEach((s,i)=>{if(!i||show)ray(s,t,!i||won)});
    at(pos(l.from),()=>boat(orient(l.heading),t));
    l.ms.forEach((m,j)=>at(pos(m),()=>mirror(orient(m.a),j===selected,l.ms.length>1?j+1:0,t,!turns&&j===0)));
    segments.forEach((s,i)=>{
      if(s.type!=='mirror'||(i&&!show))return;
      const mr=pos(s.end),k=l.ms.length===1?0:14;
      function leg(vec,sign,col){
        const a=pos(Optics.move(s.end,vec,k*sign)),b=pos(Optics.move(s.end,vec,59*sign));
        line(a.x,a.y,b.x,b.y,'#11304699',5);line(a.x,a.y,b.x,b.y,col,3.2)
      }
      leg(s.d,-1,'#ffe56c'); if(show&&segments[i+1])leg(segments[i+1].d,1,'#fffde6');
      if(!k)dot(mr.x,mr.y,4,'#fff8ad')
    });
    if(guide)segments.forEach((s,i)=>{if(s.type==='mirror'&&s.index===selected&&(show||!i))normal(s,l.ms[s.index],show)});
    if(travel>=0){
      let len=travel;
      for(let seg of segments){
        if(len<=seg.t){
          const p=pos(Optics.move(seg.p,seg.d,len));
          glow(p.x,p.y,51,'#fff6a4');envelope(p.x,p.y,1.35);break
        }
        len-=seg.t
      }
    }
    if(burst){
      const frac=t-burst.time;
      if(frac>=0&&frac<1){
        let p=pos(burst.point);
        g.save();g.globalAlpha=1-frac;
        dot(p.x,p.y,17+98*frac,null,paper,3);
        for(let i=0;i<20;i++){let a=tau*i/20;let r=24+frac*(42+i%5*19);gem(p.x+r*Math.cos(a),p.y+r*Math.sin(a)+frac*frac*36,9,i%2?paper:'#ffcd43')}
        g.restore()
      }
    }
  }
  return {init,scene,pos,orient}
})();
