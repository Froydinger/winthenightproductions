import { ArrowUpRight, Award } from "lucide-react";

const award = {
  label: "Winner · Media Innovator Awards 2026",
  title: "Creative Media Innovator of the Year 2026 - Illinois",
  description: "Corporate Vision named Win The Night Foundation a winner.",
  href: "https://www.corporatevision-news.com/winners/win-the-night-foundation/",
};

const AwardCallout = () => {
  return (
    <aside aria-label="Award recognition" className="wtn-award-strip mx-auto max-w-5xl rounded-lg border border-amber-300/20 bg-amber-300/[0.035] px-4 py-3 text-left sm:px-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/10">
          <Award aria-hidden="true" className="h-5 w-5 text-amber-300" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-amber-200">{award.label}</p>
          <h2 className="mt-0.5 text-xs font-semibold leading-snug text-white sm:text-sm">{award.title}</h2>
          <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground sm:text-xs">{award.description}</p>
        </div>
        <a href={award.href} target="_blank" rel="noopener noreferrer" className="hidden shrink-0 items-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold text-amber-200 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 sm:inline-flex">
          See the official winner listing <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      </div>
      <a href={award.href} target="_blank" rel="noopener noreferrer" className="ml-[52px] mt-1 inline-flex items-center gap-1.5 py-1 text-[10px] font-semibold text-amber-200 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 sm:hidden">
        See the official winner listing <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
      </a>
    </aside>
  );
};

export default AwardCallout;
