import * as THREE from './three/build/three.module.js';
import {GLTFLoader} from './three/addons/loaders/GLTFLoader.js';

const staticBrand='/lunar/relight-brand.png'; // Actual optical-alpha Blender brand render; static placements only.
const model='/lunar/full-model/moon.gltf';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const active=new Map();
let master;
function load(){return master ||= new GLTFLoader().loadAsync(model)}
function stage(wrapper) {
  if(active.has(wrapper))return;
  wrapper.classList.add('wtn-3d-wrap');
  const listeners=new AbortController(),on=(event,callback)=>wrapper.addEventListener(event,callback,{signal:listeners.signal});
  wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label','Interactive three-dimensional Win The Night lunar logo. Drag left or right to spin. Use arrow keys to rotate or Home to reset.');wrapper.tabIndex=0;
  // Preserve React-owned DOM nodes; hide original hero art with CSS instead.
  const hint=document.createElement('span');hint.className='wtn-control-hint';hint.hidden=true;wrapper.append(hint);
  const showUnavailable=()=>{wrapper.querySelector('canvas')?.remove();const fallback=document.createElement('img');fallback.className='wtn-webgl-error-fallback';fallback.src=staticBrand;fallback.alt='Win The Night lunar logo';wrapper.append(fallback);};
  let renderer;
  try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});}
  catch {active.set(wrapper,{dispose:()=>listeners.abort()});showUnavailable();return;}
  renderer.setPixelRatio(devicePixelRatio || 1);
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3.85,3.85,3.85,-3.85,.1,50);
  camera.position.set(0,0,14);camera.lookAt(0,0,.7);camera.layers.enable(1);
  const root=new THREE.Group();scene.add(root);const frontSpill={value:1};const inverseLogoRoot=new THREE.Matrix4();let glyphMaskTarget=null;
  function light(type,color,intensity,pos,glyphs=false){const l=new type(color,intensity);if(pos)l.position.set(...pos);l.layers.enable(1);if(glyphs)l.layers.set(1);scene.add(l);return l}
  light(THREE.AmbientLight,0x647b91,.07);
  light(THREE.DirectionalLight,0xa7d9f6,3.05,[-8,.5,-2.3]);
  light(THREE.DirectionalLight,0x66c5e5,.55,[-7,3,-4]);
  light(THREE.DirectionalLight,0x577b8a,.07,[4,0,2]);
  light(THREE.DirectionalLight,0xd5f5ff,1.15,[1,3,7],true);
  // Subtle artistic blue scattering shell follows actual lunar sphere, not a flat halo.
  const shell=new THREE.Mesh(new THREE.SphereGeometry(3.245,96,64),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.AdditiveBlending,
    uniforms:{rimColor:{value:new THREE.Color(0x6fc8ef)}},
    vertexShader:'varying vec3 vNormal; varying vec3 vPosition; void main(){ vNormal=normalize(mat3(modelMatrix)*normal); vPosition=(modelMatrix*vec4(position,1.0)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.0); }',
    fragmentShader:'varying vec3 vNormal; varying vec3 vPosition; uniform vec3 rimColor; void main(){ vec3 n=normalize(vNormal); vec3 v=normalize(cameraPosition-vPosition); float rim=pow(1.0-max(dot(n,v),0.0),5.5); float light=0.035+0.965*smoothstep(-0.50,0.84,-n.x); gl_FragColor=vec4(rimColor,rim*light*0.33); }'
  }));shell.renderOrder=2;root.add(shell);
  // A shallow 3D optical shell around the actual radius gives the logo's softer blue edge.
  // The curve is centered on the true lunar limb and fades outward, never lighting the face.
  const scatter=new THREE.Mesh(new THREE.SphereGeometry(3.78,96,64),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.AdditiveBlending,
    uniforms:{glowColor:{value:new THREE.Color(0x54c5ed)}},
    vertexShader:'varying vec3 vPosition; varying vec3 vNormal; void main(){ vPosition=(modelMatrix*vec4(position,1.0)).xyz; vNormal=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.0); }',
    fragmentShader:'varying vec3 vPosition; varying vec3 vNormal; uniform vec3 glowColor; void main(){ float r=length(vPosition.xy); float d=max(0.0,r-3.20); float outside=smoothstep(3.13,3.23,r)*(0.68*exp(-pow(d/0.18,1.55))+0.32*exp(-pow(d/0.34,1.8))); float weight=0.08+0.92*smoothstep(-0.60,0.75,-normalize(vNormal).x); gl_FragColor=vec4(glowColor,outside*weight*0.39); }'
  }));scatter.renderOrder=3;root.add(scatter);
  renderer.domElement.setAttribute('aria-hidden','true');wrapper.append(renderer.domElement);
  // The approved relight is calibrated on the real lunar relief and actual glyph geometry.
  let yaw=0,pitch=0,targetYaw=0,targetPitch=0,held=false,lastX=0,lastY=0,lastTouch=performance.now(),visible=true,disposed=false,idleYaw=0,idlePitch=0;
  let startX=0,startY=0,dragged=false,suppressClick=false,returnAt=Infinity,motion=null,interacted=false;
  const tau=Math.PI*2, nearestFront=a=>Math.round(a/tau)*tau;
  const startMotion=(kind,now=performance.now())=>{
    if(reduced){yaw=targetYaw=0;pitch=targetPitch=0;motion=null;returnAt=Infinity;needsFrame=true;return;}
    yaw+=idleYaw;pitch+=idlePitch;idleYaw=idlePitch=0;
    const endYaw=kind==='spin'?nearestFront(yaw)+tau:nearestFront(yaw);
    motion={kind,elapsed:0,duration:kind==='spin'?1390:940,fromYaw:yaw,fromPitch:pitch,endYaw,endPitch:nearestFront(pitch)};
    returnAt=Infinity;interacted=true;lastTouch=now;needsFrame=true;
  };
  const reset=()=>{startMotion('return')};
  const onReset=()=>reset();document.addEventListener('wtn-reset',onReset);
  const adjust=(dx,dy)=>{targetYaw+=dx*.009;targetPitch+=dy*.007;lastTouch=performance.now();interacted=true;needsFrame=true;};
  on('pointerdown',e=>{
    if((e.pointerType==='mouse'&&e.button!==0)||held)return;
    if(!motion){yaw+=idleYaw;pitch+=idlePitch;idleYaw=idlePitch=0;targetYaw=yaw;targetPitch=pitch;}
    held=true;dragged=false;suppressClick=false;startX=lastX=e.clientX;startY=lastY=e.clientY;returnAt=Infinity;lastTouch=performance.now();wrapper.setPointerCapture(e.pointerId);
  });
  on('pointermove',e=>{
    if(!held)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)>6){dragged=true;motion=null;yaw+=idleYaw;pitch+=idlePitch;idleYaw=idlePitch=0;targetYaw=yaw;targetPitch=pitch;adjust(e.clientX-startX,e.clientY-startY)}
    else if(dragged)adjust(dx,dy);
    lastX=e.clientX;lastY=e.clientY;
  });
  const release=(e,cancelled=false)=>{
    if(!held)return;held=false;lastTouch=performance.now();
    if(dragged){suppressClick=true;returnAt=reduced?Infinity:lastTouch+900;needsFrame=true;return}
    if(!cancelled&&!motion){suppressClick=true;startMotion('spin',lastTouch)}
    else if(!motion&&!reduced){suppressClick=cancelled;returnAt=lastTouch+900;}
  };
  on('pointerup',e=>release(e));on('pointercancel',e=>release(e,true));on('lostpointercapture',e=>release(e,true));
  on('click',e=>{if(suppressClick){suppressClick=false;return}if(!motion&&!dragged)startMotion('spin');});
  on('keydown',e=>{
    if(e.key==='Home'){e.preventDefault();reset();return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat&&!motion)startMotion('spin');return}
    const keys={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,-20],ArrowDown:[0,20]};
    if(keys[e.key]){e.preventDefault();motion=null;targetYaw=yaw;targetPitch=pitch;adjust(...keys[e.key]);returnAt=reduced?Infinity:performance.now()+900;}
  });
  let needsFrame=true;
  const resize=()=>{needsFrame=true;const w=Math.max(1,wrapper.clientWidth),h=Math.max(1,wrapper.clientHeight);renderer.setSize(w,h,false);const ar=w/h;camera.left=-3.85*ar;camera.right=3.85*ar;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(wrapper);resize();
  const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{rootMargin:'80px'});visibility.observe(wrapper);
  active.set(wrapper,{dispose:()=>{listeners.abort();disposed=true;observer.disconnect();visibility.disconnect();document.removeEventListener('wtn-reset',onReset);glyphMaskTarget?.dispose();renderer.dispose();}});
  load().then(gltf=>{
    if(disposed)return;
    const actual=gltf.scene.clone(true);
    // Separate glyph-only front lighting; preserve lunar material and relief.
    const glyphs=new THREE.Group();root.add(actual);root.add(glyphs);actual.updateMatrixWorld(true);
    const glyphMeshes=[];let lunarMesh;
    actual.traverse(o=>{if(!o.isMesh)return;if(/^Moon/i.test(o.name)){lunarMesh=o;}else{glyphMeshes.push(o);o.layers.set(1);}});
    const opalMeshes=[];
    function widenRail(mesh,factor) {
      const g=mesh.geometry.clone();g.computeBoundingBox();
      const center=g.boundingBox.getCenter(new THREE.Vector3()),size=g.boundingBox.getSize(new THREE.Vector3());
      const spans=[size.x,size.y,size.z],thin=spans.indexOf(Math.min(...spans));
      const scale=[factor,factor,factor];scale[thin]=1;
      g.translate(-center.x,-center.y,-center.z);g.scale(...scale);g.translate(center.x,center.y,center.z);
      mesh.geometry=g;
    }
    for(const mesh of glyphMeshes) {
      glyphs.attach(mesh);
      const mat=mesh.material?.name?.toLowerCase()||'';
      if(mat.includes('opal')){
        opalMeshes.push(mesh);
        mesh.material=mesh.material.clone();
        mesh.material.color.set(0xf5faff);
        mesh.material.emissive.set(0xf4f8ff);
        mesh.material.emissiveIntensity=0.74;
        mesh.material.metalness=0.10;
        mesh.material.toneMapped=false;
      } else if(mat.includes('light pipe')){
        widenRail(mesh,1.046);
        mesh.material=mesh.material.clone();mesh.material.color.set(0x18a9f5);mesh.material.emissive.set(0x35bfff);mesh.material.emissiveIntensity=1.40;mesh.material.metalness=.12;mesh.material.toneMapped=false;
      } else if(mat.includes('enamel')){
        widenRail(mesh,1.014);
        mesh.material=mesh.material.clone();mesh.material.color.set(0x0b3255);mesh.material.emissive.set(0x096a9c);mesh.material.emissiveIntensity=.12;
      } else if(mat.includes('chamfer')){
        widenRail(mesh,1.026);
        mesh.material=mesh.material.clone();mesh.material.color.set(0x65b6df);mesh.material.emissive.set(0x2d83b4);mesh.material.emissiveIntensity=.21;mesh.material.metalness=.45;
      }
    }
    // Enlarge the traced lockup around its visual center while retaining actual depth.
    glyphs.scale.set(1.19,1.19,1);
    // Render a real mask from the original opal glyph surfaces. This texture drives
    // shaped local light reflected behind the letters on the actual lunar geometry.
    root.updateMatrixWorld(true);
    glyphMaskTarget=new THREE.WebGLRenderTarget(512,512,{depthBuffer:true,stencilBuffer:false});
    const maskScene=new THREE.Scene(),maskCamera=new THREE.OrthographicCamera(-3.85,3.85,3.85,-3.85,.1,50);
    maskCamera.position.set(0,0,14);maskCamera.lookAt(0,0,.7);
    const whiteMaskMaterial=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
    for(const mesh of opalMeshes){const copy=new THREE.Mesh(mesh.geometry,whiteMaskMaterial);copy.matrixAutoUpdate=false;copy.matrix.copy(mesh.matrixWorld);maskScene.add(copy);}
    renderer.setRenderTarget(glyphMaskTarget);renderer.setClearColor(0x000000,1);renderer.clear();renderer.render(maskScene,maskCamera);renderer.setRenderTarget(null);renderer.setClearColor(0x000000,0);
    whiteMaskMaterial.dispose();
    wrapper.dataset.glyphMaskLayers=String(opalMeshes.length);
    // Preserve fine surface detail but keep a brand-accurate near-black center/right with blue crescent.
    wrapper.dataset.lunarMesh=lunarMesh?.name||'missing';wrapper.dataset.lunarVertices=String(lunarMesh?.geometry?.attributes?.position?.count||0);wrapper.dataset.glyphCount=String(glyphMeshes.length);
    if(lunarMesh){
      lunarMesh.material=lunarMesh.material.clone();
      lunarMesh.material.onBeforeCompile=shader=>{
        shader.uniforms.frontSpill=frontSpill;
        shader.uniforms.glyphMask={value:glyphMaskTarget.texture};
        shader.uniforms.inverseLogoRoot={value:inverseLogoRoot};
        shader.vertexShader='uniform mat4 inverseLogoRoot; varying vec3 vLogoSurface;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vLogoSurface=(inverseLogoRoot*modelMatrix*vec4(transformed,1.0)).xyz;');
        shader.fragmentShader='uniform float frontSpill; uniform sampler2D glyphMask; varying vec3 vLogoSurface;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
          `vec2 p = -vViewPosition.xy / 3.21; float radial = clamp(length(p), 0.0, 1.0); float fresnel = pow(1.0 - sqrt(max(0.0, 1.0-radial*radial)), 1.50);
          float leftWeight = smoothstep(-0.55, 0.85, -p.x); float crescent = smoothstep(0.065,0.75,fresnel)*leftWeight;
          float darkLevel = mix(0.065,0.19,smoothstep(-0.87,0.37,-p.x));
          float regolith = clamp(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722))*6.0,0.40,1.35);
          outgoingLight *= mix(darkLevel,1.0,crescent);
          outgoingLight += vec3(0.018,0.070,0.110)*pow(fresnel,2.1)*leftWeight;
          outgoingLight += vec3(0.0009,0.0090,0.0145)*regolith*(1.0-crescent);
          float topSpill = exp(-pow(p.x/0.58,4.0)-pow((p.y-0.39)/0.36,4.0));
          float midSpill = exp(-pow(p.x/0.31,4.0)-pow(p.y/0.22,4.0));
          float lowerSpill = exp(-pow(p.x/0.70,4.0)-pow((p.y+0.43)/0.31,4.0));
          float glow = clamp(0.70*topSpill+0.45*midSpill+0.90*lowerSpill,0.0,1.0)*frontSpill;
          outgoingLight += vec3(0.006,0.032,0.043)*glow*regolith;
          vec2 muv=vLogoSurface.xy/7.70+0.5;
          float localMask=0.20*texture2D(glyphMask,muv).r;
          localMask += 0.10*(texture2D(glyphMask,muv+vec2(0.018,0.0)).r+texture2D(glyphMask,muv-vec2(0.018,0.0)).r+texture2D(glyphMask,muv+vec2(0.0,0.018)).r+texture2D(glyphMask,muv-vec2(0.0,0.018)).r);
          localMask += 0.07*(texture2D(glyphMask,muv+vec2(0.018,0.018)).r+texture2D(glyphMask,muv+vec2(-0.018,0.018)).r+texture2D(glyphMask,muv+vec2(0.018,-0.018)).r+texture2D(glyphMask,muv-vec2(0.018,0.018)).r);
          float localSpill=clamp(localMask,0.0,1.0)*smoothstep(0.08,0.58,vLogoSurface.z/3.21);
          outgoingLight += vec3(0.004,0.028,0.044)*localSpill*regolith;
#include <opaque_fragment>`);
      };
      lunarMesh.material.customProgramCacheKey=()=> 'wtn-relight-v7-glyph-mask';
    }wrapper.dataset.model='actual-lroc-lola-glyphs';resize();
    let hasEntered=false;
    const projectedCenter=new THREE.Vector3(),worldCenter=new THREE.Vector3(),projectedEdge=new THREE.Vector3(),horizontalAxis=new THREE.Vector3(1,0,0);
    const sphereCenter=new THREE.Vector3();let sphereRadius=3.2;
    if(lunarMesh){lunarMesh.geometry.computeBoundingSphere();sphereCenter.copy(lunarMesh.geometry.boundingSphere.center);sphereRadius=lunarMesh.geometry.boundingSphere.radius;}
    let lastFrame=0;
    function frame(now){
      if(disposed)return;
      requestAnimationFrame(frame);if(!visible||document.hidden)return;
      const moving=held||!!motion||Math.abs(yaw-targetYaw)>.0005||Math.abs(pitch-targetPitch)>.0005;
      
      if(now-lastFrame<(moving?16:41))return;
      if(reduced&&!needsFrame&&!motion&&Math.abs(yaw-targetYaw)<0.0001&&Math.abs(pitch-targetPitch)<0.0001)return;
      const dt=lastFrame?Math.min(100,now-lastFrame):16;lastFrame=now;needsFrame=false;
      if(!held&&!motion&&now>=returnAt)startMotion('return',now);
      if(motion){
        motion.elapsed+=Math.min(dt,64);
        const t=THREE.MathUtils.clamp(motion.elapsed/motion.duration,0,1);
        const smooth=u=>u*u*(3-2*u);
        let progress,tilt=0;
        if(motion.kind==='spin'){
          // A little reverse anticipation, one fast physical turn, then an elastic settle.
          const windup=.017,overshoot=.008;
          if(t<.12)progress=-windup*smooth(t/.12);
          else if(t<.90){const u=(t-.12)/.78;progress=-windup+(1+windup+overshoot)*smooth(u);}
          else progress=1+overshoot*(1-smooth((t-.90)/.10));
          tilt=.026*Math.sin(Math.PI*t)*Math.sin(2*Math.PI*t);
        }else{
          // Critically damped return instead of a mechanically symmetric turn.
          const damping=u=>1-(1+6*u)*Math.exp(-6*u);
          progress=t>=1?1:damping(t)/damping(1);
        }
        yaw=THREE.MathUtils.lerp(motion.fromYaw,motion.endYaw,progress);
        pitch=THREE.MathUtils.lerp(motion.fromPitch,motion.endPitch,Math.min(1,Math.max(0,progress)))+tilt;
        targetYaw=yaw;targetPitch=pitch;
        if(t>=1){yaw=targetYaw=0;pitch=targetPitch=0;motion=null}
      }else{
        const ease=reduced?1:1-Math.exp(-dt/95);
        yaw+=(targetYaw-yaw)*ease;pitch+=(targetPitch-pitch)*ease;
      }
      const idleActive=!reduced&&!held&&!motion&&now<returnAt&&returnAt===Infinity&&now-lastTouch>2600;
      const age=Math.max(0,now-lastTouch-2600),fade=THREE.MathUtils.smoothstep(age,0,1500);
      idleYaw=idleActive?fade*.060*Math.sin(age*.00074):0;
      idlePitch=idleActive?fade*.021*Math.sin(age*.00054):0;
      const idle=idleYaw;
      wrapper.dataset.motion=motion?.kind|| (held&&dragged?'drag':'rest');
      root.rotation.set(pitch+idlePitch,yaw+idle,0);root.updateMatrixWorld(true);inverseLogoRoot.copy(root.matrixWorld).invert();
      // Letter spill follows the visible front-facing lockup and fades naturally on rotation.
      frontSpill.value=Math.max(0,Math.cos(yaw+idle)*Math.cos(pitch+idlePitch));
      camera.zoom=1;camera.updateProjectionMatrix();
      wrapper.dataset.rotationY=String(root.rotation.y);
      // Track the real lunar mesh's projected center and radius, independent of the lockup.
      if(lunarMesh){
        worldCenter.copy(sphereCenter).applyMatrix4(lunarMesh.matrixWorld);
        projectedCenter.copy(worldCenter).project(camera);
        const scale=lunarMesh.matrixWorld.getMaxScaleOnAxis();
        projectedEdge.copy(worldCenter).addScaledVector(horizontalAxis,sphereRadius*scale).project(camera);
        const px=(projectedCenter.x+1)*wrapper.clientWidth*.5;
        const py=(1-projectedCenter.y)*wrapper.clientHeight*.5;
        const diameter=Math.abs(projectedEdge.x-projectedCenter.x)*wrapper.clientWidth/.85;
        wrapper.style.setProperty('--halo-x',px+'px');wrapper.style.setProperty('--halo-y',py+'px');wrapper.style.setProperty('--halo-size',diameter+'px');
        wrapper.style.setProperty('--halo-breathe',reduced?'1':String(.96+.04*Math.sin(now*.00095)));
      }
      renderer.render(scene,camera);
      // Start the rise only after the actual GPU frame has painted.
      if(!hasEntered){hasEntered=true;wrapper.classList.add('wtn-ready');requestAnimationFrame(()=>wrapper.classList.add('wtn-entered'));}
    }
    requestAnimationFrame(frame);
  }).catch(()=>{if(!disposed)showUnavailable();renderer.dispose()});
}

export function mount(wrapper){stage(wrapper);return ()=>{const item=active.get(wrapper);if(item){item.dispose();active.delete(wrapper)}wrapper.querySelectorAll('canvas,.wtn-control-hint,.wtn-webgl-error-fallback').forEach(x=>x.remove());wrapper.classList.remove('wtn-3d-wrap','wtn-ready','wtn-entered');};}
