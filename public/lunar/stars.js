// Sparse cyan star scintillation over the actual rendered Blender starfield.
(() => {
  const mounted = new WeakMap();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  function start(sky) {
    if(mounted.has(sky))return;
    const c=document.createElement('canvas');c.className='wtn-star-twinkle';c.setAttribute('aria-hidden','true');sky.append(c);
    const ctx=c.getContext('2d',{alpha:true});if(!ctx)return;
    let w=1,h=1,pixels=1,stars=[],visible=true,last=0;
    const random=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    function size() {
      w=sky.clientWidth;h=sky.clientHeight;if(!w||!h)return;
      pixels=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*pixels);c.height=Math.round(h*pixels);
      ctx.setTransform(pixels,0,0,pixels,0,0);
      const rnd=random(739248);const count=Math.max(24,Math.min(128,Math.round(w*h/13500)));
      stars=Array.from({length:count},()=>({
        x:rnd()*w,y:rnd()*h,r:.25+rnd()*.55,base:.12+rnd()*.13,amplitude:.10+rnd()*.31,
        phase:rnd()*Math.PI*2,period:4+rnd()*8,cyan:rnd()>.25
      }));
      draw(0,true);
    }
    function draw(t,staticOnly=false) {
      ctx.clearRect(0,0,w,h);
      for (const s of stars) {
        const pulse=staticOnly ? .45 : Math.pow(.5+.5*Math.sin(t/1000/s.period*Math.PI*2+s.phase),2);
        const alpha=s.base+s.amplitude*pulse;
        const rgb=s.cyan?'94,209,255':'201,230,255';
        ctx.fillStyle=`rgba(${rgb},${alpha*.13})`;
        ctx.beginPath();ctx.arc(s.x,s.y,s.r*2.1,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=`rgba(${rgb},${alpha})`;
        ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
      }
    }
    const resize=new ResizeObserver(size);resize.observe(sky);
    const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting});observer.observe(sky);
    function frame(t){if(!sky.isConnected){resize.disconnect();observer.disconnect();return}requestAnimationFrame(frame);if(media.matches||document.hidden||!visible||t-last<83)return;last=t;draw(t)}
    const motionChanged=()=>{if(media.matches)draw(0,true)};media.addEventListener('change',motionChanged);
    size();requestAnimationFrame(frame);
    mounted.set(sky,true);
  }
  function scan(){document.querySelectorAll('.wtn-hero-sky').forEach(start)}
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
