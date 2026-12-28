// Orthographic Three.js scene, painted with Canvas2D for offline and non-WebGL browsers.
const atlas = (() => {
  const get = id => document.getElementById(id);
  const canvas = get('map'), ctx = canvas.getContext('2d');
  const paths = Object.fromEntries(Object.entries(geography.paths).map(([k,d])=>[k,new Path2D(d)]));
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,1,100000);
  const scene = new THREE.Scene(), island = new THREE.Group();
  scene.add(island);
  const prism = new THREE.CylinderGeometry(1,1,1,8,1,true);
  const vector = new THREE.Vector3();
  let width,height,scale,zoom=1,angle=.18,dx=0,dy=0,tilted=true,drag,markers=[],hits=[],current=[],hover;
  const labels = ['Burg','Puttgarden','Petersdorf','Orth','Landkirchen','Burgtiefe','Staberdorf','Dänschendorf','Wulfen','Katharinenhof','Bannesdorf','Lemkenhafen'];
  const position = ([x,y]) => new THREE.Vector3(x-12100,0,y-8550);
  function screen(v){
    vector.copy(v).applyMatrix4(island.matrixWorld).project(camera);
    return [(vector.x+1)*width/2+dx,(1-vector.y)*height/2+dy+9];
  }
  function station({lat,lon}){
    return [((lon+180)/360*4096-2172)*4096,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*2048-1304)*4096];
  }
  function update(rows){
    current=rows;
    const stations=get('layer').value==='orgs', counts=new Map();
    for(const r of rows) for(const key of stations?r.orgs:[r.place]) counts.set(key,(counts.get(key)||0)+1);
    markers=[];
    island.clear();
    for(const [key,n] of counts){
      const org=stations && dataset.orgs[key];
      const point=stations ? org.lat && station(org) : geography.places[key];
      if(!point || point[0]<4650 || point[0]>19600 || point[1]>14000) continue;
      const mesh=new THREE.Mesh(prism,material);
      mesh.position.copy(position(point));
      island.add(mesh);
      markers.push({mesh,key,n,name:stations?org.name:key,point});
    }
    const total=markers.reduce((sum,m)=>sum+m.n,0);
    get('coverage').textContent=stations?`${markers.length} Inselstandorte · Veröffentlichte Koordinaten`:`${total.toLocaleString('de-DE')} von ${rows.length.toLocaleString('de-DE')} verortet · Ungefähre Orte`;
    get('coverage').insertAdjacentHTML('afterbegin',icon('info'));
    draw();
  }
  const material=new THREE.MeshBasicMaterial();
  function terrain(){
    const o=screen(position([0,0])),x=screen(position([1,0])),y=screen(position([0,1]));
    ctx.save();
    ctx.transform(x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],...o);
    function paint(k,fill,stroke,w){
      if(fill){ctx.fillStyle=fill;ctx.fill(paths[k],'evenodd')}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w/scale;ctx.stroke(paths[k])}
    }
    ctx.lineJoin='round';ctx.lineWidth=.6/scale;ctx.strokeStyle='#7eaac320';
    ctx.beginPath();
    for(let i=-36000;i<62000;i+=1320){ctx.moveTo(i,-36000);ctx.lineTo(i,62000);ctx.moveTo(-36000,i);ctx.lineTo(62000,i)}
    ctx.stroke();
    for(const w of [125,82,50,27])paint('land',null,'#63bfee0a',w);
    if(tilted){
      for(let j=10;j>0;j--){ctx.save();ctx.translate(0,j*1.7/scale);paint('land',j>7?'#193948':'#265066','#45839d',.7);ctx.restore()}
    }
    paint('land','#304154','#6b9cb3',2);
    ctx.save();ctx.clip(paths.land,'evenodd');
    paint('field','#34495a','#526778',.5);paint('grass','#30535a');paint('urban','#516476');paint('lake','#142737');
    ctx.restore();
    paint('street',null,'#617689',.75);paint('road',null,'#8294a3',1.1);paint('highway',null,'#a4b4c1',1.9);
    paint('land',null,'#80afbf',1);
    ctx.restore();
  }
  function ring(x,y,r,color){
    ctx.beginPath();ctx.ellipse(x,y,r,tilted?r*.62:r,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  function column(m){
    const [x,y]=screen(position(m.point)), f=Math.log1p(m.n)/Math.log(1000);
    const r=(2.5+f*6)*Math.min(1,width/480), h=tilted?(5+f*107)*Math.min(1,width/560):0;
    const color=m.n>50?'#ff4829':m.n>4?'#ff822e':'#ffbd55';
    const glow=ctx.createRadialGradient(x,y,0,x,y,r*4);
    glow.addColorStop(0,color+'cc');glow.addColorStop(1,color+'00');ring(x,y,r*4,glow);
    ring(x,y,r*1.9,color+'44');ctx.strokeStyle=color+'aa';ctx.lineWidth=1;ctx.stroke();
    if(tilted){
      // Project the cylinder faces in camera space, from the base to the illuminated cap.
      const mesh=m.mesh;
      mesh.scale.set(r/scale,h/scale/.81,r/scale);mesh.position.y=mesh.scale.y/2;mesh.updateMatrixWorld();
      const points=Array.from({length:8},(_,i)=>screen(new THREE.Vector3().fromBufferAttribute(prism.attributes.position,i).applyMatrix4(mesh.matrix)));
      const grad=ctx.createLinearGradient(x,y,x,y-h);
      grad.addColorStop(0,color+'70');grad.addColorStop(.8,color);grad.addColorStop(1,'#ffcf77');
      ctx.shadowBlur=12;ctx.shadowColor=color;ctx.fillStyle=grad;ctx.fillRect(x-r,y-h,r*2,h);ctx.shadowBlur=0;
      ctx.fillStyle='#fff4';ctx.fillRect(x-r,y-h,r*.52,h);ctx.fillStyle='#940f0038';ctx.fillRect(x+r*.53,y-h,r*.47,h);
      ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle='#ffdc95';ctx.fill();
    }else ring(x,y,r*1.4,color);
    if(hover===m){ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()}
    hits.push({x,y,h,r,m});
  }
  function draw(){
    width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
    const dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    scale=zoom*Math.min((width-42)/16200,(height-122)/(tilted?6700:11000));
    camera.left=-width/2/scale;camera.right=-camera.left;camera.top=height/2/scale;camera.bottom=-camera.top;
    camera.position.set(0,30000,tilted?41500:0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    island.rotation.y=tilted?angle:0;scene.updateMatrixWorld();
    terrain();hits=[];
    markers.sort((a,b)=>screen(position(a.point))[1]-screen(position(b.point))[1]).forEach(column);
    const boxes=[];
    for(const name of labels){
      const [x,y]=screen(position(geography.places[name]));
      const main=name==='Burg';
      ctx.font=`${main?800:700} ${main?14:11}px Manrope, sans-serif`;
      const w=ctx.measureText(name).width;
      let left=x+(main?14:-w/2),top=y+(main?-9:17);
      if(name==='Wulfen'||name==='Orth')left-=13;
      if(name==='Burgtiefe')left+=22;
      if(!main && (boxes.some(([l,t,r])=>left<r+6 && left+w>l-6 && Math.abs(t-top)<17)||hits.some(a=>a.x>left-3&&a.x<left+w+3&&top>a.y-a.h-3&&top<a.y+12)||top>height-40||top<70))continue;
      boxes.push([left,top,left+w]);ctx.lineWidth=4;ctx.strokeStyle='#12202ee0';ctx.lineJoin='round';ctx.strokeText(name,left,top);ctx.fillStyle=main?'#fff':'#d7e3ed';ctx.fillText(name,left,top);
    }
  }
  function reset(){dx=dy=0;zoom=1;angle=.18;draw()}
  function mode(value){tilted=value;get('flat').classList.toggle('on',!value);get('tilt').classList.toggle('on',value);reset()}
  function magnify(factor){zoom=Math.min(6,Math.max(.7,zoom*factor));draw()}
  get('flat').onclick=()=>mode(false);get('tilt').onclick=()=>mode(true);
  get('home').onclick=reset;get('plus').onclick=()=>magnify(1.25);get('minus').onclick=()=>magnify(.8);
  get('layer').onchange=()=>{reset();update(current)};
  get('expand').onclick=()=>get('mapCard').classList.toggle('expanded');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')get('mapCard').classList.remove('expanded')});
  function hit(e){
    return hits.filter(a=>Math.abs(a.x-e.offsetX)<a.r+6 && e.offsetY>a.y-a.h-7 && e.offsetY<a.y+8)
      .sort((a,b)=>Math.abs(a.x-e.offsetX)-Math.abs(b.x-e.offsetX))[0]?.m;
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,angle,dx,dy};hideTip()};
  canvas.onpointermove=e=>{
    if(drag){
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(tilted&&!e.shiftKey&&zoom<=1)angle=drag.angle+x*.007;
      else {dx=drag.dx+x;dy=drag.dy+y}
      draw();return;
    }
    const m=hit(e);
    if(m!==hover){hover=m;canvas.style.cursor=m?'pointer':'grab';draw()}
    if(m)showTip(e,`${m.name} · ${m.n} Bericht${m.n===1?'':'e'}\nKlicken zum Filtern`);else hideTip();
  };
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){const m=hit(e);if(m)filterBy(get('layer').value,m.key)}
    drag=null;hideTip();
  };
  canvas.onpointercancel=()=>drag=null;canvas.onpointerleave=()=>{hideTip();hover=null;draw()};
  new ResizeObserver(draw).observe(canvas);document.fonts.ready.then(draw);
  return {update};
})();
