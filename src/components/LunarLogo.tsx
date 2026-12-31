import { useEffect,useRef,useState } from "react";
import "./lunar.css";

export default function LunarLogo(){
  const ref=useRef<HTMLDivElement>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    let disposed=false,cleanup:undefined|(()=>void);
    const onReady=()=>{clearTimeout(failsafe);if(!disposed)setStatus("ready")};
    const onError=()=>{clearTimeout(failsafe);if(!disposed)setStatus("error")};
    const failsafe=window.setTimeout(()=>{if(disposed)return;if(!el.querySelector(".wtn-webgl-error-fallback")){const image=document.createElement("img");image.src="/lunar/relight-brand.png";image.alt="Win The Night lunar logo";image.className="wtn-webgl-error-fallback";el.append(image)}onError()},20000);
    el.addEventListener("wtn-lunar-ready",onReady);el.addEventListener("wtn-lunar-error",onError);
    import(/* @vite-ignore */ String("/lunar/moon.js?v=hero-selection1")).then(({mount})=>{
      if(!disposed)cleanup=mount(el);
    }).catch(()=>{
      if(disposed)return;
      onError();
      const image=document.createElement("img");image.src="/lunar/relight-brand.png";image.alt="Win The Night lunar logo";image.className="wtn-webgl-error-fallback";el.append(image);
    });
    return()=>{disposed=true;clearTimeout(failsafe);el.removeEventListener("wtn-lunar-ready",onReady);el.removeEventListener("wtn-lunar-error",onError);cleanup?.();};
  },[]);
  return <div ref={ref} className="wtn-lunar-canvas" aria-label="Win The Night lunar logo" aria-busy={status==="loading"}>
    <div className={`wtn-lunar-loader ${status==="loading"?"":"is-complete"}`} role="status" aria-hidden={status!=="loading"}>
      <img src="/lunar/loading-brand.webp" width="106" height="106" alt="" fetchPriority="high" />
      <span>LOADING THE NIGHT</span>
      <i aria-hidden="true" />
    </div>
  </div>;
}
