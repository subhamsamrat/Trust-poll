import { useEffect, useRef, useState } from 'react'
import {
  BarChart3,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  LayoutDashboard,
  Lock,
  LogIn,
  Pause,
  Play,
  PlusCircle,
  QrCode,
  Radio,
  Share2,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react'

const SCENE_DURATION_MS = 4500

interface DemoScene {
  id: string
  step: string
  title: string
  caption: string
  url: string
  icon: typeof LogIn
  accent: string
}

const SCENES: DemoScene[] = [
  {
    id: 'login',
    step: '01',
    title: 'Sign In',
    caption: 'Log in securely to access your TrustPoll workspace.',
    url: 'trustpoll.app/login',
    icon: LogIn,
    accent: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'create',
    step: '02',
    title: 'Create a Poll',
    caption: 'Add questions, options, choose verified or anonymous mode, and launch.',
    url: 'trustpoll.app/dashboard?modal=create',
    icon: PlusCircle,
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'dashboard',
    step: '03',
    title: 'Live Dashboard',
    caption: 'Watch active polls and total voters climb instantaneously.',
    url: 'trustpoll.app/dashboard',
    icon: LayoutDashboard,
    accent: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'analytics',
    step: '04',
    title: 'Poll Analytics',
    caption: 'Track live visitors, voters, and submission rate for every poll.',
    url: 'trustpoll.app/dashboard?view=analytics',
    icon: BarChart3,
    accent: 'text-purple-600 dark:text-purple-400',
  },
  {
    id: 'share',
    step: '05',
    title: 'Share With One Click',
    caption: 'Copy a link or display a scannable QR code in a single tap.',
    url: 'trustpoll.app/dashboard?modal=share',
    icon: Share2,
    accent: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'vote',
    step: '06',
    title: 'Vote & Live Results',
    caption: 'Submit a ballot and watch percentages update live for everyone.',
    url: 'trustpoll.app/answerPoll?id=demo-8f2a',
    icon: Radio,
    accent: 'text-sky-600 dark:text-sky-400',
  },
]

// Progress ticks inside a scene (0 -> 100) for smooth animated video-like feel
function useSceneProgress(active: boolean, sceneIndex: number, onComplete: () => void) {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    progressRef.current = 0
    setProgress(0)
  }, [sceneIndex])

  useEffect(() => {
    if (!active) return

    const stepMs = 50
    const start = Date.now() - (progressRef.current / 100) * SCENE_DURATION_MS

    const id = window.setInterval(() => {
      const elapsed = Date.now() - start
      const pct = Math.min(100, (elapsed / SCENE_DURATION_MS) * 100)
      progressRef.current = pct
      setProgress(pct)
      if (pct >= 100) {
        window.clearInterval(id)
        onCompleteRef.current()
      }
    }, stepMs)

    return () => window.clearInterval(id)
  }, [active, sceneIndex])

  return progress
}

/* ─────────────────────────── Individual Demo Scenes ─────────────────────────── */

