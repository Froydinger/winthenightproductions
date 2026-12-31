// Sparse cyan star scintillation over the actual rendered Blender starfield.
(() => {
  const mounted = new WeakMap();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  function start(sky) {
    if(mounted.has(sky))return;
    const c=document.createElement('canvas');c.className='wtn-star-twinkle';c.setAttribute('aria-hidden','true');sky.after(c);
    const ctx=c.getContext('2d',{alpha:true});if(!ctx)return;
    const hero=sky.closest('.wtn-editorial-hero'),layer=sky.parentElement;
    const nativeDepth=!!(window.CSS?.supports('animation-timeline: scroll()')&&CSS.supports('animation-range: 0px 900px'));
    if(nativeDepth&&layer)layer.dataset.nativeDepth='true';
    let scrollProgress=0,scrollDirty=true,scrollUntil=0;
    let w=1,h=1,pixels=1,stars=[],visible=true,last=0;
    const random=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    function size() {
      w=c.clientWidth;h=c.clientHeight;if(!w||!h)return;
      pixels=devicePixelRatio||1;c.width=Math.round(w*pixels);c.height=Math.round(h*pixels);
      ctx.setTransform(pixels,0,0,pixels,0,0);
      const rnd=random(739248);const count=Math.max(24,Math.min(128,Math.round(w*h/13500)));
      stars=Array.from({length:count},()=>({
        x:rnd()*w,y:rnd()*h,r:.25+rnd()*.55,base:.12+rnd()*.13,amplitude:.10+rnd()*.31,
        phase:rnd()*Math.PI*2,period:4+rnd()*8,cyan:rnd()>.25
      }));
      draw(0,true);scrollDirty=true;
    }
    let drawCount=0;
    function draw(t,staticOnly=false) {
      c.dataset.drawCount=String(++drawCount);
      ctx.clearRect(0,0,w,h);
      for (const s of stars) {
        const pulse=staticOnly ? .45 : Math.pow(.5+.5*Math.sin(t/1000/s.period*Math.PI*2+s.phase),2);
        const alpha=s.base+s.amplitude*pulse;
        const x=s.x,y=s.y;
        const rgb=s.cyan?'94,209,255':'201,230,255';
        ctx.fillStyle=`rgba(${rgb},${alpha*.13})`;
        ctx.beginPath();ctx.arc(x,y,s.r*2.1,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=`rgba(${rgb},${alpha})`;
        ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
      }
    }
    const resize=new ResizeObserver(size);resize.observe(c);
    const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting});observer.observe(sky);
    const onScroll=()=>{scrollDirty=true;scrollUntil=performance.now()+180};
    window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});
    window.visualViewport?.addEventListener('resize',onScroll,{passive:true});
    window.addEventListener('orientationchange',onScroll,{passive:true});
    function updateDepth(){
      if(!hero)return false;const box=hero.getBoundingClientRect();
      const target=media.matches?0:Math.max(0,Math.min(1,-box.top/Math.max(1,box.height)));
      // High-travel far field and faster nearby points. No fixed backgrounds; compositor transforms work on iOS.
      scrollProgress=target;const farY=scrollProgress*box.height*.50,farX=scrollProgress*box.width*.026;
      sky.style.setProperty('--wtn-space-y',farY+'px');sky.style.setProperty('--wtn-space-x',farX+'px');
      const nearY=scrollProgress*box.height*.85,nearX=-scrollProgress*box.width*.019;
      layer?.style.setProperty('--wtn-hero-travel',box.height+'px');
      layer?.style.setProperty('--wtn-hero-width',box.width+'px');
      c.style.setProperty('--wtn-near-y',nearY+'px');c.style.setProperty('--wtn-near-x',nearX+'px');
      sky.dataset.starFarY=String(farY);sky.dataset.starNearY=String(nearY);sky.dataset.nativeDepth=String(nativeDepth);
      return true;
    }
    const cleanup=()=>{resize.disconnect();observer.disconnect();window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);window.visualViewport?.removeEventListener('resize',onScroll);window.removeEventListener('orientationchange',onScroll);media.removeEventListener('change',motionChanged)};
    function frame(t){if(!sky.isConnected){cleanup();return}requestAnimationFrame(frame);if(document.hidden||!visible)return;if(scrollDirty){updateDepth();scrollDirty=false}if(media.matches||t<scrollUntil||t-last<83)return;last=t;draw(t)}
    const motionChanged=()=>{scrollDirty=true;if(media.matches){updateDepth();draw(0,true)}};media.addEventListener('change',motionChanged);
    size();updateDepth();requestAnimationFrame(frame);
    mounted.set(sky,true);
  }
  function scan(){document.querySelectorAll('.wtn-hero-sky').forEach(start)}
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
