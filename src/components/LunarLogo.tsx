import { useEffect,useRef } from "react";
import "./lunar.css";

export default function LunarLogo(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    let disposed=false,cleanup:undefined|(()=>void);
    import(/* @vite-ignore */ String("/lunar/stars.js?v=depth3")).catch(()=>{});
    import(/* @vite-ignore */ String("/lunar/moon.js?v=signalall")).then(({mount})=>{
      if(!disposed)cleanup=mount(el);
    }).catch(()=>{
      if(disposed)return;
      const image=document.createElement("img");image.src="/lunar/relight-brand.png";image.alt="Win The Night lunar logo";image.className="wtn-webgl-error-fallback";el.append(image);
    });
    return()=>{disposed=true;cleanup?.();};
  },[]);
  return <div ref={ref} className="wtn-lunar-canvas" aria-label="Win The Night lunar logo" />;
}
