import { useEffect, useRef, useState } from 'react'
import { BarChart3, CheckCircle2, Globe2, UserCheck, Users, Vote } from 'lucide-react'

export interface PlatformStats {
  totalUsers: number
  totalPolls: number
  totalVoters: number
  totalVotes: number
}

// Dummy data — replace with backend API response later
export const DUMMY_PLATFORM_STATS: PlatformStats = {
  totalUsers: 12480,
  totalPolls: 8650,
  totalVoters: 94320,
  totalVotes: 248750,
}

interface StatItem {
  key: keyof PlatformStats
  label: string
  sublabel: string
  suffix: string
  badge: string
  icon: typeof Users
  iconBg: string
  iconText: string
  badgeClass: string
}

const STAT_ITEMS: StatItem[] = [
  {
    key: 'totalUsers',
    label: 'Total Users',
    sublabel: 'Creators & members on TrustPoll',
    suffix: '+',
    badge: 'Growing daily',
    icon: Users,
    iconBg: 'bg-blue-500/15',
    iconText: 'text-blue-600 dark:text-blue-400',
    badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    key: 'totalPolls',
    label: 'Polls Created',
    sublabel: 'Verified & anonymous polls launched',
    suffix: '+',
    badge: 'Live & scheduled',
    icon: BarChart3,
    iconBg: 'bg-emerald-500/15',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    key: 'totalVoters',
    label: 'Total Voters',
    sublabel: 'Unique participants worldwide',
    suffix: '+',
    badge: 'Global reach',
    icon: UserCheck,
    iconBg: 'bg-purple-500/15',
    iconText: 'text-purple-600 dark:text-purple-400',
    badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  {
    key: 'totalVotes',
    label: 'Votes Cast',
    sublabel: 'Recorded with real-time integrity',
    suffix: '+',
    badge: 'Verified tally',
    icon: Vote,
    iconBg: 'bg-amber-500/15',
    iconText: 'text-amber-600 dark:text-amber-400',
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
]

function AnimatedNumber({ target, active }: { target: number; active: boolean }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!active) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setDisplay(target)
      return
    }

    const duration = 1100
    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * target))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, active])

  return <>{display.toLocaleString()}</>
}

interface StatsSectionProps {
  stats?: PlatformStats
}

export function StatsSection({ stats = DUMMY_PLATFORM_STATS }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="stats"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="stats-heading"
    >
      {/* Top gradient hairline divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />

      {/* Soft ambient background wash (no outer card border) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center overflow-hidden"
      >
        <div className="h-56 w-[720px] rounded-full bg-gradient-to-r from-blue-500/10 via-sky-400/10 to-amber-400/10 blur-3xl dark:from-blue-600/12 dark:via-emerald-500/8 dark:to-amber-500/8" />
      </div>

      {/* Header */}
      <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <Globe2 size={14} />
          <span>TrustPoll in Numbers</span>
        </div>

        <h2
          id="stats-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Trusted by a growing{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            global community
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          A live snapshot of creators, polls, and real voters participating across the platform.
        </p>
      </div>

      {/* Open Divider-Separated Metric Strip (no nested cards) */}
      <div className="grid grid-cols-1 divide-y divide-slate-300/70 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-zinc-800">
        {STAT_ITEMS.map(
          ({
            key,
            label,
            sublabel,
            suffix,
            badge,
            icon: Icon,
            iconBg,
            iconText,
            badgeClass,
          }) => (
            <div
              key={key}
              className="group flex flex-col items-center px-6 py-7 text-center transition-transform duration-300 hover:-translate-y-0.5 sm:py-8 lg:px-7 lg:py-4"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${iconBg} ${iconText}`}
              >
                <Icon size={22} />
              </div>

              <p className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-[2.75rem] sm:leading-none dark:text-white">
                <AnimatedNumber target={stats[key]} active={inView} />
                <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
                  {suffix}
                </span>
              </p>

              <p className="mt-2.5 text-sm font-bold text-slate-900 dark:text-zinc-100">
                {label}
              </p>

              <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                {sublabel}
              </p>

              <span
                className={`mt-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}
              >
                {badge}
              </span>
            </div>
          ),
        )}
      </div>

      {/* Subtle inline trust note */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-emerald-500" />
          Real-time vote verification
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-emerald-500" />
          99.9% polling availability
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={13} className="text-emerald-500" />
          Works across all devices
        </span>
      </div>

      {/* Bottom gradient hairline divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />
    </section>
  )
}
