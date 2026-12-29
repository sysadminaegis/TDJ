import { ArrowDownRight, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { games, heroImage, navLinks, pillars, STUDIO_FULL_NAME } from "./content";
import { FullLogo, HeroLogo } from "./JesterMark";

export function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden">
      <img
        src={heroImage}
        alt="A masked jester in crimson and gold looks out over a gothic city at night"
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 -z-20 size-full object-cover object-[78%_center]"
      />
      <div className="bg-hero-veil absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-14 pt-24 sm:px-8 sm:pb-16">
        <HeroLogo className="mb-9 w-[min(85vw,65svh,48rem)] h-auto -ml-[min(5.5vw,4.2svh,3.1rem)]" />
        <p className="eyebrow">Independent game studio</p>
        <h1 className="font-display mt-5 max-w-4xl text-[clamp(3.6rem,11vw,9.5rem)] text-foreground">
          Serious games.
          <span className="block">
            Made by{" "}
            <span className="font-serif font-normal normal-case italic tracking-normal text-primary">
              fools.
            </span>
          </span>
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-foreground/80">
          We are a new studio building original worlds with big-studio craft and none of the
          committee. Come play with us, or come build with us.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="gold" size="xl">
            <a href="#careers">
              See open roles <ArrowRight />
            </a>
          </Button>
          <Button asChild variant="ivory" size="xl">
            <a href="#newsletter">Join the mailing list</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function GenreStrip() {
  const words = ["Original worlds", "Action", "Adventure", "Multiplayer", "Art"];
  return (
    <div className="border-y border-border bg-accent">
      <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-5 py-4 sm:justify-between sm:px-8">
        {words.map((word) => (
          <li
            key={word}
            className="font-display flex items-center gap-8 text-lg tracking-[0.12em] text-accent-foreground"
          >
            <span aria-hidden="true" className="size-2 rotate-45 bg-primary" />
            {word}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  accent,
  breakBeforeAccent = false,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  breakBeforeAccent?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="font-display mt-4 text-[clamp(2.8rem,7vw,5.5rem)] text-foreground">
          {title}{breakBeforeAccent ? <br /> : " "}
          <span className="font-serif font-normal normal-case italic tracking-normal text-primary">
            {accent}
          </span>
        </h2>
      </div>
      {children ? (
        <p className="max-w-md text-base leading-relaxed text-muted-foreground lg:pb-3">{children}</p>
      ) : null}
    </div>
  );
}

export { SectionHeading };

export function Games() {
  return (
    <section id="games" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Our games" title="Three worlds," accent="one bad influence.">
          Everything here is in development and will change. That is the fun part. Join the mailing
          list to see each one the moment we are ready to show it.
        </SectionHeading>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {games.map((game, index) => (
            <li key={game.title}>
              <article className="group shadow-deep relative isolate flex aspect-4/5 flex-col justify-end overflow-hidden border border-border bg-card">
                <img
                  src={game.image}
                  alt={game.alt}
                  loading="lazy"
                  width={1152}
                  height={1440}
                  className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="bg-card-veil absolute inset-0 -z-10" />
                <div className="absolute left-0 top-0 flex w-full items-start justify-between p-5">
                  <span className="font-display text-5xl text-ivory/90">0{index + 1}</span>
                  <span className="bg-navy-deep/85 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-primary backdrop-blur-sm">
                    {game.status}
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-primary">
                    {game.genre}
                  </p>
                  <h3 className="font-display mt-2 text-5xl text-foreground">{game.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/80">{game.blurb}</p>
                  <p className="mt-5 border-t border-ivory/20 pt-4 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-foreground/60">
                    {game.platforms}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Studio() {
  return (
    <section id="studio" className="bg-harlequin scroll-mt-20 border-y border-border bg-navy-deep py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="The studio" title="Be a fool," accent="tell the truth." breakBeforeAccent>
          In every court, the jester was the only one allowed to say what everyone else was
          thinking. That is the job we want in games: honest, sharp, and a little dangerous.
        </SectionHeading>

        <ol className="mt-16 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <li
              key={pillar.title}
              className="group flex flex-col bg-background p-7 transition-colors hover:bg-card"
            >
              <span className="font-serif text-4xl italic text-primary">{pillar.number}</span>
              <h3 className="font-display mt-10 text-3xl text-foreground">{pillar.title}</h3>
              <p className="mb-8 mt-4 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
              <ArrowDownRight
                aria-hidden="true"
                className="mt-auto size-5 shrink-0 translate-y-0 text-secondary transition-colors group-hover:text-primary"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-navy-deep">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <FullLogo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} {STUDIO_FULL_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
