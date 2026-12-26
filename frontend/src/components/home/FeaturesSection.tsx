import {
  Activity,
  BarChart3,
  Check,
  Copy,
  LayoutDashboard,
  Lock,
  Monitor,
  QrCode,
  Radio,
  Share2,
  ShieldCheck,
  Smartphone,
  Tablet,
  UserCheck,
  Users,
  Vote,
} from 'lucide-react'

const LIVE_RESULTS_PREVIEW = [
  { label: 'Option A', pct: 62, barClass: 'bg-emerald-500', widthClass: 'w-[62%]' },
  { label: 'Option B', pct: 24, barClass: 'bg-blue-500', widthClass: 'w-[24%]' },
  { label: 'Option C', pct: 14, barClass: 'bg-amber-500', widthClass: 'w-[14%]' },
]

const MINI_CHART_BARS = [
  { label: 'P1', voters: 45, heightClass: 'h-[45%]' },
  { label: 'P2', voters: 72, heightClass: 'h-[72%]' },
  { label: 'P3', voters: 58, heightClass: 'h-[58%]' },
  { label: 'P4', voters: 92, heightClass: 'h-[92%]' },
  { label: 'P5', voters: 80, heightClass: 'h-[80%]' },
]

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative w-full py-12 sm:py-16"
      aria-labelledby="features-heading"
    >
      {/* Section Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 bg-[#F4F7FB] px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <Activity size={13} className="text-blue-600 dark:text-blue-400" />
          <span>Powerful Features</span>
        </div>

        <h2
          id="features-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Everything you need to run{' '}
          <span className="text-blue-600 dark:text-blue-400">trusted polls</span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          Built for speed, privacy, and transparency — from instant sharing to real-time live results on every screen.
        </p>
      </div>

      {/* Balanced Bento Grid (zero orphan cards on mobile, tablet, or desktop) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {/* 1. Live Dashboard (Wide Feature Card) */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/60 hover:shadow-xl sm:p-7 md:col-span-2 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-500/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
          />

          <div className="relative flex h-full flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 transition-transform duration-300 group-hover:scale-105 dark:text-blue-400">
                  <LayoutDashboard size={24} />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  LIVE
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Live Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                Monitor all your polls, active sessions, total voters, and top performers from one unified dashboard that updates automatically in real time.
              </p>
            </div>

            {/* Mini dashboard visual preview */}
            <div
              aria-hidden="true"
              className="w-full shrink-0 rounded-2xl border border-slate-200/90 bg-white/80 p-4 shadow-sm sm:w-64 dark:border-zinc-800 dark:bg-zinc-950/70"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                  <Users size={13} className="text-blue-500" />
                  <span>Voter Activity</span>
                </div>
                <span className="rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400">
                  +24%
                </span>
              </div>

              <div className="flex h-20 items-end gap-2">
                {MINI_CHART_BARS.map((bar) => (
                  <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div
                      className={`w-full rounded-t-md bg-gradient-to-t from-blue-600 to-sky-400 transition-all duration-500 group-hover:brightness-110 ${bar.heightClass}`}
                    />
                    <span className="text-[9px] font-medium text-slate-400 dark:text-zinc-500">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-zinc-800">
                <span className="text-slate-500 dark:text-zinc-400">Active polls</span>
                <span className="font-bold text-slate-900 dark:text-white">3 Live</span>
              </div>
            </div>
          </div>
        </article>

        {/* 2. Secure Voting */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/60 hover:shadow-xl sm:p-7 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 transition-transform duration-300 group-hover:scale-105 dark:text-indigo-400">
            <Vote size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Secure Voting
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Every vote is recorded with tamper-proof integrity, preventing duplicate or fraudulent submissions.
          </p>
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
            <Lock size={12} />
            <span>Duplicate-Vote Protection</span>
          </div>
        </article>

        {/* 3. Verified & Anonymous Polls (replaces Verified Pollsters) */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-xl sm:p-7 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-purple-500/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-600 transition-transform duration-300 group-hover:scale-105 dark:text-purple-400">
            <ShieldCheck size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Verified &amp; Anonymous Polls
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Choose login-verified voting for trusted decisions or privacy-first anonymous links for candid feedback.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              <UserCheck size={12} />
              Verified
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400">
              <Lock size={12} />
              Anonymous
            </span>
          </div>
        </article>

        {/* 4. Real-Time Results */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-xl sm:p-7 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500/40">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 transition-transform duration-300 group-hover:scale-105 dark:text-emerald-400">
              <Radio size={24} />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Instant
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Real-Time Results
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Publish results with a toggle and let voters watch counts and percentages shift live the moment each ballot lands.
          </p>

          {/* Mini live bars */}
          <div aria-hidden="true" className="mt-4 space-y-2">
            {LIVE_RESULTS_PREVIEW.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-zinc-400">
                  <span>{item.label}</span>
                  <span className="tabular-nums text-slate-700 dark:text-zinc-200">{item.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
                  <div className={`h-full rounded-full ${item.barClass} ${item.widthClass}`} />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* 5. Real-Time Analytics */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-400/60 hover:shadow-xl sm:p-7 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-green-500/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/15 text-green-600 transition-transform duration-300 group-hover:scale-105 dark:text-green-400">
            <BarChart3 size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Real-Time Analytics
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Track live polling trends, visitor-to-voter conversion rates, and question-level breakdowns at a glance.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-white/75 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                Submit Rate
              </p>
              <p className="mt-0.5 text-base font-bold text-slate-900 tabular-nums dark:text-white">
                87%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/75 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">
                Latency
              </p>
              <p className="mt-0.5 text-base font-bold text-green-600 tabular-nums dark:text-green-400">
                Live
              </p>
            </div>
          </div>
        </article>

        {/* 6. Share With One Click */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/70 hover:shadow-xl sm:p-7 md:col-span-2 lg:col-span-1 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-amber-500/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 transition-transform duration-300 group-hover:scale-105 dark:text-amber-400">
            <Share2 size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Share With One Click
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            Copy a direct link, generate a scannable QR code, or launch your device&apos;s native share sheet in a single tap.
          </p>
          <div
            aria-hidden="true"
            className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/80 p-2 dark:border-zinc-800 dark:bg-zinc-950/70"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <QrCode size={14} />
            </div>
            <span className="flex-1 truncate font-mono text-[10px] text-slate-500 dark:text-zinc-400">
              trustpoll.app/answerPoll?id=...
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white">
              <Copy size={10} />
              Copy
            </span>
          </div>
        </article>

        {/* 7. Cross-Device Friendly (Wide Feature Card) */}
        <article className="group relative overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/60 hover:shadow-xl sm:p-7 md:col-span-2 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-sky-500/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-sky-500/10 blur-2xl"
          />

          <div className="relative flex h-full flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 transition-transform duration-300 group-hover:scale-105 dark:text-sky-400">
                <Smartphone size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Cross-Device Friendly
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                Designed to feel effortless on phones, tablets, and desktops — with crisp light and dark modes so anyone can vote comfortably anywhere.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Check size={13} className="text-sky-500" /> Mobile-first
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check size={13} className="text-sky-500" /> Light &amp; Dark theme
                </span>
              </div>
            </div>

            {/* Device icon showcase */}
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center justify-center gap-3 sm:gap-4"
            >
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-4 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 dark:border-zinc-800 dark:bg-zinc-950/70">
                <Monitor size={28} className="text-sky-600 dark:text-sky-400" />
                <span className="text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                  Desktop
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-4 shadow-sm transition-transform duration-300 delay-75 group-hover:-translate-y-1.5 dark:border-zinc-800 dark:bg-zinc-950/70">
                <Tablet size={24} className="text-blue-600 dark:text-blue-400" />
                <span className="text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                  Tablet
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-4 shadow-sm transition-transform duration-300 delay-150 group-hover:-translate-y-1 dark:border-zinc-800 dark:bg-zinc-950/70">
                <Smartphone size={22} className="text-amber-500 dark:text-amber-400" />
                <span className="text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                  Mobile
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
