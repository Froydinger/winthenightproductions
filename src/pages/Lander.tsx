import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import logoImage from "@/assets/win-the-night-logo.png";
import skyBackground from "@/assets/lander/skybackground.png";
import mountainsBack from "@/assets/lander/mountains-back.png";
import mountainsFront from "@/assets/lander/mountains-front.png";
import AwardCallout from "@/components/AwardCallout";
import InviteCTA from "@/components/InviteCTA";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useIsMobile } from "@/hooks/use-mobile";
import { Instagram, Youtube, Play, ArrowRight, ChevronDown } from "lucide-react";
import { useYouTubeVideos } from "@/hooks/use-youtube-feed";
import { defaultSiteSettings, fetchSiteSettings } from "@/lib/site-settings";
import { CyanRule, Rule } from "@/components/magazine/SectionDivider";
import ScrollReveal from "@/components/ScrollReveal";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { NewsletterDialog } from "@/components/NewsletterSubscribe";
import "./editorial-hero.css";

const Lander = () => {
  const containerRef = useRef<HTMLElement>(null);
  const isMobile = useIsMobile();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [activePlayId, setActivePlayId] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteSettings().then(setSettings);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  const { videos: latestVideos, isLoading: isPlaylistLoading, isError: isPlaylistError, isFetching: isPlaylistFetching, refetch: retryPlaylist } = useYouTubeVideos(3);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: prefersReducedMotion ? 1000 : (isMobile ? 50 : 100),
    damping: prefersReducedMotion ? 1000 : (isMobile ? 40 : 30),
    restDelta: 0.001,
  });

  // Independent layer drift, kept subtle on narrow screens; oversized assets prevent blank bands.
  const logoY = useTransform(smoothProgress, [0, 1], [0, isMobile ? -18 : -100]);
  const skyY = useTransform(smoothProgress, [0, 1], [0, isMobile ? 30 : 105]);
  const mountainBackY = useTransform(smoothProgress, [0, 1], [0, isMobile ? 20 : 75]);
  const mountainFrontY = useTransform(smoothProgress, [0, 1], [0, isMobile ? 10 : 35]);
  const exploreSkyY = useTransform(smoothProgress, [0.35, 1], ["-8%", "8%"]);
  const textY = useTransform(smoothProgress, [0, 1], [0, isMobile ? -8 : -30]);
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.20], [1, 0]);

  const episodesToShow = latestVideos;

  const handleEpisodePlay = (videoId: string) => {
    setSelectedVideo(videoId);
    setActivePlayId(videoId);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-black text-white overflow-x-hidden font-sans">
        
        {/* ===== SECTION 1: SCROLL-DRIVEN EDITORIAL HERO ===== */}
        <section ref={containerRef} className="wtn-editorial-hero" aria-labelledby="wtn-hero-title">
          <div className="wtn-hero-scene" aria-hidden="true">
            <motion.div className="wtn-hero-sky" style={{ y: prefersReducedMotion ? 0 : skyY, backgroundImage: `url(${skyBackground})` }} />
            <div className="wtn-hero-tone" />
            <motion.img className="wtn-hero-back" style={{ y: prefersReducedMotion ? 0 : mountainBackY }} src={mountainsBack} alt="" />
            <motion.img className="wtn-hero-front" style={{ y: prefersReducedMotion ? 0 : mountainFrontY }} src={mountainsFront} alt="" />
            <div className="wtn-hero-shade" />
          </div>
          <div className="wtn-hero-stage">
            <motion.div className="wtn-hero-moon" style={{ y: prefersReducedMotion ? 0 : logoY }}>
              <img src={logoImage} alt="Win The Night Moon Logo" loading="eager" width="1024" height="1024" />
            </motion.div>
            <div className="wtn-hero-guest">
              <a href="/guest" className="wtn-hero-button wtn-hero-ghost">Be Our Guest</a>
              <InviteCTA />
            </div>
            <motion.div className="wtn-hero-copy" style={{ y: prefersReducedMotion ? 0 : textY }}>
              <h1 id="wtn-hero-title" className="font-bebas"><span>ONE</span>CONVERSATION</h1>
              <p className="wtn-hero-slogan">One Connection. One Story.<br /><span>One Conversation at a Time.</span></p>
              <div className="wtn-hero-actions">
                <a className="wtn-hero-button wtn-hero-primary" href="https://youtube.com/@winthenight?sub_confirmation=1" target="_blank" rel="noopener noreferrer"><Youtube className="w-5 h-5" /> Subscribe Now</a>
                <a className="wtn-hero-button wtn-hero-ghost" href="#episodes">Watch Episodes</a>
              </div>
              <div className="wtn-hero-platforms">
                <span>Listen on</span>
                <a href="/spotify" className="wtn-hero-platform"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1ed760"/><g fill="none" stroke="#071219" strokeLinecap="round"><path d="M5.1 9.1c4.7-1.2 9.8-.7 13.7 1.6" strokeWidth="1.8"/><path d="M6 12.3c4-.9 8.3-.5 11.8 1.4" strokeWidth="1.6"/><path d="M7 15.2c3.2-.7 6.4-.3 9.3 1.2" strokeWidth="1.4"/></g></svg>Spotify</a>
                <a href="/apple" className="wtn-hero-platform"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#a454e8"/><g stroke="white" fill="none" strokeWidth="1.5"><path d="M9.8 23.6a10.5 10.5 0 1 1 12.4 0"/><path d="M12.4 19.7a6.5 6.5 0 1 1 7.2 0"/></g><circle cx="16" cy="13.5" r="2.4" fill="#fff"/><path d="M12.8 20c0-3.1 6.4-3.1 6.4 0l-.9 6.9c-.24 1.7-4.36 1.7-4.6 0Z" fill="white"/></svg>Apple Podcasts</a>
              </div>
            </motion.div>
            <div className="wtn-hero-social">
              <p>A mental health community built on real conversations, not highlight reels.</p>
              <div>
                <a href="https://youtube.com/@winthenight" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube className="w-4 h-4" /></a>
                <a href="https://instagram.com/win_the_night" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram className="w-4 h-4" /></a>
                <a href="https://tiktok.com/@winthenightpod" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .6.04.88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4c-.35 0-.7-.03-1.04-.1Z"/></svg></a>
              </div>
            </div>
            <motion.a href="#episodes" className="wtn-hero-scroll" style={{ opacity: prefersReducedMotion ? 1 : scrollHintOpacity }}><span>Scroll down to explore</span><ChevronDown className="w-4 h-4" /></motion.a>
          </div>
        </section>

        <CyanRule />
        <div className="relative z-10 bg-[#0d0d0d] px-6 py-8 sm:px-10">
          <AwardCallout />
        </div>

        {/* ===== SECTION 2: LATEST EPISODES ===== */}
        <section id="episodes" className="scroll-mt-20 bg-[#0d0d0d] py-0 relative z-40">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-[280px_1fr] border-b border-[#1a1a1a]">
            
            {/* Left Sidebar column */}
            <div className="px-6 py-6 sm:px-10 lg:p-10 border-b lg:border-b-0 lg:border-r border-[#1a1a1a] flex flex-row justify-between gap-4 items-center lg:flex-col lg:items-start lg:min-h-[500px]">
              <div className="font-bebas text-4xl sm:text-6xl lg:text-8xl tracking-wider text-[#00d9ff] select-none lg:[writing-mode:vertical-rl] lg:transform lg:rotate-180" style={{ WebkitTextStroke: "1.5px rgba(0,217,255,0.35)", textShadow: "0 0 12px rgba(0,217,255,0.1)" }}>
                LATEST
              </div>
              <a href="/watch" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00d9ff] hover:gap-3 transition-all">
                All episodes
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Right Episodes column */}
            <div className="px-6 py-6 sm:p-10 flex flex-col justify-center">
              {isPlaylistLoading ? (
                <div className="space-y-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse flex flex-row gap-4 py-4 border-b border-[#1a1a1a]">
                      <div className="w-28 shrink-0 md:w-40 aspect-video bg-white/5 rounded" />
                      <div className="flex-1 space-y-3 py-1">
                        <div className="h-4 bg-white/10 rounded w-1/4" />
                        <div className="h-6 bg-white/10 rounded w-3/4" />
                        <div className="h-4 bg-white/5 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : episodesToShow.length > 0 ? (
                episodesToShow.map((item, idx) => (
                  <ScrollReveal key={item.videoId} animation="fade-up" delay={idx * 150} className="w-full">
                    <div
                      onClick={() => handleEpisodePlay(item.videoId)}
                      className="ep-row-custom w-full text-left overflow-hidden"
                    >
                      {/* Thumbnail wrapper */}
                      <div className="relative w-full aspect-video bg-[#141414] sm:rounded overflow-hidden group/thumb">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`;
                          }}
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity duration-300">
                          <div className="w-10 h-10 rounded-full bg-[#00d9ff] flex items-center justify-center text-black shadow-lg">
                            <Play className="w-4 h-4 fill-black ml-0.5" />
                          </div>
                        </div>
                      </div>

                      {/* Content info */}
                      <div className="w-full min-w-0 flex-1">
                        <div className="font-bebas text-xs tracking-wider text-[#00d9ff] mb-1">
                          LATEST CONVERSATION
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-white hover:text-[#00d9ff] transition-colors leading-snug line-clamp-2 break-words">
                          {item.title}
                        </h3>
                        <p className="text-xs text-white/65 font-sans mt-1 leading-relaxed line-clamp-2">
                          Start with our latest conversations on mental health, connection, and real life storytelling.
                        </p>
                      </div>

                      {/* Meta arrows */}
                      <div className="hidden sm:flex flex-col items-end gap-2 text-right">
                        <span className="text-[10px] text-white/60 tracking-wider uppercase font-sans">
                          {new Date(item.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        <div className="text-lg text-white/60 group-hover:text-[#00d9ff] transition-colors">
                          →
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              ) : (
                <div role="status" className="space-y-4 py-2 text-sm text-white/75">
                  <p>{isPlaylistError ? "We couldn’t load the latest episodes right now." : "No episodes are available here yet."}</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <button type="button" onClick={() => retryPlaylist()} disabled={isPlaylistFetching} className="rounded border border-[#00d9ff]/50 px-4 py-2 font-semibold text-[#00d9ff] hover:bg-[#00d9ff]/10 disabled:opacity-60">
                      {isPlaylistFetching ? "Trying again…" : "Try again"}
                    </button>
                    <a href="https://youtube.com/@winthenight/videos" target="_blank" rel="noopener noreferrer" className="py-2 text-white underline underline-offset-4">Watch on YouTube</a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== SECTION 3: CONNECT / STATS ===== */}
        <section className="py-20 px-6 sm:px-10 bg-black">
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left text column */}
            <div className="space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00d9ff]">About Win The Night</p>
              <h2 className="font-bebas text-5xl sm:text-7xl leading-[0.95] tracking-wide text-white">
                One <span className="font-playfair italic text-[#00d9ff]">connection</span><br />
                changes everything.
              </h2>
              <p className="text-sm text-[#a6adb7] font-sans leading-relaxed max-w-lg">
                Win The Night is an independent mental health podcast hosted by Josh Lopez and produced by Jake Freudinger. We talk about anxiety, grief, addiction recovery, inner child work, and generational trauma through long-form, honest conversations. Watch a full episode, take the audio with you, or share your own story.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href="/about"
                  className="bg-[#00d9ff] hover:opacity-90 text-black font-bold uppercase tracking-wider text-xs px-6 py-3.5 rounded transition-all"
                >
                  Learn About Us
                </a>
                <a
                  href="/guest"
                  className="border border-[#2a2a2a] hover:border-white text-white font-semibold uppercase tracking-wider text-xs px-6 py-3.5 rounded transition-colors"
                >
                  Be Our Guest
                </a>
              </div>
            </div>

            {/* Right counters column */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { title: "Watch", desc: "Full conversations on YouTube", href: "/watch" },
                { title: "Podcast", desc: "Podcast audio wherever you listen", href: "/podcast" },
                { title: "Read", desc: "Essays and reflections on the blog", href: "/blog" },
                { title: "Share", desc: "Apply to tell your story as a guest", href: "/guest" },
              ].map(item => (
                <a key={item.title} href={item.href} className="block bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg p-6 hover:border-[#00d9ff]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00d9ff] transition-colors">
                  <h3 className="font-bebas text-4xl sm:text-5xl text-[#00d9ff] font-bold tracking-wider">{item.title}</h3>
                  <p className="text-xs text-[#a6adb7] font-sans leading-relaxed mt-2">{item.desc}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        <Rule />

        {/* ===== SECTION 5: EXPLORE GRID ===== */}
        <section id="explore" className="relative overflow-hidden py-20 px-6 sm:px-10 bg-[#0d0d0d]">
          <motion.div
            className="absolute inset-x-0 -inset-y-12 pointer-events-none bg-cover bg-top brightness-[0.35] contrast-125 saturate-125 opacity-80"
            style={{
              y: prefersReducedMotion ? 0 : exploreSkyY,
              backgroundImage: `url(${skyBackground})`,
            }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-[#041a2f]/40 pointer-events-none" aria-hidden="true" />
          <div className="absolute inset-0 bg-black/45 pointer-events-none" aria-hidden="true" />
          <div className="relative z-10 max-w-[1400px] mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h2 className="font-bebas text-4xl sm:text-5xl tracking-wider text-white">EXPLORE EVERYTHING</h2>
              <p className="text-xs text-[#555] uppercase tracking-[0.25em] font-sans max-w-md mx-auto">
                Watch, listen, read, or take part
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { label: "Full Episodes", desc: "Long-form video chapters.", href: "/watch" },
                { label: "Podcast", desc: "Weekly podcast audio.", href: "/podcast" },
                { label: "Shorts", desc: "Quick key highlights.", href: "/watch" },
                { label: "Blog & Essays", desc: "Reflections from the team.", href: "/blog" },
                { label: "Be Our Guest", desc: "Share your own story.", href: "/guest" },
                { label: "Updates", desc: "Stay tuned for releases.", href: "/updates" },
                { label: "Our Mission", desc: "Why we make this.", href: "/about" },
                { label: "Crisis Info", desc: "Direct hotlines & support.", href: "/crisis-resources" },
              ].map((tile, idx) => (
                <ScrollReveal key={tile.label} animation="scale-in" delay={idx * 80}>
                  <a
                    href={tile.href}
                    className="group block rounded-lg border border-[#1a1a1a] bg-[#050505] p-6 sm:p-7 hover:border-[#00d9ff]/50 hover:shadow-[0_0_24px_rgba(0,217,255,0.15)] transition-all h-full"
                  >
                    <div className="text-base sm:text-lg font-bold text-[#00d9ff] uppercase tracking-wider mb-3 font-bebas">
                      {tile.label}
                    </div>
                    <p className="text-sm sm:text-base text-[#666] font-sans leading-relaxed">
                      {tile.desc}
                    </p>
                  </a>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ===== SECTION 6: NEWSLETTER BAR ===== */}
        <section id="updates" className="bg-black py-16 px-6 sm:px-10 border-t border-[#1a1a1a]">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#00d9ff] mb-1">Stay Connected</div>
              <h2 className="font-bebas text-3xl sm:text-4xl tracking-wider text-white">Get Updates Straight to Your Inbox</h2>
            </div>
            
            {/* Inline Substack Subscribe Dialog Trigger */}
            <NewsletterDialog>
              <button className="bg-[#00d9ff] hover:opacity-90 text-black font-bold uppercase tracking-wider text-xs px-8 py-4 rounded shadow-[0_0_16px_rgba(0,217,255,0.4)] transition-all">
                Subscribe to updates
              </button>
            </NewsletterDialog>
          </div>
        </section>

      </main>

      {/* Video Modal Player */}
      <Dialog open={!!selectedVideo} onOpenChange={(open) => {
        if (!open) {
          setSelectedVideo(null);
          setActivePlayId(null);
        }
      }}>
        <DialogContent className="max-w-4xl p-0 bg-transparent border-0 shadow-2xl">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[#2a2a2a]">
            {selectedVideo && (
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </>
  );
};

export default Lander;