function LoginScene({ p }: { p: number }) {
  const emailFull = 'alex@trustpoll.app'
  const emailChars = Math.min(emailFull.length, Math.floor((p / 35) * emailFull.length))
  const passDots = Math.min(10, Math.floor(Math.max(0, (p - 25) / 25) * 10))
  const clicking = p >= 58 && p < 76
  const signedIn = p >= 76

  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-md sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <ShieldCheck size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Welcome back</p>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">Sign in to TrustPoll</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
              Email
            </span>
            <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
              <span>{emailFull.slice(0, emailChars)}</span>
              {p < 35 && (
                <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-blue-500" />
              )}
            </div>
          </div>

          <div>
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
              Password
            </span>
            <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm tracking-widest text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
              {'•'.repeat(passDots)}
              {p >= 25 && p < 55 && (
                <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-blue-500" />
              )}
            </div>
          </div>

          <div
            className={`mt-2 flex h-10 items-center justify-center gap-2 rounded-xl text-xs font-bold text-white transition-all duration-300 ${
              signedIn
                ? 'bg-emerald-600 shadow-sm'
                : clicking
                  ? 'scale-[0.97] bg-blue-700'
                  : 'bg-blue-600'
            }`}
          >
            {signedIn ? (
              <>
                <CheckCircle2 size={15} />
                <span>Signed in! Redirecting…</span>
              </>
            ) : (
              <>
                <LogIn size={14} />
                <span>{clicking ? 'Signing in…' : 'Sign In'}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function CreatePollScene({ p }: { p: number }) {
  const titleFull = 'Best feature for v2 launch?'
  const titleLen = Math.min(titleFull.length, Math.floor((p / 30) * titleFull.length))
  const showQ = p >= 25
  const showOpt2 = p >= 42
  const showOpt3 = p >= 58
  const created = p >= 80

  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <PlusCircle size={16} className="text-indigo-500" />
            Create New Poll
          </p>
          <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-600 dark:text-purple-400">
            Anonymous
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            {titleFull.slice(0, titleLen)}
            {p < 30 && (
              <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-indigo-500" />
            )}
          </div>

          <div
            className={`rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-950/60 ${
              showQ ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            <p className="mb-2 text-[11px] font-bold text-slate-700 dark:text-zinc-300">
              Q1. Which should we prioritize?
            </p>
            <div className="space-y-1.5 text-[11px]">
              <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                A. Dark Mode Themes
              </div>
              <div
                className={`rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-all duration-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 ${
                  showOpt2 ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                }`}
              >
                B. Live Webhooks
              </div>
              <div
                className={`rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition-all duration-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 ${
                  showOpt3 ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                }`}
              >
                C. Mobile App
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <Check size={13} />
              Publish live results
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all duration-300 ${
                created ? 'scale-[0.98] bg-emerald-600' : 'bg-blue-600'
              }`}
            >
              {created ? (
                <>
                  <CheckCircle2 size={14} /> Poll Created!
                </>
              ) : (
                'Create Poll'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function DashboardScene({ p }: { p: number }) {
  const voters = 128 + Math.round((p / 100) * 64)
  const bars = [38, 55, 48, 72, Math.min(96, 40 + Math.round((p / 100) * 56))]

  return (
    <div className="flex h-full flex-col justify-center gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <LayoutDashboard size={16} className="text-blue-500" />
          <span>Creator Dashboard</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          LIVE UPDATES
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">Total Polls</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums sm:text-2xl dark:text-white">
            4
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">Active Polls</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600 tabular-nums sm:text-2xl dark:text-emerald-400">
            2
          </p>
        </div>
        <div className="rounded-2xl border border-blue-500/40 bg-blue-500/10 p-3 sm:p-4 dark:border-blue-500/30 dark:bg-blue-500/15">
          <p className="text-[10px] font-semibold text-blue-700 dark:text-blue-300">Total Voters</p>
          <p className="mt-1 text-xl font-extrabold text-blue-700 tabular-nums sm:text-2xl dark:text-blue-300">
            {voters}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Users size={13} className="text-blue-500" />
            Recent Poll Participation
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">+{voters - 128} new</span>
        </div>
        <div className="flex h-20 items-end gap-2.5 sm:gap-3">
          {bars.map((h, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div
                className={`w-full rounded-t-lg transition-all duration-150 ${
                  i === bars.length - 1
                    ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                    : 'bg-gradient-to-t from-blue-600 to-sky-400'
                }`}
                style={{ height: `${h}%` }}
              />
              <span className="text-[9px] font-medium text-slate-400 dark:text-zinc-500">
                Poll {i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AnalyticsScene({ p }: { p: number }) {
  const visitors = 210 + Math.round((p / 100) * 58)
  const voters = 152 + Math.round((p / 100) * 62)
  const rate = Math.min(99, Math.round((voters / visitors) * 100))

  return (
    <div className="flex h-full flex-col justify-center gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Best feature for v2 launch?
          </p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Single-poll live analytics
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-600 dark:text-purple-400">
          <BarChart3 size={11} />
          Analytics
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-zinc-400">
            <Eye size={12} className="text-blue-500" />
            Visitors
          </div>
          <p className="mt-1.5 text-xl font-extrabold text-slate-900 tabular-nums sm:text-2xl dark:text-white">
            {visitors}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-zinc-400">
            <Vote size={12} className="text-emerald-500" />
            Voters
          </div>
          <p className="mt-1.5 text-xl font-extrabold text-emerald-600 tabular-nums sm:text-2xl dark:text-emerald-400">
            {voters}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-zinc-400">
            <CheckCircle2 size={12} className="text-purple-500" />
            Submit Rate
          </div>
          <p className="mt-1.5 text-xl font-extrabold text-purple-600 tabular-nums sm:text-2xl dark:text-purple-400">
            {rate}%
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-700 dark:text-zinc-300">Visitor → Voter Conversion</span>
          <span className="tabular-nums text-blue-600 dark:text-blue-400">{rate}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-150"
            style={{ width: `${rate}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-slate-500 dark:text-zinc-400">
          <span>{voters} submitted</span>
          <span>{Math.max(0, visitors - voters)} viewing</span>
        </div>
      </div>
    </div>
  )
}

function ShareScene({ p }: { p: number }) {
  const copied = p >= 36
  const showQr = p >= 58

  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Share2 size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Share Poll</p>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Send link or scan QR code
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 truncate rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            trustpoll.app/answerPoll?id=demo-8f2a
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-bold text-white transition-all duration-300 ${
              copied ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Copy'}
          </span>
        </div>

        <div
          className={`mt-4 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-950/60 ${
            showQr ? 'scale-100 opacity-100' : 'scale-95 opacity-30'
          }`}
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
            <QrCode size={56} className="text-slate-900" />
          </div>
          <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            {showQr ? 'Ready to scan & vote on any phone' : 'Generating QR code…'}
          </p>
        </div>
      </div>
    </div>
  )
}

function VoteAndResultsScene({ p }: { p: number }) {
  const chosen = p >= 20
  const submitted = p >= 45
  const liveProgress = submitted ? Math.min(1, (p - 45) / 50) : 0

  const options = [
    {
      label: 'Dark Mode Themes',
      pct: Math.round(44 + liveProgress * 18),
      bar: 'bg-emerald-500',
      picked: true,
    },
    {
      label: 'Live Webhooks',
      pct: Math.round(32 - liveProgress * 8),
      bar: 'bg-blue-500',
      picked: false,
    },
    {
      label: 'Mobile App',
      pct: Math.round(24 - liveProgress * 10),
      bar: 'bg-amber-500',
      picked: false,
    },
  ]

  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-md dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Best feature for v2 launch?
          </p>
          {submitted && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live Results
            </span>
          )}
        </div>

        {!submitted ? (
          <div className="space-y-2">
            {options.map((opt, idx) => {
              const isSelected = chosen && opt.picked
              return (
                <div
                  key={opt.label}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-slate-300 dark:border-zinc-600'
                    }`}
                  >
                    {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="text-[11px] opacity-60">{String.fromCharCode(65 + idx)}.</span>
                  <span className="flex-1">{opt.label}</span>
                  {isSelected && <CheckCircle2 size={14} className="text-blue-500" />}
                </div>
              )
            })}

            <div
              className={`mt-2 flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-white transition-all duration-300 ${
                chosen ? 'bg-blue-600' : 'bg-slate-300 dark:bg-zinc-700'
              }`}
            >
              <Vote size={14} />
              <span>Submit Vote</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 size={14} />
              Vote submitted! Live tally updating…
            </div>
            {options.map((opt) => (
              <div key={opt.label} className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-slate-800 dark:text-zinc-200">
                    {opt.picked && <CheckCircle2 size={12} className="text-emerald-500" />}
                    {opt.label}
                  </span>
                  <span className="tabular-nums text-slate-900 dark:text-white">{opt.pct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${opt.bar}`}
                    style={{ width: `${opt.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── Main Section Component ─────────────────────────── */

export function ProductDemoSection() {
  const [sceneIndex, setSceneIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced) setIsPlaying(false)
    }
  }, [])

  const goNext = () => {
    setSceneIndex((prev) => (prev + 1) % SCENES.length)
  }

  const goPrev = () => {
    setSceneIndex((prev) => (prev - 1 + SCENES.length) % SCENES.length)
  }

  const progress = useSceneProgress(isPlaying, sceneIndex, goNext)
  const current = SCENES[sceneIndex]

  return (
    <section
      id="demo"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="demo-heading"
    >
      {/* Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-[#F4F7FB] px-3.5 py-1 text-xs font-semibold text-blue-600 shadow-sm dark:border-blue-400/25 dark:bg-zinc-900 dark:text-blue-400">
          <Play size={12} className="fill-current" />
          <span>Interactive Walkthrough</span>
        </div>

        <h2
          id="demo-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          See TrustPoll{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            in action
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          From login to live results — watch the full polling flow play out automatically, or jump to any step below.
        </p>
      </div>

      {/* Browser-Frame Video Player */}
      <div className="relative mx-auto max-w-4xl">
        {/* Ambient backlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -bottom-6 top-8 -z-10 rounded-[2.5rem] bg-gradient-to-r from-blue-500/15 via-sky-400/10 to-amber-500/15 blur-2xl dark:from-blue-600/20 dark:via-emerald-500/10 dark:to-amber-500/15"
        />

        <div className="overflow-hidden rounded-[1.75rem] border border-slate-300/90 bg-[#F4F7FB] shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
          {/* Player Top Chrome */}
          <div className="flex items-center gap-3 border-b border-slate-200/90 bg-slate-100/90 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/90">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-center">
              <div className="flex max-w-md flex-1 items-center justify-center gap-1.5 truncate rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] text-slate-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <Lock size={10} className="shrink-0 text-emerald-500" />
                <span className="truncate">{current.url}</span>
              </div>
            </div>

            {/* Playback controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous step"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-200 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700"
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next step"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-200 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Animated Stage */}
          <div className="relative h-[340px] w-full overflow-hidden bg-gradient-to-br from-[#E8EEF5] via-[#F4F7FB] to-[#E8EEF5] sm:h-[360px] dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
            {sceneIndex === 0 && <LoginScene p={progress} />}
            {sceneIndex === 1 && <CreatePollScene p={progress} />}
            {sceneIndex === 2 && <DashboardScene p={progress} />}
            {sceneIndex === 3 && <AnalyticsScene p={progress} />}
            {sceneIndex === 4 && <ShareScene p={progress} />}
            {sceneIndex === 5 && <VoteAndResultsScene p={progress} />}
          </div>

          {/* Caption Bar */}
          <div className="flex flex-col gap-1 border-t border-slate-200/90 bg-white/80 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950/70">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">
                {current.step} / 0{SCENES.length}
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {current.title}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400">{current.caption}</p>
          </div>
        </div>

        {/* Clickable Chapter / Timeline Pills */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {SCENES.map((scene, idx) => {
            const Icon = scene.icon
            const isActive = idx === sceneIndex
            const isDone = idx < sceneIndex

            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => setSceneIndex(idx)}
                className={`relative cursor-pointer overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 ${
                  isActive
                    ? 'border-blue-500/60 bg-[#F4F7FB] shadow-md dark:border-blue-500/50 dark:bg-zinc-900'
                    : 'border-slate-300/70 bg-[#F4F7FB]/60 opacity-80 hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    size={15}
                    className={
                      isActive
                        ? scene.accent
                        : isDone
                          ? 'text-emerald-500'
                          : 'text-slate-400 dark:text-zinc-500'
                    }
                  />
                  <span className="font-mono text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                    {scene.step}
                  </span>
                </div>
                <p
                  className={`mt-1.5 truncate text-xs font-bold ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {scene.title}
                </p>

                {/* Progress bar along bottom of active chapter */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1 bg-slate-200/70 dark:bg-zinc-800"
                >
                  <div
                    className={`h-full transition-all ${
                      isDone
                        ? 'w-full bg-emerald-500'
                        : isActive
                          ? 'bg-blue-600 dark:bg-blue-500'
                          : 'w-0'
                    }`}
                    style={isActive ? { width: `${progress}%` } : undefined}
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
