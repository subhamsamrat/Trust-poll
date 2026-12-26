import {
  Check,
  Minus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Zap,
  Lock,
} from 'lucide-react'

const REASONS = [
  {
    icon: Zap,
    title: 'Zero friction to vote',
    description:
      'Participants open a link or scan a QR code and cast their vote in seconds — no app installs or bloated surveys.',
    iconBg: 'bg-amber-500/15',
    iconText: 'text-amber-600 dark:text-amber-400',
  },
  {
    icon: ShieldCheck,
    title: 'Integrity built in',
    description:
      'Every poll blocks duplicate submissions automatically for both authenticated accounts and anonymous visitor sessions.',
    iconBg: 'bg-blue-500/15',
    iconText: 'text-blue-600 dark:text-blue-400',
  },
  {
    icon: Lock,
    title: 'Privacy or identity — your call',
    description:
      'Switch between verified login-only voting for accountable decisions and anonymous links for honest feedback.',
    iconBg: 'bg-purple-500/15',
    iconText: 'text-purple-600 dark:text-purple-400',
  },
  {
    icon: Sparkles,
    title: 'Live from the first ballot',
    description:
      'Results, visitor counts, and analytics sync over WebSockets the instant votes arrive — no manual refreshing.',
    iconBg: 'bg-emerald-500/15',
    iconText: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    icon: Smartphone,
    title: 'Made for every screen',
    description:
      'Responsive layouts with crisp light and dark themes keep voting effortless on mobile, tablet, and desktop.',
    iconBg: 'bg-sky-500/15',
    iconText: 'text-sky-600 dark:text-sky-400',
  },
]

const COMPARISON_ROWS = [
  { label: 'Real-time WebSocket results', trustPoll: true, others: false },
  { label: 'Verified & anonymous modes', trustPoll: true, others: false },
  { label: 'Duplicate-vote protection', trustPoll: true, others: false },
  { label: 'One-click link & QR sharing', trustPoll: true, others: false },
  { label: 'Scheduled start & auto-close', trustPoll: true, others: true },
  { label: 'Light & dark mode ready', trustPoll: true, others: false },
]

export function WhyChooseSection() {
  return (
    <section
      id="why-trustpoll"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="why-heading"
    >
      {/* Top gradient divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />

      {/* Section Header */}
      <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <UserCheck size={14} />
          <span>Why Choose TrustPoll</span>
        </div>

        <h2
          id="why-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Built for decisions that{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            actually matter
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          Skip static forms and messy spreadsheets. TrustPoll pairs modern speed with real-time trust in one focused workspace.
        </p>
      </div>

      {/* 2-Column Split Layout */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Open divider-separated reasons */}
        <div className="divide-y divide-slate-300/70 lg:col-span-7 dark:divide-zinc-800">
          {REASONS.map(({ icon: Icon, title, description, iconBg, iconText }, index) => (
            <div
              key={title}
              className="group flex items-start gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5 sm:py-6"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${iconBg} ${iconText}`}
              >
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-bold text-slate-400 dark:text-zinc-500">
                    0{index + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                    {title}
                  </h3>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Compact Comparison Card */}
        <div className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 -z-10 rounded-[2rem] bg-gradient-to-tr from-blue-500/10 via-sky-400/10 to-emerald-500/10 blur-2xl"
          />

          <div className="overflow-hidden rounded-3xl border border-slate-300/80 bg-[#F4F7FB] shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-slate-200/90 px-6 py-5 dark:border-zinc-800">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                TrustPoll vs. Standard Forms
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                Everything included out of the box
              </p>
            </div>

            <div className="grid grid-cols-[1fr_76px_76px] items-center border-b border-slate-200/80 bg-slate-100/70 px-6 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
              <span>Capability</span>
              <span className="text-center text-blue-600 dark:text-blue-400">TrustPoll</span>
              <span className="text-center">Others</span>
            </div>

            <ul className="divide-y divide-slate-200/80 px-6 dark:divide-zinc-800">
              {COMPARISON_ROWS.map((row) => (
                <li
                  key={row.label}
                  className="grid grid-cols-[1fr_76px_76px] items-center py-3.5 text-xs sm:text-sm"
                >
                  <span className="pr-2 font-medium text-slate-800 dark:text-zinc-200">
                    {row.label}
                  </span>

                  <span className="flex justify-center">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                  </span>

                  <span className="flex justify-center">
                    {row.others ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
                        <Check size={13} />
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 dark:text-zinc-600">
                        <Minus size={14} />
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
