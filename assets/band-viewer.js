/* Reference-based interactive model of the proposed MediLink identification band. */
(function () {
  let viewers=[];
  window.destroyBandViews=()=>{viewers.forEach(dispose=>dispose());viewers=[]};
  window.initBandViews=()=>document.querySelectorAll('[data-band-viewer]').forEach(host=>{
    const canvas=host.querySelector('canvas'),fallback=host.querySelector('.band-fallback');
    if(!window.THREE){fallback.hidden=false;canvas.hidden=true;return}
    let renderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(_){fallback.hidden=false;canvas.hidden=true;return}
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);
    camera.position.set(0,2.4,6.9);camera.lookAt(0,0,0);
    // A studio environment gives the steel real reflections instead of a flat grey fill.
    const studio=document.createElement('canvas');studio.width=1024;studio.height=512;
    const sx=studio.getContext('2d'),grad=sx.createLinearGradient(0,0,0,512);
    grad.addColorStop(0,'#f5f7f4');grad.addColorStop(.35,'#d4dcda');grad.addColorStop(.53,'#f5f5f1');grad.addColorStop(.72,'#8c9c9b');grad.addColorStop(1,'#313f40');sx.fillStyle=grad;sx.fillRect(0,0,1024,512);
    sx.fillStyle='#ffffff';sx.fillRect(80,55,185,180);sx.fillRect(675,40,100,210);sx.fillStyle='#b3bfbd';sx.fillRect(410,70,45,185);
    const env=new THREE.CanvasTexture(studio);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;
    const pmrem=new THREE.PMREMGenerator(renderer),envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;
    scene.add(new THREE.HemisphereLight(0xffffff,0x9da9a7,1.2));
    const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(-3,6,5);scene.add(key);
    const rim=new THREE.DirectionalLight(0xd9eef0,1.3);rim.position.set(4,3,-4);scene.add(rim);
    const product=new THREE.Group();product.rotation.set(-.12,-.30,-.055);scene.add(product);
    const rx=1.72,rz=1.13,width=.58;
    // Fine surface grain: subtle enough to retain the smooth silicone appearance.
    const grain=document.createElement('canvas');grain.width=256;grain.height=256;const gx=grain.getContext('2d');gx.fillStyle='#aaa';gx.fillRect(0,0,256,256);
    let seed=7103;for(let i=0;i<13000;i++){seed=(seed*16807)%2147483647;let x=seed%256;seed=(seed*16807)%2147483647;let y=seed%256;gx.fillStyle=i%2?'#999':'#bbb';gx.fillRect(x,y,1,1)}
    const bump=new THREE.CanvasTexture(grain);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(5,1);
    const silicone=new THREE.MeshPhysicalMaterial({color:0xf1f2ef,roughness:.78,metalness:0,bumpMap:bump,bumpScale:.012,side:THREE.DoubleSide});
    const edgeMat=new THREE.MeshStandardMaterial({color:0xe2e5e1,roughness:.72,side:THREE.DoubleSide});
    const metal=new THREE.MeshPhysicalMaterial({color:0xa9b4b5,metalness:.92,roughness:.24,envMapIntensity:1.05,side:THREE.DoubleSide});
    const recess=new THREE.MeshStandardMaterial({color:0x889593,roughness:.75});
    function point(a,y,r=1){return new THREE.Vector3(rx*r*Math.sin(a),y,rz*r*Math.cos(a))}
    // Full strap is a solid elliptical band; holes and overlapping strap are modeled separately.
    const pos=[],uv=[],idx=[],n=160;
    for(let i=0;i<=n;i++){let a=i/n*Math.PI*2;for(const y of [-width/2,width/2])for(const r of [1,.93]){let p=point(a,y,r);pos.push(p.x,p.y,p.z);uv.push(i/n,y/width+.5)}}
    for(let i=0;i<n;i++){let p=i*4,q=p+4;for(const [a,b] of [[0,1],[3,2],[1,3],[2,0]])idx.push(p+a,q+a,q+b,p+a,q+b,p+b)}
    const strapGeo=new THREE.BufferGeometry();strapGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));strapGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));strapGeo.setIndex(idx);strapGeo.computeVertexNormals();product.add(new THREE.Mesh(strapGeo,silicone));
    // Parametric curved panels conform to the wristband instead of looking like a box.
    function curvedPanel(start,end,r,h,material,offset=0){const positions=[],uvs=[],faces=[],segments=64;for(let i=0;i<=segments;i++){const t=i/segments,a=start+(end-start)*t;for(const y of [-h/2,h/2]){const p=point(a,y,r);positions.push(p.x,p.y,p.z+offset);uvs.push(t,y/h+.5)}}for(let i=0;i<segments;i++){const p=i*2;faces.push(p,p+2,p+3,p,p+3,p+1)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(faces);geo.computeVertexNormals();const m=new THREE.Mesh(geo,material);product.add(m);return m}
    curvedPanel(-.48,.48,1.027,.62,metal);curvedPanel(-.48,.48,.925,.58,metal);
    // Rounded polished top and bottom lips follow the plate curvature.
    function arcTube(y,radius,mat){const pts=[];for(let i=0;i<=48;i++)pts.push(point(-.48+.96*i/48,y,radius));const curve=new THREE.CatmullRomCurve3(pts);product.add(new THREE.Mesh(new THREE.TubeGeometry(curve,48,.025,8,false),mat))}
    arcTube(.31,1.03,metal);arcTube(-.31,1.03,metal);
    for(const a of [-.49,.49]){const p=point(a,0,1.025);const bar=new THREE.Mesh(new THREE.CapsuleGeometry(.026,.56,4,12),metal);bar.position.copy(p);product.add(bar)}
    function makeArtwork(back=false){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.clearRect(0,0,1024,512);
      if(!back){x.fillStyle='#0863ac';x.fillRect(435,92,145,320);x.fillRect(331,180,353,145);x.strokeStyle='#f3f7f9';x.lineWidth=12;x.lineCap='round';x.beginPath();x.moveTo(350,235);x.lineTo(460,235);x.lineTo(495,270);x.lineTo(640,270);x.stroke();x.beginPath();x.arc(357,235,13,0,7);x.arc(635,270,13,0,7);x.fillStyle='#f3f7f9';x.fill()}
      else{x.save();x.translate(1024,0);x.scale(-1,1);x.fillStyle='#334140';x.font='bold 42px Arial';x.fillText('MEDICAL ID',90,155);x.font='30px Arial';x.fillText('Name: Example',90,220);x.fillText('Blood type: O+',90,270);x.fillText('Emergency contact',90,320);x.font='23px Arial';x.fillText('Illustrative engraving',90,375);x.restore()}
      const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture}
    const frontArt=makeArtwork(),backArt=makeArtwork(true);
    const frontMat=new THREE.MeshBasicMaterial({map:frontArt,transparent:true,side:THREE.DoubleSide,depthWrite:false});
    const backMat=new THREE.MeshBasicMaterial({map:backArt,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false});
    curvedPanel(-.45,.45,1.031,.57,frontMat);curvedPanel(-.45,.45,.922,.55,backMat);
    // Buckle and retention loops: actual open metal/silicone frames, not painted blocks.
    function roundedFrame(w,h,outerR,thick,depth,mat){const shape=new THREE.Shape(),r=outerR;shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
      const hole=new THREE.Path(),iw=w-2*thick,ih=h-2*thick,ir=Math.max(.01,r-thick);hole.moveTo(-iw/2+ir,-ih/2);hole.lineTo(-iw/2, -ih/2+ir);hole.lineTo(-iw/2,ih/2-ir);hole.quadraticCurveTo(-iw/2,ih/2,-iw/2+ir,ih/2);hole.lineTo(iw/2-ir,ih/2);hole.quadraticCurveTo(iw/2,ih/2,iw/2,ih/2-ir);hole.lineTo(iw/2,-ih/2+ir);hole.quadraticCurveTo(iw/2,-ih/2,iw/2-ir,-ih/2);hole.lineTo(-iw/2+ir,-ih/2);shape.holes.push(hole);
      const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.016,bevelSize:.016,bevelSegments:3,curveSegments:8});return new THREE.Mesh(geo,mat)}
    const buckle=new THREE.Group();buckle.position.set(-.14,0,-1.17);buckle.rotation.y=Math.PI;product.add(buckle);
    buckle.add(roundedFrame(.59,.55,.09,.06,.065,metal));
    const tongue=new THREE.Mesh(new THREE.CapsuleGeometry(.025,.34,4,8),metal);tongue.rotation.z=Math.PI/2;tongue.position.set(0,0,.085);buckle.add(tongue);
    for(const x of [.44,.67]){const keeper=roundedFrame(.13,.61,.05,.035,.09,silicone);keeper.position.set(x,0,.02);buckle.add(keeper)}
    // Recessed sizing holes follow the curved underside of the strap.
    for(const a of [2.25,2.39,2.53,2.67,2.81]){const p=point(a,0,1.008),hole=new THREE.Mesh(new THREE.CircleGeometry(.042,20),recess);hole.position.copy(p);hole.rotation.y=a;hole.scale.set(.72,1,1);product.add(hole)}
    function draw(){if(host.isConnected)renderer.render(scene,camera)}
    function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();draw()}
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    let drag=false,lastX=0,lastY=0;
    canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;product.rotation.y+=(e.clientX-lastX)*.012;product.rotation.x=Math.max(-1.2,Math.min(1.2,product.rotation.x+(e.clientY-lastY)*.008));lastX=e.clientX;lastY=e.clientY;draw()});
    canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
    function rotate(dx,dy=0){product.rotation.y+=dx;product.rotation.x=Math.max(-1.2,Math.min(1.2,product.rotation.x+dy));draw()}
    canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]};if(d[e.key]){e.preventDefault();rotate(...d[e.key])}});
    host.querySelectorAll('[data-rotate]').forEach(b=>b.addEventListener('click',()=>rotate(Number(b.dataset.rotate))));
    host.querySelectorAll('[data-band-view]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.bandView==='inside'){product.rotation.set(-1.05,2.9,0);camera.zoom=1.22}else{product.rotation.set(-.12,Number(b.dataset.bandView),-.055);camera.zoom=1}camera.updateProjectionMatrix();draw()}));
    viewers.push(()=>{observer.disconnect();scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});[env,bump,frontArt,backArt].forEach(t=>t.dispose());envTarget.dispose();pmrem.dispose();renderer.dispose()});
  });
})();
