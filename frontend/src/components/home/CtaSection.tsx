import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, CheckCircle2, Sparkles, Vote } from 'lucide-react'
import { useCurrentUser } from '#/lib/currentUser'

const TRUST_POINTS = [
  'Launch in under 60 seconds',
  'Verified & anonymous modes',
  'Live results & QR sharing',
]

export function CtaSection() {
  const { data: user } = useCurrentUser()
  const navigate = useNavigate()

  function handlePrimaryAction() {
    if (!user) {
      navigate({ to: '/login' })
    } else {
      navigate({ to: '/dashboard' })
    }
  }

  return (
    <section
      id="get-started"
      className="relative w-full pt-12 pb-6 sm:pt-16 sm:pb-10"
      aria-labelledby="cta-heading"
    >
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-300/80 bg-[#F4F7FB] px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Ambient corner glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl dark:bg-amber-500/15"
        />

        <div className="relative mx-auto max-w-2xl">
          {/* Eyebrow pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-600 dark:border-blue-400/25 dark:text-blue-400">
            <Sparkles size={13} className="text-amber-500" />
            <span>Ready to launch?</span>
          </div>

          {/* Headline */}
          <h2
            id="cta-heading"
            className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] dark:text-white"
          >
            Create your first poll on{' '}
            <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-300 dark:to-blue-500">
              TrustPoll
            </span>{' '}
            today
          </h2>

          {/* Supporting text */}
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
            Whether you need quick team consensus or an open community vote, get real-time results and tamper-resistant integrity out of the box.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/30 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
            >
              <Vote size={16} />
              <span>{user ? 'Go to Dashboard' : 'Get Started Free'}</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>

            {!user && (
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-[#FF8F00] px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-500 hover:shadow-xl hover:shadow-amber-500/30 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
              >
                <span>Create Account</span>
              </Link>
            )}
          </div>

          {/* Trust points */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-zinc-400">
            {TRUST_POINTS.map((point) => (
              <span key={point} className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <span>{point}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
