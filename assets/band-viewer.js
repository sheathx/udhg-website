/* An interactive concept model based on the supplied MediLink band reference. */
(function () {
  let viewers = [];
  window.destroyBandViews = function () { viewers.forEach(v => v()); viewers = []; };
  window.initBandViews = function () {
    document.querySelectorAll('[data-band-viewer]').forEach(host => {
      const canvas = host.querySelector('canvas');
      const fallback = host.querySelector('.band-fallback');
      if (!window.THREE) { fallback.hidden = false; canvas.hidden = true; return; }
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
      catch (_) { fallback.hidden = false; canvas.hidden = true; return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
      camera.position.set(0, 1.4, 6.4); camera.lookAt(0, 0, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x869990, 2.15));
      const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(-3, 6, 5); scene.add(key);
      const fill = new THREE.DirectionalLight(0xc8dbd7, 1.2); fill.position.set(4, -1, -3); scene.add(fill);
      const band = new THREE.Group(); band.rotation.set(-.15, -.35, -.08); scene.add(band);
      const white = new THREE.MeshStandardMaterial({color:0xf1f3ef, roughness:.8, metalness:.02, side:THREE.DoubleSide});
      const silver = new THREE.MeshStandardMaterial({color:0xc6cecf, roughness:.26, metalness:.8});
      const blue = new THREE.MeshStandardMaterial({color:0x135ba1, roughness:.45, metalness:.1});
      // Elliptical, closed strap with a broad face and shallow thickness.
      const verts=[], indexes=[], n=128, rx=1.75, rz=1.13, width=.55, thickness=.13;
      for(let i=0;i<=n;i++) { const a=i/n*Math.PI*2; for(const y of [-width/2,width/2]) for(const r of [1,1-thickness]) verts.push(rx*r*Math.sin(a),y,rz*r*Math.cos(a)); }
      for(let i=0;i<n;i++){const p=i*4,q=p+4; for(const [a,b] of [[0,1],[3,2],[1,3],[2,0]]) {indexes.push(p+a,q+a,q+b,p+a,q+b,p+b)}}
      const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3)); geometry.setIndex(indexes); geometry.computeVertexNormals();
      band.add(new THREE.Mesh(geometry,white));
      function box(w,h,d,mat,x,y,z){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);band.add(mesh);return mesh;}
      // The front plate, trim and a simplified medical cross are 3D geometry.
      box(1.22,.61,.13,silver,0,0,1.15);
      box(1.28,.035,.14,silver,0,.30,1.15);box(1.28,.035,.14,silver,0,-.30,1.15);
      box(.14,.39,.02,blue,0,0,1.225);box(.40,.13,.02,blue,0,0,1.226);
      for(const x of [-.69,.69])box(.055,.60,.16,silver,x,0,1.1);
      // Buckle details on the reverse help communicate the model's depth.
      box(.48,.49,.10,silver,0,0,-1.14);box(.32,.32,.12,white,0,0,-1.20);box(.045,.34,.14,silver,0,0,-1.24);
      for(let i=-2;i<=2;i++){const hole=new THREE.Mesh(new THREE.CircleGeometry(.033,20),new THREE.MeshStandardMaterial({color:0xa5ada7,roughness:1}));hole.position.set(i*.15,0,-1.155);hole.rotation.y=Math.PI;band.add(hole)}
      function draw(){ if(!host.isConnected)return; renderer.render(scene,camera); }
      function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();draw()}
      const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
      let drag=false,lastX=0,lastY=0;
      canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
      canvas.addEventListener('pointermove',e=>{if(!drag)return;band.rotation.y+=(e.clientX-lastX)*.012;band.rotation.x=Math.max(-1.1,Math.min(1.1,band.rotation.x+(e.clientY-lastY)*.008));lastX=e.clientX;lastY=e.clientY;draw()});
      canvas.addEventListener('pointerup',()=>{drag=false});canvas.addEventListener('pointercancel',()=>{drag=false});
      function rotate(dx,dy=0){band.rotation.y+=dx;band.rotation.x=Math.max(-1.1,Math.min(1.1,band.rotation.x+dy));draw()}
      canvas.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]};if(dirs[e.key]){e.preventDefault();rotate(...dirs[e.key])}});
      host.querySelectorAll('[data-rotate]').forEach(button=>button.addEventListener('click',()=>rotate(Number(button.dataset.rotate))));
      viewers.push(()=>{observer.disconnect();scene.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.material)obj.material.dispose()});renderer.dispose()});
    });
  };
})();
