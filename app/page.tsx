import Link from "next/link";
import {
  Spade,
  GitBranch,
  MapPin,
  Check,
  TrendingUp,
} from "lucide-react";
import HeroParticles from "@/components/landing/HeroParticles";
import HeroCards from "@/components/landing/HeroCards";
import Reveal from "@/components/ui/Reveal";

const FEATURES = [
  {
    icon: Spade,
    title: "Practice",
    body: "Drill perfect basic strategy against a live dealer engine, then keep the count through full-speed shoes. Instant feedback on every decision.",
  },
  {
    icon: GitBranch,
    title: "Deviations",
    body: "The Illustrious 18 and Fab 4, as flashcards and quizzes. Learn exactly when the count overrides the chart — and why.",
  },
  {
    icon: MapPin,
    title: "Casino Map",
    body: "30+ US casinos mapped with rules, penetration and minimums — plus community reviews from players who've actually sat down.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The counting drills at 0.25s per card got me from fumbling at home to keeping a clean count through a full six-deck shoe on a Friday night.",
    name: "Marcus T.",
    role: "Red-chip counter, 2 years in",
  },
  {
    quote:
      "I knew basic strategy. I didn't know I was botching 12 vs 3 half the time until the trainer showed me my most-missed hands.",
    name: "Dana K.",
    role: "Weekend player, Atlantic City",
  },
  {
    quote:
      "The casino map reviews saved me a trip — two heat warnings on the pit I was planning to hit. That alone paid for the year.",
    name: "J. Alvarez",
    role: "Team player, Southwest routes",
  },
];

const PRICING_FEATURES = [
  "Unlimited basic strategy drills with full rule variations",
  "Hi-Lo counting trainer with speed modes down to 0.25s",
  "True count conversion practice",
  "Illustrious 18 + Fab 4 reference and quiz mode",
  "Interactive strategy charts with study mode",
  "Full casino map with community reviews",
  "Session stats, accuracy tracking and streaks",
];

export default function LandingPage() {
  return (
    <div>
      {/* ——— Hero ——— */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <HeroParticles />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
          <nav className="absolute top-6 inset-x-6 flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <span className="grid place-items-center w-9 h-9 rounded-lg border border-mint/60 font-mono font-bold text-mint text-sm">
                21
              </span>
              <span className="font-display font-semibold">Edge</span>
            </span>
            <span className="flex items-center gap-3">
              <Link href="/login" className="btn-ghost !py-2">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary !py-2">
                Start free
              </Link>
            </span>
          </nav>

          <div className="pt-20">
            <HeroCards />
          </div>

          <h1 className="mt-16 font-display text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            Count cards. Play sharp.
            <br />
            <span className="text-mint">Own the edge.</span>
          </h1>
          <p className="mt-6 text-lg text-ink-muted max-w-2xl mx-auto">
            The training platform for advantage players — perfect basic
            strategy, Hi-Lo counting at casino speed, count-based deviations,
            and a community-driven map of the best games in the country.
          </p>
          <div className="mt-9 flex items-center justify-center gap-4">
            <Link href="/signup" className="btn-primary !px-8 !py-3.5 !text-base shadow-glow">
              Start 7-day free trial
            </Link>
            <Link href="/practice" className="btn-ghost !px-8 !py-3.5 !text-base">
              Try the trainer
            </Link>
          </div>
          <p className="mt-4 text-xs text-ink-muted font-mono">
            $15/month after trial · cancel anytime
          </p>
        </div>
      </section>

      {/* ——— Features ——— */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <Reveal>
          <h2 className="font-display text-3xl font-bold text-center">
            Everything between you and a perfect game
          </h2>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.12}>
              <div className="panel p-6 h-full hover:border-mint/30 transition-colors group">
                <f.icon
                  size={26}
                  className="text-indigo group-hover:text-mint transition-colors"
                />
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {f.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ——— Social proof ——— */}
      <section className="border-y border-white/[0.06] bg-surface/40">
        <div className="max-w-5xl mx-auto px-6 py-24">
          <Reveal>
            <div className="flex items-center justify-center gap-2 text-mint">
              <TrendingUp size={18} />
              <span className="text-xs font-mono uppercase tracking-[0.2em]">
                Players are getting sharper
              </span>
            </div>
          </Reveal>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.12}>
                <figure className="panel p-6 h-full flex flex-col">
                  <blockquote className="text-sm leading-relaxed text-ink/90 flex-1">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 text-xs">
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-ink-muted mt-0.5">{t.role}</div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ——— Pricing ——— */}
      <section className="max-w-3xl mx-auto px-6 py-24 text-center">
        <Reveal>
          <h2 className="font-display text-3xl font-bold">One plan. Full access.</h2>
          <p className="mt-3 text-ink-muted">
            Less than one minimum bet a month.
          </p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mt-10 panel p-8 md:p-10 text-left relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-mint to-transparent" />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-bold">$15</span>
              <span className="text-ink-muted">/month</span>
              <span className="ml-auto rounded-full border border-gold/40 text-gold text-xs font-mono px-3 py-1">
                7-day free trial
              </span>
            </div>
            <ul className="mt-8 space-y-3">
              {PRICING_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <Check size={16} className="text-mint mt-0.5 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="btn-primary w-full mt-9 !py-3.5 !text-base shadow-glow"
            >
              Start 7-day free trial
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/[0.06] py-10 text-center text-xs text-ink-muted">
        <p>
          21 Edge is a training tool. Card counting is legal; getting backed
          off is not fun. Play smart, know your local laws, never bet what you
          can&apos;t lose.
        </p>
        <p className="mt-2 font-mono">© {new Date().getFullYear()} 21 Edge</p>
      </footer>
    </div>
  );
}
