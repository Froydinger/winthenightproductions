import * as THREE from './three/build/three.module.js';
import {GLTFLoader} from './three/addons/loaders/GLTFLoader.js';

const staticBrand='/lunar/relight-brand.png'; // Actual optical-alpha Blender brand render; static placements only.
const model='/lunar/full-model/moon.gltf';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const active=new Map();
let master;
function load(){return master ||= loadFullQuality().catch(e=>{master=undefined;throw e});}
async function loadFullQuality(){
  const loader=new GLTFLoader();
  const loadRaw=()=>loader.loadAsync(model+'?v=full-v1').catch(()=>loader.loadAsync(model+'?v=full-v1&retry=1'));
  if(!('DecompressionStream' in window))return loadRaw();
  const base=model.slice(0,model.lastIndexOf('/')+1), urls=[];
  try{
    const pref=window.__wtnLunarPrefetch;
    const manifest=pref?.manifest||fetch(model+'?v=full-v1').then(r=>{if(!r.ok)throw Error('manifest');return r.text()});
    const blobs=pref?.buffers||[0,1].map(i=>fetch(base+'full-'+i+'.bin.gz?v=full-v1').then(r=>{if(!r.ok)throw Error('buffer');return r.blob()}));
    const [text,...compressed]=await Promise.all([manifest,...blobs]);const json=JSON.parse(text);
    const buffers=await Promise.all(compressed.map(async (b,i)=>{
      const expected=json.buffers[i].byteLength;
      const raw=b.size===expected?await b.arrayBuffer():await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      if(raw.byteLength!==expected)throw Error('Lossless model size mismatch');
      return raw;
    }));
    buffers.forEach((data,i)=>{const url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));urls.push(url);json.buffers[i].uri=url;});
    const gltf=await loader.parseAsync(JSON.stringify(json),base);
    gltf.userData ||= {};gltf.userData.losslessTransferBytes=compressed.reduce((n,b)=>n+b.size,0);
    return gltf;
  }catch(e){return loadRaw()}
  finally{urls.forEach(URL.revokeObjectURL);delete window.__wtnLunarPrefetch;}
}
function stage(wrapper) {
  if(active.has(wrapper))return;
  wrapper.classList.add('wtn-3d-wrap');
  const listeners=new AbortController(),on=(event,callback)=>wrapper.addEventListener(event,callback,{signal:listeners.signal});
  wrapper.setAttribute('role','group');wrapper.setAttribute('aria-label','Interactive three-dimensional Win The Night lunar logo. Drag left or right to spin. Use arrow keys to rotate or Home to reset.');wrapper.tabIndex=0;
  // Preserve React-owned DOM nodes; hide original hero art with CSS instead.
  const hint=document.createElement('span');hint.className='wtn-control-hint';hint.hidden=true;wrapper.append(hint);
  let timer;const showUnavailable=(removeCanvas=true)=>{clearTimeout(timer);wrapper.dispatchEvent(new Event('wtn-lunar-error'));if(removeCanvas)wrapper.querySelector('canvas')?.remove();if(wrapper.querySelector('.wtn-webgl-error-fallback'))return;const fallback=document.createElement('img');fallback.className='wtn-webgl-error-fallback';fallback.src=staticBrand;fallback.alt='Win The Night lunar logo';wrapper.append(fallback);};
  let renderer;
  try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});}
  catch {active.set(wrapper,{dispose:()=>listeners.abort()});showUnavailable();return;}
  timer=setTimeout(()=>showUnavailable(false),20000);
  renderer.domElement.addEventListener('webglcontextlost',()=>showUnavailable());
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
  // Cinematic reveal, rendered by the same WebGL camera and actual model.
  // Procedural turbulent wisps are world-space layers in front of the lunar horizon.
  const revealAlpha={value:0},revealTime={value:0},mistViewport={value:new THREE.Vector2(1,1)},mistEdgePx={value:64*(devicePixelRatio||1)};
  const mistGroup=new THREE.Group();scene.add(mistGroup);
  const mistVert='varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const mistFrag=`varying vec2 vUv;uniform float uTime,uAlpha,uPhase,uEdgePx;uniform vec2 uViewport;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.0,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.02+vec2(13.2,7.8);a*=.5;}return v;}
    void main(){vec2 p=vUv;float wave=sin(p.x*8.4+uTime*1.3+uPhase)*.085;
      float edge=pow(max(0.,sin(p.x*3.14159265)),1.35);
      float band=exp(-pow((p.y-.48-wave)/.18,2.0));
      // Density is compactly supported in a soft ellipsoid strictly inside the mesh.
      // There can be no nonzero rectangular-plane edge, even before viewport clipping.
      vec2 radialUV=(p-vec2(.5,.49))/vec2(.46,.39);
      float radial=length(radialUV);
      float border=pow(max(0.0,1.0-smoothstep(.48,.94,radial)),2.0);
      float screenFeather=pow(smoothstep(0.0,uEdgePx,gl_FragCoord.x)*smoothstep(0.0,uEdgePx,gl_FragCoord.y)*smoothstep(0.0,uEdgePx,uViewport.x-gl_FragCoord.x)*smoothstep(0.0,uEdgePx,uViewport.y-gl_FragCoord.y),1.6);
      if(band*edge*border*screenFeather*uAlpha<.00003)discard;
      vec2 q=vec2(p.x*5.-uTime*.6+uPhase,p.y*6.+uTime*.25);
      float cloud=fbm(q+vec2(fbm(q*.7),fbm(q*.9+9.1))*1.8);
      float detail=smoothstep(.33,.76,cloud);
      float feather=border*screenFeather;
      float wisps=pow(detail,2.1)*band*edge*feather;
      gl_FragColor=vec4(mix(vec3(.01,.14,.26),vec3(.12,.66,.96),detail),wisps*uAlpha*.54);}
  `;
  for(let i=0;i<3;i++){
    const material=new THREE.ShaderMaterial({vertexShader:mistVert,fragmentShader:mistFrag,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{uTime:revealTime,uAlpha:revealAlpha,uViewport:mistViewport,uEdgePx:mistEdgePx,uPhase:{value:i*2.13}}});
    const mist=new THREE.Mesh(new THREE.PlaneGeometry(9.2-i*.35,3.3+i*.24),material);mist.position.set((i-1)*.33,-2.1+i*.17,3.8+i*.11);mist.rotation.z=(i-1)*.045;mist.renderOrder=12+i;mistGroup.add(mist);
  }
  const dustPositions=[],dustSizes=[];
  let seed=92731;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<95;i++){dustPositions.push((rnd()-.5)*8,-2.25+(rnd()-.5)*2.6,3.9+rnd()*.7);dustSizes.push(1.0+rnd()*2.4)}
  const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.Float32BufferAttribute(dustPositions,3));dustGeometry.setAttribute('aSize',new THREE.Float32BufferAttribute(dustSizes,1));
  const dustMaterial=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:revealTime,uAlpha:revealAlpha,uDpr:{value:devicePixelRatio||1}},vertexShader:`attribute float aSize;uniform float uTime,uDpr;varying float vTwinkle;void main(){vec3 p=position;p.y+=uTime*.18;p.x+=sin(uTime*1.4+position.y*8.)*.08;vTwinkle=.35+.65*pow(.5+.5*sin(uTime*7.+position.x*13.),2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=aSize*uDpr;}`,fragmentShader:`uniform float uAlpha;varying float vTwinkle;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.06,.5,d))*vTwinkle*uAlpha;gl_FragColor=vec4(.23,.76,1.,a);}`});const dust=new THREE.Points(dustGeometry,dustMaterial);dust.renderOrder=16;mistGroup.add(dust);mistGroup.visible=false;
  // A small real cyan comet, inspired by the approved WTN shooting-star reveal.
  // One sparse occasional orbit; no textures fetched and no additional WebGL context.
  const cometGroup=new THREE.Group();scene.add(cometGroup);cometGroup.visible=false;
  const cometN=32,cometPoints=Array.from({length:cometN},()=>new THREE.Vector3()),cometAlpha={value:0};
  let orbitRadius=4.2,orbitDirection=1,orbitPass=0,trailArc=.56;
  const orbitBack=new THREE.Vector3(0,0,-1),orbitSide=new THREE.Vector3(1,0,0);
  function chooseOrbit(){
    const k=++orbitPass,phase=(k*2.399963229728653)% (Math.PI*2),tilt=.20+.19*(.5+.5*Math.sin(k*1.713));
    orbitBack.set(Math.sin(tilt)*Math.cos(phase),Math.sin(tilt)*Math.sin(phase),-Math.cos(tilt));
    orbitSide.set(-Math.sin(phase),Math.cos(phase),0);orbitDirection=k%2?1:-1;
    orbitRadius=4.12+.15*(.5+.5*Math.cos(k*1.371));trailArc=.50+.08*(.5+.5*Math.sin(k*2.21));
  }
  const orbitPoint=(a,target)=>target.copy(orbitBack).multiplyScalar(orbitRadius*Math.cos(a)).addScaledVector(orbitSide,orbitRadius*Math.sin(a));
  const makeTrail=(width,color,intensity)=>{
    const geom=new THREE.BufferGeometry(),pos=new Float32Array(cometN*6),uv=new Float32Array(cometN*4),index=[];
    for(let i=0;i<cometN;i++){uv.set([i/(cometN-1),0,i/(cometN-1),1],i*4);if(i<cometN-1){let k=i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}}
    geom.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geom.setAttribute('uv',new THREE.BufferAttribute(uv,2));geom.setIndex(index);
    const mat=new THREE.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uAlpha:cometAlpha,uColor:{value:new THREE.Color(color)},uIntensity:{value:intensity}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float uAlpha,uIntensity;uniform vec3 uColor;void main(){float taper=pow(1.-vUv.x,1.7);float feather=pow(max(0.,1.-abs(vUv.y*2.-1.)),1.3);gl_FragColor=vec4(uColor,uAlpha*uIntensity*taper*feather);}'});
    const mesh=new THREE.Mesh(geom,mat);mesh.frustumCulled=false;mesh.renderOrder=8;cometGroup.add(mesh);return{geom,pos,width};
  };
  const trails=[makeTrail(.13,0x1c8cff,.25),makeTrail(.055,0x39d6ff,.95)];
  const cometCore=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),new THREE.MeshBasicMaterial({color:0xd3faff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));cometCore.renderOrder=10;cometGroup.add(cometCore);
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const glowCtx=glowCanvas.getContext('2d');const glowGrad=glowCtx.createRadialGradient(32,32,0,32,32,32);glowGrad.addColorStop(0,'rgba(220,249,255,.94)');glowGrad.addColorStop(.18,'rgba(70,218,255,.8)');glowGrad.addColorStop(.5,'rgba(21,134,255,.24)');glowGrad.addColorStop(1,'rgba(0,94,255,0)');glowCtx.fillStyle=glowGrad;glowCtx.fillRect(0,0,64,64);
  const cometGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending}));cometGlow.scale.set(.37,.37,1);cometGlow.renderOrder=9;cometGroup.add(cometGlow);
  let cometStart=0,nextCometAt=Infinity;
  function updateComet(now,ready){
    if(reduced||!ready){cometStart=0;cometGroup.visible=false;nextCometAt=now+5500;return}
    if(nextCometAt===Infinity)nextCometAt=now+5500;
    if(!cometStart&&now>=nextCometAt){chooseOrbit();cometStart=now;}
    if(!cometStart)return;
    const t=Math.min(1,(now-cometStart)/2350);
    const a=orbitDirection*Math.PI*2*t;
    for(let i=0;i<cometN;i++)orbitPoint(a-orbitDirection*i/(cometN-1)*trailArc,cometPoints[i]);
    const hidden=cometPoints.every(p=>p.z<0&&Math.hypot(p.x,p.y)<3.0);
    wrapper.dataset.cometPass=String(orbitPass);wrapper.dataset.cometHidden=String(hidden);
    // Both the core and the complete trailing ribbon are deep behind the moon at t=1.
    if(t>=1){cometStart=0;cometGroup.visible=false;nextCometAt=now+12500;return}
    cometGroup.visible=true;const alpha=THREE.MathUtils.smoothstep(t,0,.06)*(1-THREE.MathUtils.smoothstep(t,.94,1));cometAlpha.value=alpha;
    cometCore.position.copy(cometPoints[0]);cometCore.material.opacity=alpha;cometGlow.position.copy(cometPoints[0]);cometGlow.material.opacity=alpha;
    for(const trail of trails){for(let i=0;i<cometN;i++){const p=cometPoints[i],prev=cometPoints[Math.max(0,i-1)],next=cometPoints[Math.min(cometN-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy)||1,w=trail.width*Math.pow(1-i/(cometN-1),.8);const nx=-dy/len*w,ny=dx/len*w;trail.pos.set([p.x+nx,p.y+ny,p.z,p.x-nx,p.y-ny,p.z],i*6)}trail.geom.attributes.position.needsUpdate=true}
  }
  renderer.domElement.setAttribute('aria-hidden','true');wrapper.append(renderer.domElement);
  // The approved relight is calibrated on the real lunar relief and actual glyph geometry.
  let yaw=0,pitch=0,targetYaw=0,targetPitch=0,held=false,lastX=0,lastY=0,lastTouch=performance.now(),visible=true,disposed=false,idleYaw=0,idlePitch=0;
  let startX=0,startY=0,dragged=false,suppressClick=false,returnAt=Infinity,motion=null,interacted=false,heldPointerId=null;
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
  // Prevent accidental WebKit text/image selection without disabling native
  // mobile vertical scrolling or normal links outside the interactive moon.
  on('selectstart',e=>e.preventDefault());
  on('dragstart',e=>e.preventDefault());
  on('pointerdown',e=>{
    if((e.pointerType==='mouse'&&e.button!==0)||held||e.isPrimary===false)return;
    wrapper.setAttribute('data-lunar-pointer-focus','');
    if(e.pointerType!=='touch'){
      if(e.cancelable)e.preventDefault();
      wrapper.focus({preventScroll:true});
    }
    const selection=window.getSelection?.();
    if(selection&&!selection.isCollapsed){
      const area=wrapper.closest('.wtn-editorial-hero,.pod-hero');
      if(area&&(area.contains(selection.anchorNode)||area.contains(selection.focusNode)))selection.removeAllRanges();
    }
    if(!motion){yaw+=idleYaw;pitch+=idlePitch;idleYaw=idlePitch=0;targetYaw=yaw;targetPitch=pitch;}
    held=true;heldPointerId=e.pointerId;dragged=false;suppressClick=false;startX=lastX=e.clientX;startY=lastY=e.clientY;returnAt=Infinity;lastTouch=performance.now();
    try{wrapper.setPointerCapture(e.pointerId)}catch{}
  });
  on('pointermove',e=>{
    if(!held||e.pointerId!==heldPointerId)return;
    if(e.pointerType!=='touch'&&e.cancelable)e.preventDefault();
    const dx=e.clientX-lastX,dy=e.clientY-lastY;
    if(!dragged&&Math.hypot(e.clientX-startX,e.clientY-startY)>6){dragged=true;motion=null;yaw+=idleYaw;pitch+=idlePitch;idleYaw=idlePitch=0;targetYaw=yaw;targetPitch=pitch;adjust(e.clientX-startX,e.clientY-startY)}
    else if(dragged)adjust(dx,dy);
    lastX=e.clientX;lastY=e.clientY;
  });
  const release=(e,cancelled=false)=>{
    if(!held||(e?.pointerId!=null&&e.pointerId!==heldPointerId))return;
    const id=heldPointerId;held=false;heldPointerId=null;lastTouch=performance.now();
    try{if(id!=null&&wrapper.hasPointerCapture(id))wrapper.releasePointerCapture(id)}catch{}
    if(dragged){suppressClick=true;returnAt=reduced?Infinity:lastTouch+900;needsFrame=true;return}
    if(!cancelled&&!motion){suppressClick=true;startMotion('spin',lastTouch)}
    else if(!motion&&!reduced){suppressClick=cancelled;returnAt=lastTouch+900;}
    if(cancelled)suppressClick=true;
  };
  on('pointerup',e=>release(e));on('pointercancel',e=>release(e,true));on('lostpointercapture',e=>release(e,true));
  // Fallback for old WebKit capture failures and interruption when leaving the tab.
  window.addEventListener('pointerup',e=>release(e),{signal:listeners.signal});
  window.addEventListener('pointercancel',e=>release(e,true),{signal:listeners.signal});
  window.addEventListener('blur',e=>release(e,true),{signal:listeners.signal});
  document.addEventListener('visibilitychange',e=>{if(document.hidden)release(e,true)},{signal:listeners.signal});
  on('click',e=>{if(suppressClick){suppressClick=false;return}if(!motion&&!dragged)startMotion('spin');});
  on('blur',()=>wrapper.removeAttribute('data-lunar-pointer-focus'));
  on('keydown',e=>{
    wrapper.removeAttribute('data-lunar-pointer-focus');
    if(e.key==='Home'){e.preventDefault();reset();return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat&&!motion)startMotion('spin');return}
    const keys={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,-20],ArrowDown:[0,20]};
    if(keys[e.key]){e.preventDefault();motion=null;targetYaw=yaw;targetPitch=pitch;adjust(...keys[e.key]);returnAt=reduced?Infinity:performance.now()+900;}
  });
  let needsFrame=true,scrollingUntil=0,scrollPauseStart=0;
  const markScroll=()=>{scrollingUntil=performance.now()+180};window.addEventListener('scroll',markScroll,{passive:true,signal:listeners.signal});
  const hero=wrapper.closest('.wtn-editorial-hero,.pod-hero');
  const fullHeroViewport=!!hero;
  let wideEntrance=false,view={w:1,h:1,x:0,y:0,startY:4.1},viewRevision=0,scissorPrevious=null;
  const layoutViewport=()=>{
    const w=Math.max(1,wrapper.clientWidth),h=Math.max(1,wrapper.clientHeight),unit=7.7/h;
    let vw=w,vh=h,x=0,y=0;
    if(fullHeroViewport&&hero){const outer=hero.getBoundingClientRect(),inner=wrapper.getBoundingClientRect();const left=outer.left-inner.left,top=outer.top-inner.top;vw=Math.max(1,Math.min(hero.clientWidth,Math.ceil(w*1.48)));vh=Math.max(1,Math.min(hero.clientHeight,Math.ceil(h*1.48)));x=Math.max(left,Math.min(left+hero.clientWidth-vw,(w-vw)/2));y=Math.max(top,Math.min(top+hero.clientHeight-vh,(h-vh)/2));}
    if(vw===view.w&&vh===view.h&&Math.abs(x-view.x)<.1&&Math.abs(y-view.y)<.1&&w===view.logoW&&h===view.logoH)return;
    if(vw!==view.w||vh!==view.h){renderer.setSize(vw,vh,false);viewRevision++;scissorPrevious=null;mistViewport.value.set(renderer.domElement.width,renderer.domElement.height);mistEdgePx.value=Math.min(110,vw*.24)*(devicePixelRatio||1);}
    view={w:vw,h:vh,x,y,logoW:w,logoH:h,startY:fullHeroViewport?(vh+y-h/2)*unit+2.35:4.1};
    if(fullHeroViewport){renderer.domElement.classList.add('wtn-hero-viewport');renderer.domElement.style.setProperty('--lunar-view-x',x+'px');renderer.domElement.style.setProperty('--lunar-view-y',y+'px');renderer.domElement.style.setProperty('--lunar-view-w',vw+'px');renderer.domElement.style.setProperty('--lunar-view-h',vh+'px');}else{renderer.domElement.classList.remove('wtn-hero-viewport')}
    const cx=w/2-x,cy=h/2-y;
    camera.left=-cx*unit;camera.right=(vw-cx)*unit;camera.top=cy*unit;camera.bottom=-(vh-cy)*unit;camera.updateProjectionMatrix();
  };
  const resize=()=>{needsFrame=true;layoutViewport();};
  const observer=new ResizeObserver(resize);observer.observe(wrapper);if(hero)observer.observe(hero);resize();
  const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{rootMargin:'80px'});visibility.observe(wrapper);
  active.set(wrapper,{dispose:()=>{listeners.abort();clearTimeout(timer);disposed=true;observer.disconnect();visibility.disconnect();document.removeEventListener('wtn-reset',onReset);glyphMaskTarget?.dispose();renderer.dispose();}});
  load().then(async gltf=>{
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
    }wrapper.dataset.model='actual-lroc-lola-glyphs';wrapper.dataset.transferBytes=String(gltf.userData?.losslessTransferBytes||28696212);resize();
    // Precompile and upload untouched textures while the canvas remains transparent; no first-visible-frame shader penalty.
    const warmStart=performance.now();
    mistGroup.visible=false;revealAlpha.value=0;cometGroup.visible=!reduced;
    try{if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);}catch{}
    if(disposed)return;
    const textures=new Set();scene.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)for(const value of Object.values(m))if(value?.isTexture)textures.add(value)});
    for(const tex of textures)try{renderer.initTexture(tex)}catch{}
    renderer.setScissorTest(false);renderer.render(scene,camera);
    // The warm frame uploads real geometry/textures; wait for GPU completion without blocking the UI.
    try{const gl=renderer.getContext(),sync=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(sync){gl.flush();const waitStart=performance.now();await new Promise(resolve=>{const check=()=>{if(disposed){resolve();return}const state=gl.clientWaitSync(sync,0,0);if(state===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()&&performance.now()-waitStart<4000){requestAnimationFrame(check);return}resolve()};requestAnimationFrame(check)});gl.deleteSync(sync)}}catch{}
    if(disposed)return;
    // A clean browser frame separates the warm-up from the visible entrance clock.
    await new Promise(resolve=>requestAnimationFrame(resolve));if(disposed)return;
    mistGroup.visible=false;revealAlpha.value=0;cometGroup.visible=false;
    wrapper.dataset.prefillMs=String(Math.round(performance.now()-warmStart));
    wrapper.dataset.gpuWarm='complete';
    let hasEntered=false,entranceElapsed=850,entranceDone=true;lastTouch=performance.now();
    let entranceYaw=0,entrancePitch=0,entranceInterrupted=false;
    const projectedCenter=new THREE.Vector3(),worldCenter=new THREE.Vector3(),projectedEdge=new THREE.Vector3(),horizontalAxis=new THREE.Vector3(1,0,0);
    const sphereCenter=new THREE.Vector3();let sphereRadius=3.2;
    if(lunarMesh){lunarMesh.geometry.computeBoundingSphere();sphereCenter.copy(lunarMesh.geometry.boundingSphere.center);sphereRadius=lunarMesh.geometry.boundingSphere.radius;}
    // Conservative full root-space bounds include original lunar relief, both optical shells,
    // all 3D glyph layers (including their depth), and any rotation/settle overshoot.
    root.updateMatrixWorld(true);
    const fullBounds=new THREE.Box3().setFromObject(root),boundCorners=[],cornerTemp=new THREE.Vector3();
    for(const x of [fullBounds.min.x,fullBounds.max.x])for(const y of [fullBounds.min.y,fullBounds.max.y])for(const z of [fullBounds.min.z,fullBounds.max.z])boundCorners.push(new THREE.Vector3(x,y,z));
    function projectedModelBounds(){
      let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
      for(const point of boundCorners){cornerTemp.copy(point).applyMatrix4(root.matrixWorld).project(camera);const x=(cornerTemp.x+1)*view.w*.5,y=(1-cornerTemp.y)*view.h*.5;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
      if(cometGroup.visible)for(const p of cometPoints){cornerTemp.copy(p).project(camera);const x=(cornerTemp.x+1)*view.w*.5,y=(1-cornerTemp.y)*view.h*.5;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
      const pad=cometGroup.visible?24:12;
      wrapper.dataset.modelScreenBounds=JSON.stringify([minX,minY,maxX,maxY].map(x=>Math.round(x*10)/10));
      return {left:Math.max(0,minX-pad),top:Math.max(0,minY-pad),right:Math.min(view.w,maxX+pad),bottom:Math.min(view.h,maxY+pad)};
    }
    let lastFrame=0,frameTimes=[],renderTimes=[],transitionCleared=false,entranceStart=0;
    function frame(now){
      if(disposed)return;
      requestAnimationFrame(frame);if((!visible&&hasEntered)||document.hidden)return;
      if(entranceDone&&!held&&!motion&&!reduced&&now<scrollingUntil){if(!scrollPauseStart)scrollPauseStart=now;return}
      if(scrollPauseStart){lastTouch+=now-scrollPauseStart;scrollPauseStart=0;}
      const moving=!entranceDone||held||!!motion||cometGroup.visible||Math.abs(yaw-targetYaw)>.0005||Math.abs(pitch-targetPitch)>.0005;
      
      if(!moving&&now-lastFrame<32)return;
      if(reduced&&!needsFrame&&!motion&&Math.abs(yaw-targetYaw)<0.0001&&Math.abs(pitch-targetPitch)<0.0001)return;
      const dt=lastFrame?Math.min(100,now-lastFrame):16;lastFrame=now;needsFrame=false;
      if(!entranceDone&&!entranceInterrupted&&(held||interacted)){
        // Hand off the visible angle to the drag/click while the camera finishes its smooth ascent.
        yaw+=entranceYaw;targetYaw+=entranceYaw;pitch+=entrancePitch;targetPitch+=entrancePitch;
        if(motion){motion.fromYaw+=entranceYaw}
        entranceYaw=entrancePitch=0;entranceInterrupted=true;
      }
      if(!entranceDone){
        if(!entranceStart)entranceStart=now;entranceElapsed=Math.min(850,now-entranceStart);
        const t=entranceElapsed/850;
        const u=Math.min(1,t/.76);
        const smooth5=x=>x*x*x*(10+x*(-15+6*x));
        const springY=t<.76?view.startY*(1-smooth5(u)):-.25*Math.pow(Math.sin(Math.PI*(t-.76)/.24),2);
        const anticipatoryOrbit=.11*Math.sin(Math.PI*t);
        if(!entranceInterrupted){
          const r=Math.min(1,t/.86),v=Math.max(0,(t-.86)/.14);
          // The final tangent is the exact initial tangent of the breathing idle below.
          entranceYaw=t<.86?-Math.PI*1.20*(1-smooth5(r)):.036*Math.pow(Math.sin(Math.PI*v),2)+.0052836*v*v*(1-v);
          entrancePitch=t<.86?0:-.00134946*v*v*(1-v);
        }
        camera.position.set(anticipatoryOrbit,springY,14);camera.lookAt(anticipatoryOrbit,springY,.7);camera.updateMatrixWorld(true);
        revealTime.value=t*1.7;
        revealAlpha.value=Math.min(1,t*7)*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.65);
        mistGroup.visible=false;
        if(t>=1){entranceDone=true;entranceYaw=entrancePitch=0;lastTouch=now;wideEntrance=false;camera.position.set(0,0,14);camera.lookAt(0,0,.7);camera.updateMatrixWorld(true);mistGroup.visible=false;revealAlpha.value=0;wrapper.dataset.entrance='complete';}
      }else{wrapper.dataset.entrance='complete';if(fullHeroViewport&&(held||motion))layoutViewport()}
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
        if(t>=1){yaw=targetYaw=0;pitch=targetPitch=0;motion=null;lastTouch=now}
      }else{
        const ease=reduced?1:1-Math.exp(-dt/95);
        yaw+=(targetYaw-yaw)*ease;pitch+=(targetPitch-pitch)*ease;
      }
      const idleActive=entranceDone&&!reduced&&!held&&!motion&&returnAt===Infinity;
      const age=Math.max(0,now-lastTouch);
      // Immediate lively drift; no artificial pause at the front.
      idleYaw=idleActive?-.060*Math.sin(age*.00074):0;
      idlePitch=idleActive?.021*Math.sin(age*.00054):0;
      const idle=idleYaw;
      updateComet(now,entranceDone&&!held&&!motion&&returnAt===Infinity);wrapper.dataset.comet=String(cometGroup.visible);
      wrapper.dataset.motion=motion?.kind|| (held&&dragged?'drag':'rest');
      root.rotation.set(pitch+idlePitch+entrancePitch,yaw+idle+entranceYaw,0);root.updateMatrixWorld(true);inverseLogoRoot.copy(root.matrixWorld).invert();
      // Letter spill follows the visible front-facing lockup and fades naturally on rotation.
      frontSpill.value=Math.max(0,Math.cos(yaw+idle+entranceYaw)*Math.cos(pitch+idlePitch+entrancePitch));
      camera.zoom=1;
      wrapper.dataset.rotationY=String(root.rotation.y);wrapper.dataset.rotationX=String(root.rotation.x);wrapper.dataset.entranceProgress=String(entranceDone?1:entranceElapsed/850);wrapper.dataset.entranceViewport=wideEntrance?'hero':'logo';wrapper.dataset.idleYaw=String(idleYaw);wrapper.dataset.idlePitch=String(idlePitch);
      // Track the real lunar mesh's projected center and radius, independent of the lockup.
      if(lunarMesh){
        worldCenter.copy(sphereCenter).applyMatrix4(lunarMesh.matrixWorld);
        projectedCenter.copy(worldCenter).project(camera);
        const scale=lunarMesh.matrixWorld.getMaxScaleOnAxis();
        projectedEdge.copy(worldCenter).addScaledVector(horizontalAxis,sphereRadius*scale).project(camera);
        const px=view.x+(projectedCenter.x+1)*view.w*.5;
        const py=view.y+(1-projectedCenter.y)*view.h*.5;
        const diameter=Math.abs(projectedEdge.x-projectedCenter.x)*view.w/.85;
        wrapper.style.setProperty('--halo-x',px+'px');wrapper.style.setProperty('--halo-y',py+'px');wrapper.style.setProperty('--halo-size',diameter+'px');
        wrapper.style.setProperty('--halo-breathe',reduced?'1':String((.96+.04*Math.sin(now*.00095))*(entranceDone?1:THREE.MathUtils.smoothstep(entranceElapsed,200,680))));
      }
      // Keep a single full-hero GPU allocation; after reveal, shade only the logo and its prior position.
      if(fullHeroViewport&&entranceDone){
        if(!transitionCleared){renderer.setScissorTest(false);renderer.clear(true,true,true);transitionCleared=true;}
        const cur=projectedModelBounds();
        const old=scissorPrevious||cur;
        const l=Math.min(cur.left,old.left),t=Math.min(cur.top,old.top),r=Math.max(cur.right,old.right),b=Math.max(cur.bottom,old.bottom);
        wrapper.dataset.scissorBounds=JSON.stringify([l,t,r,b].map(x=>Math.round(x*10)/10));
        renderer.setScissor(l,view.h-b,Math.max(1,r-l),Math.max(1,b-t));renderer.setScissorTest(true);scissorPrevious=cur;
      }else renderer.setScissorTest(false);
      const renderStart=performance.now();renderer.render(scene,camera);
      renderTimes.push(performance.now()-renderStart);frameTimes.push(dt);
      if(renderTimes.length>120){renderTimes.shift();frameTimes.shift()}
      wrapper.dataset.frameMs=String(Math.round(frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length*10)/10);
      wrapper.dataset.renderMs=String(Math.round(renderTimes.reduce((a,b)=>a+b,0)/renderTimes.length*10)/10);
      wrapper.dataset.viewportAllocations=String(viewRevision);
      // Start the rise only after the actual GPU frame has painted.
      if(!hasEntered){hasEntered=true;clearTimeout(timer);wrapper.querySelector('.wtn-webgl-error-fallback')?.remove();wrapper.classList.add('wtn-ready','wtn-entered');wrapper.dispatchEvent(new Event('wtn-lunar-ready'));}
    }
    requestAnimationFrame(frame);
  }).catch(()=>{if(!disposed)showUnavailable();renderer.dispose()});
}

export function mount(wrapper){stage(wrapper);return ()=>{const item=active.get(wrapper);if(item){item.dispose();active.delete(wrapper)}wrapper.querySelectorAll('canvas,.wtn-control-hint,.wtn-webgl-error-fallback').forEach(x=>x.remove());wrapper.classList.remove('wtn-3d-wrap','wtn-ready','wtn-entered');};}
