import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Label, Lead, Ship, d, wrap } from "@/components/ui";
import { projects } from "@/lib/projects";

export const metadata: Metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <header className={`${wrap} pb-10 pt-16 md:pb-14 md:pt-24`}>
        <div data-intro>
          <Label>Projects</Label>
        </div>
        <h1
          data-intro
          style={d(80)}
          className="mt-6 text-[clamp(3rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.05em]"
        >
          The <span className="text-accent">logbook</span>.
        </h1>
        <p
          data-intro
          style={d(160)}
          className="mt-6 max-w-xl text-lg leading-relaxed text-body md:text-xl"
        >
          Things I&apos;ve built, each with what I did, how it works, and how it
          came together.
        </p>
      </header>

      {/*
        The wheel: the shot sits in a round porthole that is the hub of a ship's wheel, and the project titles are its
        spokes. Wheel, drag, arrow keys or Tab turn it; the active title fills orange over 6s as a timer and the wheel
        turns on by itself until you take the helm. Effects places the spokes around the hub.
      */}
      <section data-arc aria-label="Projects" className={`${wrap} pb-24 pt-6`}>
        {/* Hub plus spokes is about 900px wide; centre the whole wheel rather than pinning it to the left edge. */}
        <div className="md:mx-auto md:max-w-[700px]">
          <div className="relative md:h-[600px]">
            <div
              data-arc-hub
              className="relative mx-auto aspect-square w-[min(80vw,360px)] md:absolute md:left-0 md:top-1/2 md:mx-0 md:w-[min(420px,36vw)] md:-translate-y-1/2"
            >
              {/* Handles on the rim; they turn with the spokes. */}
              <svg
                data-arc-rim
                aria-hidden="true"
                viewBox="-60 -60 120 120"
                className="absolute -inset-[9%] size-[118%] will-change-transform"
              >
                <defs>
                  <linearGradient
                    id="wood"
                    x1="0"
                    y1="-2.2"
                    x2="0"
                    y2="2.2"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0" stopColor="#4a2a12" />
                    <stop offset="0.35" stopColor="#b5793f" />
                    <stop offset="0.6" stopColor="#8c5629" />
                    <stop offset="1" stopColor="#3b200c" />
                  </linearGradient>
                  <radialGradient
                    id="wood-knob"
                    cx="-0.6"
                    cy="-0.7"
                    r="2.6"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0" stopColor="#c58a4f" />
                    <stop offset="1" stopColor="#4a2a12" />
                  </radialGradient>
                  {/* Grain: noise stretched along the handle, laid over it as dark streaks. */}
                  <filter
                    id="grain"
                    x="-20%"
                    y="-60%"
                    width="140%"
                    height="220%"
                  >
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.18 2.4"
                      numOctaves="2"
                      seed="7"
                    />
                    <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.02  0 0 0 -1.6 1.15" />
                    <feComposite in2="SourceGraphic" operator="in" result="g" />
                    <feMerge>
                      <feMergeNode in="SourceGraphic" />
                      <feMergeNode in="g" />
                    </feMerge>
                  </filter>
                </defs>
                {Array.from({ length: 8 }, (_, k) => (
                  <g
                    key={k}
                    transform={`rotate(${k * 45})`}
                    filter="url(#grain)"
                  >
                    <path
                      d="M49 -1.5 L51 -1.5 Q51.8 -2.1 52.6 -1.5 L53.2 -1.1 Q55.4 -1.9 56.6 -1.2 L56.6 1.2 Q55.4 1.9 53.2 1.1 L52.6 1.5 Q51.8 2.1 51 1.5 L49 1.5 Z"
                      fill="url(#wood)"
                    />
                    <circle cx="58.3" cy="0" r="2.1" fill="url(#wood-knob)" />
                  </g>
                ))}
              </svg>
              <div className="absolute inset-0 overflow-hidden rounded-full bg-ink shadow-[0_30px_80px_-30px_rgb(0_0_0/0.5)]">
                {projects.map((p, i) => (
                  <div
                    key={p.slug}
                    data-arc-pane
                    data-i={i}
                    aria-hidden={i !== 0 || undefined}
                    className={`arc-pane absolute inset-0 ${i === 0 ? "on" : ""}`}
                  >
                    {p.shot ? (
                      <>
                        <Image
                          src={p.shot}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 420px, 80vw"
                          loading={i < 2 ? "eager" : "lazy"}
                          className="scale-110 object-cover opacity-50 blur-2xl"
                        />
                        <div className="absolute inset-[9%]">
                          <Image
                            src={p.shot}
                            alt={`${p.name} screenshot`}
                            fill
                            sizes="(min-width: 768px) 360px, 70vw"
                            loading={i < 2 ? "eager" : "lazy"}
                            className="rounded-md object-contain drop-shadow-[0_12px_24px_rgb(0_0_0/0.5)]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0">
                        {/* lamp sets position: relative, so it lives on an inner layer to keep this one absolute. */}
                        <div className="lamp flex size-full flex-col items-center justify-center text-center text-white">
                          {/* Sea-chart grid */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:36px_36px]"
                          />
                          <p className="relative font-mono text-xs uppercase tracking-wider text-accent">
                            Team project
                          </p>
                          <p className="relative mt-2 text-4xl font-extrabold tracking-[-0.04em] md:text-5xl">
                            {p.name}
                          </p>
                          <p className="relative mt-3 max-w-[70%] text-sm text-white/70">
                            {p.skills.slice(0, 4).join(" · ")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* The porthole rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-[10px] border-ink"
              >
                <span className="absolute inset-1.5 rounded-full border border-dashed border-white/50" />
              </div>
            </div>

            <div
              data-arc-list
              className="relative mt-10 h-[110px] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing md:absolute md:inset-0 md:mt-0 md:h-auto md:pointer-events-none md:touch-none md:overflow-visible"
            >
              {/* The ship marks the helm: the slot at three o'clock the active title turns into. */}
              <span
                data-arc-ship
                aria-hidden="true"
                className="absolute top-1/2 hidden size-8 -translate-y-1/2 md:block"
              >
                <Ship className="size-8" />
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-1 left-1/2 h-3 w-px bg-accent md:hidden"
              />
              <ol>
                {projects.map((p, i) => (
                  <li
                    key={p.slug}
                    data-arc-item
                    className={`absolute left-1/2 top-1/2 whitespace-nowrap md:pointer-events-auto ${i === 0 ? "on" : ""}`}
                    style={{ opacity: i === 0 ? 1 : 0 }}
                  >
                    <Link
                      href={`/projects/${p.slug}/`}
                      data-arc-link
                      aria-current={i === 0 ? "true" : undefined}
                      className="arc-title block text-3xl font-extrabold tracking-[-0.04em] md:text-5xl"
                      draggable={false}
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-6 grid text-center md:mt-0 md:w-[min(420px,36vw)] md:text-left">
            {projects.map((p, i) => (
              <div
                key={p.slug}
                data-arc-pane
                data-i={i}
                aria-hidden={i !== 0 || undefined}
                className={`arc-pane [grid-area:1/1] ${i === 0 ? "on" : ""}`}
              >
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  No. {String(i + 1).padStart(2, "0")} · {p.kind} · {p.year}
                </p>
                <p className="mt-2 leading-relaxed text-body md:text-lg">
                  <Lead text={p.tagline} className="text-ink" />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
