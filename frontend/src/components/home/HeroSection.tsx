import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  Radio,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useCurrentUser } from '#/lib/currentUser'

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Verified & Anonymous' },
  { icon: Radio, label: 'Live WebSocket Updates' },
  { icon: QrCode, label: 'One-Click Link & QR' },
  { icon: CheckCircle2, label: 'Tamper-Resistant Votes' },
]

export function HeroSection() {
  const { data: user } = useCurrentUser()
  const navigate = useNavigate()

  function handleNavigate() {
    if (!user) {
      navigate({ to: '/login' })
    } else {
      navigate({ to: '/dashboard' })
    }
  }

  return (
    <section className="relative w-full pt-12 pb-16 sm:pt-20 sm:pb-24">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 -z-10 flex justify-center overflow-hidden"
      >
        <div className="h-[340px] w-[680px] rounded-full bg-gradient-to-tr from-blue-500/20 via-sky-400/15 to-amber-400/15 blur-3xl dark:from-blue-600/20 dark:via-sky-500/10 dark:to-amber-500/10" />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        {/* Top pill badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-[#F4F7FB]/90 px-4 py-1.5 text-xs font-semibold text-blue-600 shadow-sm backdrop-blur-sm dark:border-blue-400/25 dark:bg-zinc-900/80 dark:text-blue-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
          </span>
          <span>Transparent &amp; Verifiable Polling</span>
          <Sparkles size={13} className="text-amber-500" />
        </div>

        {/* Main Headline */}
        <h1 className="mt-7 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-[4.25rem] sm:leading-[1.08] dark:text-white">
          Make Your Voice Heard on{' '}
          <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-300 dark:to-blue-500">
            TrustPoll
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-zinc-300">
          Create verified or anonymous polls in seconds, share with a single click, and watch results update live across every device with full transparency.
        </p>

        {/* CTA Buttons */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={handleNavigate}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/30 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
          >
            <span>Explore Dashboard</span>
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-[#FF8F00] px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-500 hover:shadow-xl hover:shadow-amber-500/30 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
          >
            <span>Sign In</span>
          </Link>
        </div>

        {/* Highlight strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm dark:text-zinc-400">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <div key={label} className="inline-flex items-center gap-1.5">
              <Icon size={15} className="text-blue-600 dark:text-blue-400" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
