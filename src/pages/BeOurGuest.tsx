import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SignalBackdrop from "@/components/SignalBackdrop";
import { Rule, CyanRule } from "@/components/magazine/SectionDivider";
import ScrollReveal from "@/components/ScrollReveal";
import { useEffect } from "react";
import { Mic, Heart, Video, Shield, CheckCircle2, Sparkles, Calendar } from "lucide-react";

const appointmentUrl = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2Z-ou-TJr-Kny8cwag3GTnqSZhS_3QyTR-sa59Sq7lCWBG40sbOS345Mw7gHqOZNWm7XJ6nA_O";

const BeOurGuest = () => {
  useEffect(() => {
    if (window.location.hash === "#discovery-call") document.getElementById("discovery-call")?.scrollIntoView({ block: "start" });
  }, []);
  const lookingFor = [
    "Mental health professionals and advocates",
    "People sharing lived experience with mental health, recovery, grief, or healing",
    "Authors, artists, and creators whose work connects to that conversation",
    "You don’t need professional credentials, a platform, or a project",
  ];
  const toExpect = [
    "Authentic, unscripted conversations",
    "A safe space to share your truth",
    "Flexible recording options (in-person in Chicagoland or virtual over Google Meet)",
    "Supportive, judgment-free environment",
  ];
  const reasons = [
    { icon: Mic, title: "Share Your Voice", desc: "Your story can help others feel less alone" },
    { icon: Heart, title: "Make an Impact", desc: "Inspire our community with your journey" },
    { icon: Video, title: "Easy Process", desc: "Simple setup with flexible recording options" },
    { icon: Shield, title: "Safe Space", desc: "Respectful and supportive environment" },
  ];

  return (
    <>
      <Header />
      <main className="wtn-signal-page wtn-signal-guest min-h-screen bg-black text-white overflow-x-hidden font-sans relative pt-20">
        <div className="fixed inset-0 z-0">
          <SignalBackdrop />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 space-y-12 sm:px-6 sm:space-y-16">
          {/* Header */}
          <div className="wtn-signal-heading text-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00d9ff]">Join the Show</p>
            <h1 className="font-bebas text-5xl md:text-7xl tracking-wide text-white leading-none">
              BE OUR <span className="text-[#00d9ff]">GUEST</span>
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-neutral-200 text-pretty">
              Come tell your story on Win The Night. We have open, unscripted conversations about mental health, what people have lived through, and what they’re learning along the way. Creative work can be part of the conversation when it connects to your story. The show isn’t a place to pitch a release, product, or service.
            </p>
            <a href="#discovery-call" onClick={() => requestAnimationFrame(() => document.getElementById("discovery-call")?.focus({ preventScroll: true }))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded bg-[#00d9ff] px-5 text-sm font-bold text-black hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00d9ff]">
              <Calendar aria-hidden="true" className="h-4 w-4" /> Book a free discovery call with Josh
            </a>
            <p className="text-sm text-white/75">A discovery call is a chance to see if there’s a fit, not a confirmed episode.</p>
            <noscript><a href={appointmentUrl}>Open Josh’s booking calendar</a></noscript>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            <ScrollReveal animation="slide-left" className="h-full">
              <div className="bg-[#0d0d0d] border border-[#1a1a1a] p-5 sm:p-8 rounded h-full space-y-5">
                <h2 className="font-bebas text-2xl tracking-wider text-white">What We're Looking For</h2>
                <ul className="space-y-4">
                  {lookingFor.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#00d9ff] mt-0.5 flex-shrink-0" />
                      <span className="min-w-0 text-sm leading-relaxed text-neutral-200 text-pretty sm:text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="slide-right" className="h-full">
              <div className="bg-[#0d0d0d] border border-[#1a1a1a] p-5 sm:p-8 rounded h-full space-y-5">
                <h2 className="font-bebas text-2xl tracking-wider text-white">What to Expect</h2>
                <ul className="space-y-4">
                  {toExpect.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#00d9ff] mt-0.5 flex-shrink-0" />
                      <span className="min-w-0 text-sm leading-relaxed text-neutral-200 text-pretty sm:text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>

          <CyanRule />

          {/* Reasons */}
          <section className="space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex w-10 h-10 rounded border border-[#1a1a1a] items-center justify-center text-[#00d9ff] mb-2 mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="font-bebas text-3xl sm:text-4xl tracking-wider text-white text-balance">Four reasons to share your story</h2>
            </div>
            
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4">
              {reasons.map((r, idx) => (
                <ScrollReveal key={r.title} animation="fade-up" delay={idx * 100}>
                  <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded p-5 sm:p-6 hover:border-[#00d9ff]/30 transition-all h-full">
                    <div className="w-10 h-10 rounded border border-[#1a1a1a] flex items-center justify-center mb-4 text-[#00d9ff]">
                      <r.icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-2 text-balance">{r.title}</h3>
                    <p className="text-sm leading-relaxed text-neutral-200 text-pretty">{r.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          <Rule />

          {/* Booking Embed */}
          <section id="discovery-call" tabIndex={-1} aria-labelledby="discovery-heading" className="scroll-mt-28 space-y-6 max-w-2xl mx-auto text-center">
            <div className="space-y-2">
              <div className="inline-flex w-10 h-10 rounded border border-[#1a1a1a] items-center justify-center text-[#00d9ff] mb-2 mx-auto">
                <Calendar className="w-5 h-5" />
              </div>
              <h2 id="discovery-heading" className="font-bebas text-3xl sm:text-4xl tracking-wider text-white text-balance">Schedule your discovery call</h2>
              <p className="mx-auto max-w-xl text-sm leading-relaxed text-neutral-200 text-pretty sm:text-base">
                Book a time to meet Josh, talk about your story, and ask any questions about the show.
              </p>
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-neutral-200 text-pretty sm:text-base">
                <strong className="text-white">There’s no fee to be a guest.</strong>{' '}
                Tell Josh what you’ve lived through or learned in mental health work, and what you hope listeners can take away.
              </p>
            </div>

            <div className="rounded-[1.25rem] border border-[#00d9ff]/25 bg-[#071014]/85 p-2 shadow-[0_0_45px_rgba(0,217,255,0.12)] backdrop-blur-sm">
              <iframe
                src={appointmentUrl + "?gv=true"}
                width="100%"
                height="700"
                frameBorder="0"
                className="block w-full rounded-2xl bg-white"
                title="Schedule a Discovery Call"
              />
            </div>
            
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-neutral-200 text-balance">
              Calendar not loading? <a href={appointmentUrl} className="text-[#00d9ff] underline underline-offset-4">Open Josh’s booking calendar directly</a>. If you’re still having trouble, <a href="/contact" className="text-[#00d9ff] underline underline-offset-4">contact the team for booking help</a>.
            </p>
          </section>

        </div>

        <Footer />
      </main>
    </>
  );
};

export default BeOurGuest;
