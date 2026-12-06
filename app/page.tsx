import Link from "next/link";
import { Arrow, Label, Lead, Screen, Sea, d, outline, primary, wrap } from "@/components/ui";
import { projectBySlug } from "@/lib/projects";
import { site } from "@/lib/site";

const featured = ["hermit", "pystruct", "l3"].map((s) => projectBySlug(s)!);

// Logos are Simple Icons SVGs saved in public/logos; the black ones are inverted on the dark strip.
const stack = [
  ["typescript", "TypeScript"], ["postgresql", "PostgreSQL"], ["redis", "Redis"], ["modelcontextprotocol", "MCP"],
  ["docker", "Docker"], ["python", "Python"], ["nextdotjs", "Next.js"], ["react", "React"], ["nodedotjs", "Node.js"],
  ["fastapi", "FastAPI"], ["supabase", "Supabase"], ["githubactions", "GitHub Actions"], ["pytorch", "PyTorch"],
  ["flask", "Flask"], ["mysql", "MySQL"], ["vercel", "Vercel"],
];
const black = new Set(["modelcontextprotocol", "nextdotjs", "vercel"]);

const next = [
  { when: "Summer 2027", org: "IBM", role: "AI Software Engineer Intern · IBM Z Atlas, Poughkeepsie" },
  { when: "Incoming", org: "Klaviyo", role: "Software Engineering Co-op" },
  { when: "Now", org: "Dealwire", role: "Software Engineering Intern" },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Mono waves: thin ink swell lines drawn by Effects, rising out of the sea below. */}
        <canvas data-waves="ink" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(to_bottom,transparent_15%,#000_75%)]" />
        <div className={`${wrap} relative grid items-center gap-10 pb-4 pt-10 md:grid-cols-[1fr_1.1fr] md:pt-14`}>
          <div>
            <div data-intro>
              <Label>Software engineer · Boston</Label>
            </div>
            <h1 data-intro style={d(80)} className="mt-6 text-[clamp(3.5rem,8.5vw,7.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]">
              Ahoy, <br />
              <span className="text-accent">mate</span>.
            </h1>
            <p data-intro style={d(160)} className="mt-7 max-w-[30rem] text-lg leading-relaxed text-body md:text-xl">
              <span className="text-ink">I&apos;m Jackson, a software engineer building backends that hold under load.</span> Currently at Dealwire.
            </p>
            <div data-intro style={d(240)} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/projects/" className={primary}>
                See my work
                <Arrow />
              </Link>
              <a href={`mailto:${site.email}`} className={`${outline} ring-ink/20 hover:ring-ink`}>
                Email me
              </a>
            </div>
            <Link href="/projects/hermit/" data-intro style={d(280)} className="group mt-7 inline-flex items-center gap-2 text-sm text-body">
              <span className="font-semibold text-ink">New:</span>
              <span className="transition-colors group-hover:text-ink">
                Hermit, built at HackPrinceton 2026
                <Arrow />
              </span>
            </Link>
          </div>

          {/* Real screenshots, stacked in perspective; the stack tilts with the cursor. */}
          <div data-intro style={d(300)} className="relative h-[300px] [perspective:2200px] sm:h-[420px] md:h-[500px]">
            <div
              data-tilt
              className="absolute left-0 top-0 h-[560px] w-[760px] origin-top-left scale-[0.5] transition-transform duration-[900ms] ease-out-quint [transform-style:preserve-3d] [transform:rotateX(10deg)_rotateY(-18deg)_rotateZ(2deg)] sm:scale-[0.72] md:scale-[0.95]"
            >
              <Screen src="/shots/hermit.webp" alt="Hermit landing page" className="float-a absolute left-[60px] top-0 w-[620px]" style={{ transform: "translateZ(0)" }} />
              <Screen src="/shots/skyprint.webp" alt="SkyPrint landing page" className="float-b absolute left-[300px] top-[250px] w-[440px]" style={{ transform: "translateZ(60px)" }} />
              <Screen src="/shots/pystruct.webp" alt="PyStruct playground running a program" h={1116} className="float-c absolute left-0 top-[280px] w-[340px]" style={{ transform: "translateZ(120px)" }} />
            </div>
          </div>
        </div>
        <Sea />
      </section>

      {/* Tools, on the dark water the waves roll into */}
      <section aria-label="Tools I ship with" className="-mt-px overflow-hidden bg-ink pb-14 pt-8 text-white">
        <div className="flex justify-center">
          <Label light n="01">Tools I ship with</Label>
        </div>
        <div className="mt-8 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <ul className="marquee flex w-max gap-4">
            {[...stack, ...stack].map(([slug, name], i) => (
              <li key={i} aria-hidden={i >= stack.length || undefined} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-5 py-3.5 ring-1 ring-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/logos/${slug}.svg`} alt="" width={28} height={28} className={`size-7 ${black.has(slug) ? "invert" : ""}`} />
                <span className="whitespace-nowrap text-[15px] font-semibold">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured work */}
      <section className={`${wrap} py-20 md:py-28`}>
        <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Label n="02">Selected projects</Label>
            <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
              Shipped and <span className="text-accent">live</span>.
            </h2>
          </div>
          <Link href="/projects/" className="group text-[15px] font-semibold hover:text-accent">
            All projects
            <Arrow />
          </Link>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {featured.map((p, i) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}/`}
              data-reveal
              style={d(i * 100)}
              className={`group relative flex min-h-[420px] flex-col overflow-hidden rounded-3xl p-8 transition-transform duration-500 ease-out-quint hover:-translate-y-1.5 ${i === 1 ? "lamp bg-ink text-white" : "bg-white ring-1 ring-line"}`}
            >
              <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${i === 1 ? "text-white/60" : "text-body"}`}>{p.kind} · {p.year}</p>
              <h3 className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">{p.name}</h3>
              <p className={`mt-3 line-clamp-3 leading-relaxed ${i === 1 ? "text-white/70" : "text-body"}`}><Lead text={p.tagline} className={i === 1 ? "text-white" : "text-ink"} /></p>
              <span className="mt-5 text-[15px] font-semibold text-accent">
                Read the case study
                <Arrow />
              </span>
              {p.shot && <Screen src={p.shot} alt={`${p.name} screenshot`} caption={`Fig 2.${i + 1}`} h={p.slug === "pystruct" ? 1116 : 1000} className="-mb-24 mt-auto translate-y-6 transition-transform duration-700 ease-out-quint group-hover:translate-y-0" />}
            </Link>
          ))}
        </div>
      </section>

      {/* What's next */}
      <section className={`${wrap}`}>
        <div data-reveal className="relative overflow-hidden rounded-3xl bg-accent px-8 py-14 text-white md:px-14 md:py-16">
          <div className="relative grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-center">
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/80"><span className="font-mono tracking-normal text-white">03</span><span className="h-0.5 w-7 bg-white" />Charting the course</p>
              <h2 className="mt-4 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-5xl">Where I&apos;m headed.</h2>
            </div>
            <ul className="grid gap-3">
              {next.map((n) => (
                <li key={n.org} className="flex items-center justify-between gap-4 rounded-2xl bg-white/12 px-6 py-5 ring-1 ring-white/25 backdrop-blur-sm">
                  <div>
                    <p className="text-xl font-extrabold tracking-[-0.02em]">{n.org}</p>
                    <p className="text-[15px] text-white/85">{n.role}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">{n.when}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
