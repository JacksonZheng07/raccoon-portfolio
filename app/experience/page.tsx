import type { Metadata } from "next";
import Link from "next/link";
import PipelineDiagram from "@/components/PipelineDiagram";
import { Arrow, Label, Ship, d, shadow, wrap } from "@/components/ui";
import timeline from "@/content/timeline.json";
import { projectBySlug } from "@/lib/projects";

export const metadata: Metadata = { title: "Experience" };

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (s: string) => (s === "incoming" ? "Incoming" : `${months[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`);
const range = (start: string, end?: string) =>
  start === "incoming" ? "Incoming" : `${when(start)}${end ? ` – ${end === "present" ? "Present" : when(end)}` : ""}`;
const kindLabel = { work: "Work", project: "Built", award: "Award" } as Record<string, string>;

type SvgProps = React.SVGProps<SVGSVGElement>;

function Anchor(props: SvgProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="16" cy="6.5" r="3" />
      <path d="M16 9.5V28M10 14h12M5 19c0 5 5 9 11 9s11-4 11-9M5 19l3 2M27 19l-3 2" />
    </svg>
  );
}

/** Each stop on the route is an island; its flag says what kind: orange for work, ink for things built, a star for awards. */
function Island({ kind }: { kind: string }) {
  const flag = kind === "project" ? "var(--color-ink)" : "var(--color-accent)";
  return (
    <svg viewBox="0 0 96 72" aria-hidden="true" className="w-full">
      <ellipse cx="48" cy="40" rx="40" ry="32" fill="var(--color-paper)" />
      <ellipse cx="48" cy="60" rx="44" ry="9" fill="var(--color-ink)" fillOpacity=".07" />
      <ellipse cx="48" cy="60" rx="30" ry="5" fill="none" stroke="var(--color-ink)" strokeOpacity=".18" strokeWidth="1.5" />
      <path d="M16 60 Q48 30 80 60Z" fill="#e6e2d8" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 54 Q37 38 44 22" fill="none" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M44 22c-6-6-15-6-20-2 7-1 13 1 20 2zM44 22c5-7 14-9 20-6-7 0-13 3-20 6zM44 22c-2-7-8-12-14-12 5 3 10 7 14 12zM44 22c6-3 13-2 17 3-6-2-11-2-17-3z" fill="var(--color-ink)" />
      <path d="M62 52V26" stroke="var(--color-ink)" strokeWidth="2" />
      <path d="M62 26h14l-4 5 4 5H62z" fill={flag} />
      {kind === "award" && <circle cx="68.5" cy="31" r="2.2" fill="white" />}
    </svg>
  );
}

/** A compass rose that turns slowly. */
function Compass({ className = "", ...rest }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-hidden="true" className={className} {...rest}>
      <svg viewBox="0 0 200 200" className="spin-slow size-full">
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="2" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeOpacity=".15" strokeDasharray="2 6" strokeWidth="2" />
        {Array.from({ length: 36 }, (_, k) => (
          <line key={k} x1="100" y1="6" x2="100" y2={k % 9 === 0 ? 20 : 12} stroke="currentColor" strokeOpacity=".35" strokeWidth="2" transform={`rotate(${k * 10} 100 100)`} />
        ))}
        <path d="M100 26 112 100 100 174 88 100z" fill="currentColor" />
        <path d="M100 26 112 100H88z" fill="var(--color-accent)" />
        <path d="M26 100 100 90 174 100 100 110z" fill="currentColor" fillOpacity=".25" />
        <circle cx="100" cy="100" r="6" fill="var(--color-paper)" stroke="currentColor" strokeWidth="3" />
        <text x="100" y="46" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--color-paper)">N</text>
      </svg>
    </div>
  );
}

const wins = [
  "Cleared 16,500+ Gmail sync failures and a 176-day backlog",
  "One data model for 200K+ property records, 40× faster lookups",
  "MCP server at 200+ tools and 100K+ requests a day",
  "CI cut from 10 minutes to 40 seconds",
];

