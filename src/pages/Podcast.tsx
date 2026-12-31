import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowUpRight, Play, Pause, Rss } from "lucide-react";
import Header from "@/components/Header";
import LunarLogo from "@/components/LunarLogo";
import Footer from "@/components/Footer";
import logo from "@/assets/win-the-night-logo.png";
import { useSubstackPodcast, type SubstackPodcastEpisode } from "@/hooks/use-substack-podcast";
import "./podcast.css";
import "@/components/signal-pages.css";

const RSS = "https://www.spreaker.com/show/7775527/episodes/feed";
const platforms = [
  { name: "Spotify", short: "Spotify", href: "https://open.spotify.com/show/7rmmcxyrxvn6NNScTm8z0w", css: "spotify" },
  { name: "Apple Podcasts", short: "Apple", href: "https://podcasts.apple.com/us/podcast/win-the-night-podcast/id6854483293", css: "apple" },
  { name: "YouTube Music", short: "YouTube", href: "https://music.youtube.com/playlist?list=PL4DJfmhGyz_7MiglVq4jbJYhftobxRuFf", css: "youtube" },
];

function PlatformIcon({ name }: {name:string}) {
  if(name === "spotify") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1ed760"/><g fill="none" stroke="#071219" strokeLinecap="round"><path d="M5.1 9.1c4.7-1.2 9.8-.7 13.7 1.6" strokeWidth="1.8"/><path d="M6 12.3c4-.9 8.3-.5 11.8 1.4" strokeWidth="1.6"/><path d="M7 15.2c3.2-.7 6.4-.3 9.3 1.2" strokeWidth="1.4"/></g></svg>;
  if(name === "apple") return <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#a454e8"/><g stroke="white" fill="none" strokeWidth="1.5"><path d="M9.8 23.6a10.5 10.5 0 1 1 12.4 0"/><path d="M12.4 19.7a6.5 6.5 0 1 1 7.2 0"/></g><circle cx="16" cy="13.5" r="2.4" fill="#fff"/><path d="M12.8 20c0-3.1 6.4-3.1 6.4 0l-.9 6.9c-.24 1.7-4.36 1.7-4.6 0Z" fill="white"/></svg>;
  return <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#ff0033"/><circle cx="16" cy="16" r="10" fill="none" stroke="white"/><path d="m13 10 9 6-9 6Z" fill="white"/></svg>;
}
const timeLabel = (seconds:number) => !Number.isFinite(seconds) || seconds<0 ? "0:00" : `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;
function durationSeconds(value?:string) {
  if(!value) return 0;
  return value.split(":").map(Number).reduce((total,n)=>total*60+n,0);
}
function durationLabel(value?:string) {
  if(!value) return "";
  const seconds=durationSeconds(value);
  if(!Number.isFinite(seconds)) return "";
  return seconds>=3600 ? `${Math.floor(seconds/3600)}h ${String(Math.floor(seconds%3600/60)).padStart(2,"0")}m` : `${Math.floor(seconds/60)}m`;
}
function artwork(episode:SubstackPodcastEpisode) {
  try {
    const url = new URL(episode.episodeLink || "");
    const id = url.hostname === "www.youtube.com" ? url.searchParams.get("v") : url.hostname === "youtu.be" ? url.pathname.slice(1) : null;
    if(id && /^[\w-]{11}$/.test(id)) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  } catch { /* Use RSS artwork below. */ }
  return episode.imageUrl || logo;
}
const Podcast = () => {
  const {data: episodes=[],isLoading,isError,refetch} = useSubstackPodcast(10000);
  const [selected,setSelected] = useState<SubstackPodcastEpisode|null>(null);
  const current=selected || episodes[0] || null;
  const player=useRef<HTMLAudioElement>(null);
  const [playing,setPlaying]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const [duration,setDuration]=useState(0);
  const [error,setError]=useState(false);
  const [visibleCount,setVisibleCount]=useState(15);
  const [search,setSearch]=useState("");
  useEffect(()=>{window.scrollTo(0,0)},[]);
  function playPause() {
    if(!player.current)return;
    if(player.current.paused){setError(false);void player.current.play().catch(()=>setError(true))}
    else player.current.pause();
  }
  function select(episode:SubstackPodcastEpisode){
    if(current?.id===episode.id){playPause();return}
    setSelected(episode);setElapsed(0);setDuration(0);setError(false);setPlaying(false);
    const audio=player.current;
    if(audio){audio.src=episode.audioUrl;void audio.play().catch(()=>setError(true))}
  }
  const filtered=episodes.filter(e=>!search.trim()||e.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  return <>
    <Helmet><title>Listen to Win The Night™ Podcast | Spotify, Apple Podcasts & YouTube Music</title><meta name="description" content="Listen to Win The Night™ Podcast on Spotify, Apple Podcasts, YouTube Music or directly from the public audio feed. Real conversations about mental health, recovery and human connection."/><link rel="canonical" href="https://winthenight.org/podcast"/></Helmet>
    <Header/>
    <main className="wtn-podcast wtn-podcast-A wtn-signal-page wtn-signal-podcast">
      <section className="pod-hero" aria-labelledby="pod-title" style={{backgroundImage:`linear-gradient(90deg,#03121cdc,transparent 80%),linear-gradient(0deg,#0d0d0d,transparent 32%),url(/lunar/relight-starfield-4k.webp)`}}>
        <div className="pod-stage"><div className="pod-moon"><LunarLogo /></div>
          <div className="pod-copy"><span className="pod-eyebrow">One Connection. One Story.</span><h1 id="pod-title" className="font-bebas">WIN THE NIGHT <span>PODCAST</span></h1><p>Real conversations about mental health, connection, and honest human experience.</p>
            <div className="pod-platforms">{platforms.map(platform=><a href={platform.href} key={platform.name} target="_blank" rel="noopener noreferrer" aria-label={`Listen on ${platform.name}`} title={platform.name} className="pod-platform"><PlatformIcon name={platform.css}/><span><small>Listen on</small><b className="pod-platform-full">{platform.name}</b><b className="pod-platform-short" aria-hidden="true">{platform.short}</b></span><ArrowUpRight size={15}/></a>)}</div>
            <a className="pod-rss" href={RSS}><Rss size={14}/> RSS feed · Follow in any podcast app <ArrowUpRight size={12}/></a>
            <a className="pod-substack" href="https://winthenight.blog" target="_blank" rel="noopener noreferrer">Support &amp; Watch Ad-free on Substack <ArrowUpRight size={12}/></a>
          </div>
        </div>
      </section>
      <section className="pod-list" aria-labelledby="pod-episodes">
        <div className="pod-sectiontop"><div><span className="pod-eyebrow">The Audio Feed</span><h2 className="font-bebas" id="pod-episodes">Latest Conversations</h2></div><span>{episodes.length || ""}{episodes.length>0?" episodes · ":""}Free to listen</span></div>
        {isLoading && <p role="status">Loading the latest conversations…</p>}
        {isError && <p role="alert">The podcast feed is temporarily unavailable. <button type="button" onClick={()=>void refetch()}>Try again</button> or listen on your preferred platform above.</p>}
        {current && <article className="pod-feature"><img src={artwork(current)} alt="" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=logo}}/>
          <div className="pod-feature-content"><span className="pod-eyebrow">{playing?"Now Playing":"Ready to Listen"}</span><h3>{current.title}</h3>
            <div className="pod-controls"><button type="button" className="pod-bigplay" aria-label={playing?"Pause episode":"Play episode"} onClick={playPause}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button>
              <input type="range" aria-label="Episode playback position" min={0} max={duration||1} step={1} value={Math.min(elapsed,duration||1)} disabled={!duration} onChange={e=>{if(player.current)player.current.currentTime=Number(e.target.value);setElapsed(Number(e.target.value))}}/>
              <span>{timeLabel(elapsed)} / {timeLabel(duration || durationSeconds(current.duration))}</span>
            </div>
            <audio ref={player} preload="none" src={current.audioUrl} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>{setPlaying(false);setError(true)}} onTimeUpdate={e=>setElapsed(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration)}/>
            {error && <p role="alert">Audio couldn’t start. Try again or use the podcast platforms above.</p>}
            {current.episodeLink && <a className="pod-rss" href={current.episodeLink} target="_blank" rel="noopener noreferrer">Watch the conversation <ArrowUpRight size={13}/></a>}
          </div>
        </article>}
        {episodes.length>0 && <label className="pod-search">Find an episode <input type="search" value={search} placeholder="Search by title..." onChange={e=>{setSearch(e.target.value);setVisibleCount(15)}}/></label>}
        {filtered.slice(0,visibleCount).filter(e=>e.id!==current?.id).map(episode=><button className="pod-episode" type="button" key={episode.id} onClick={()=>select(episode)}><span className="pod-play"><Play size={14} fill="currentColor"/></span><span><strong>{episode.title}</strong><small>{new Date(episode.pubDate).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"})}</small></span><span className="pod-duration">{durationLabel(episode.duration)}</span></button>)}
        {filtered.length===0&&episodes.length>0&&<p>No episodes match that search.</p>}
        {filtered.length>visibleCount && <button type="button" className="pod-more" onClick={()=>setVisibleCount(n=>n+15)}>Load more episodes</button>}
      </section>
    </main><Footer/>
  </>;
};
export default Podcast;