export default function Experience() {
  return (
    <>
      <header className={`${wrap} grid items-center gap-10 pb-6 pt-14 md:grid-cols-[1fr_auto] md:pt-20`}>
        <div>
          <div data-intro>
            <Label>Experience</Label>
          </div>
          <h1 data-intro style={d(80)} className="mt-6 text-[clamp(3rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]">
            Ports of <span className="text-accent">call</span>.
          </h1>
          <p data-intro style={d(160)} className="mt-5 max-w-xl text-lg leading-relaxed text-body">
            The voyage so far: where I&apos;ve worked, what I&apos;ve built, and where I&apos;m sailing next.
          </p>
          {/* Education, as the home port the route starts from */}
          <div data-intro style={d(240)} className="mt-8 inline-flex items-center gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-line">
            <Anchor className="size-9 shrink-0 text-accent" />
            <div className="text-[15px]">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-body">Home port</p>
              <p className="font-bold">{timeline.education.school}</p>
              <p className="text-body">{timeline.education.degree} · {timeline.education.honors.join(" · ")}</p>
            </div>
          </div>
        </div>
        <Compass data-intro style={d(300)} className="hidden size-56 text-ink md:block lg:size-64" />
      </header>

      {/* The voyage: a sea lane with an island per stop. The ship sails down it as you scroll; each island rises and its card
          slides in when the ship arrives. Desktop alternates cards either side of a centred lane; phones keep the lane on the left. */}
      <section className={`${wrap} overflow-x-clip pb-28 pt-12`}>
        <ol data-timeline className="relative">
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <path data-route fill="none" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="8 8" />
            <path data-fill fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span data-ship aria-hidden="true" className="absolute left-0 top-0 z-10 size-8">
            <Ship className="size-8" />
          </span>
          {timeline.career.map((e, k) => {
            const project = "slug" in e && e.slug ? projectBySlug(e.slug) : undefined;
            const work = e.kind === "work";
            const incoming = e.start === "incoming";
            const left = k % 2 === 0;
            return (
              <li key={e.title + e.org} data-port data-side={left ? "left" : "right"} className="relative grid grid-cols-[56px_1fr] items-start gap-x-4 pb-10 last:pb-0 md:-mt-8 md:first-of-type:mt-0 md:grid-cols-[1fr_300px_1fr] md:gap-x-6">
                <span className={`port-marker relative z-[5] col-start-1 row-start-1 mt-2 block md:col-start-2 md:w-[120px] ${left ? "md:justify-self-start" : "md:justify-self-end"}`}>
                  <Island kind={e.kind} />
                </span>
                <div className={`port-card col-start-2 row-start-1 min-w-0 rounded-2xl p-6 md:p-7 ${left ? "md:col-start-1 md:text-right" : "md:col-start-3"} ${incoming ? "lamp bg-ink text-white" : "bg-white ring-1 ring-line"}`}>
                  <div className={`flex flex-wrap items-center gap-3 text-xs ${left ? "md:justify-end" : ""}`}>
                    <span className={`font-mono ${incoming ? "text-accent" : "text-body"}`}>{range(e.start, e.kind === "award" ? undefined : "end" in e ? e.end : undefined)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider ${incoming ? "bg-white/10 text-white" : work ? "bg-ink text-white" : "bg-paper text-ink"}`}>{kindLabel[e.kind]}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">{work ? e.org : e.title}</h3>
                  <p className={`font-medium ${incoming ? "text-white/70" : "text-body"}`}>{work ? e.title : e.org}</p>
                  {e.points.length > 0 && (
                    <ul className="mt-4 flex flex-col gap-2 text-left text-[15px] leading-relaxed text-body">
                      {e.points.map((pt) => (
                        <li key={pt} className="flex gap-2.5">
                          <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  )}
                  {project && (
                    <Link href={`/projects/${project.slug}/`} className="group mt-4 inline-block text-[15px] font-semibold text-accent">
                      Case study
                      <Arrow />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Closing look at the current role's system. */}
      <section className="scallop-top bg-ink text-white">
        <div className={`${wrap} grid items-center gap-14 py-20 md:grid-cols-12 md:py-24`}>
          <div data-reveal className="md:col-span-5">
            <Label light>Now · Dealwire</Label>
            <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-5xl">
              Backend for a <span className="text-accent">real-estate</span> platform.
            </h2>
            <ul className="mt-8 flex flex-col gap-3">
              {wins.map((w) => (
                <li key={w} className="flex gap-3 text-[15px] leading-relaxed text-white/80">
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={d(120)} className="min-w-0 md:col-span-7">
            <div className={`overflow-hidden rounded-xl bg-white ${shadow}`}>
              <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#f1f1ef] px-4 py-2.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-2.5 rounded-full bg-black/15" />
                ))}
                <span className="ml-3 font-mono text-[11px] text-body">sync pipeline · live data flow</span>
              </div>
              <div className="overflow-x-auto">
                <PipelineDiagram />
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
