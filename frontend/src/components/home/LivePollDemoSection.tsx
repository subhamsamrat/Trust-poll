import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Vote,
} from 'lucide-react'
import { useCurrentUser } from '#/lib/currentUser'

interface DemoOption {
  id: string
  label: string
  baseVotes: number
}

interface DemoQuestion {
  id: string
  question: string
  options: DemoOption[]
}

const DEMO_POLL_TITLE = 'Help Us Shape TrustPoll!'
const DEMO_BASE_VOTERS = 284

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 'mode',
    question: 'Which polling mode do you use most?',
    options: [
      { id: 'verified', label: 'Verified (login required)', baseVotes: 96 },
      { id: 'anonymous', label: 'Anonymous (open link)', baseVotes: 118 },
      { id: 'both', label: 'Both depending on the poll', baseVotes: 70 },
    ],
  },
  {
    id: 'feature',
    question: 'Which TrustPoll feature matters most to you?',
    options: [
      { id: 'realtime', label: 'Real-Time Results', baseVotes: 112 },
      { id: 'dashboard', label: 'Live Analytics Dashboard', baseVotes: 78 },
      { id: 'share', label: 'One-Click Share & QR Code', baseVotes: 54 },
      { id: 'schedule', label: 'Scheduled Polls', baseVotes: 40 },
    ],
  },
]

export function LivePollDemoSection() {
  const { data: user } = useCurrentUser()
  const navigate = useNavigate()

  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const answeredCount = Object.keys(answers).length
  const totalQuestions = DEMO_QUESTIONS.length
  const allAnswered = answeredCount === totalQuestions
  const totalVoters = DEMO_BASE_VOTERS + (submitted ? 1 : 0)

  const choose = (questionId: string, optionId: string) => {
    if (submitted || submitting) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const submit = () => {
    if (!allAnswered || submitting || submitted) return
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)
    }, 350)
  }

  const reset = () => {
    setAnswers({})
    setSubmitted(false)
    setSubmitting(false)
  }

  const handleCreateOwn = () => {
    if (!user) {
      navigate({ to: '/login' })
    } else {
      navigate({ to: '/dashboard' })
    }
  }

  return (
    <section
      id="try-poll"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="try-poll-heading"
    >
      {/* Top gradient divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />

      {/* Section Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-[#F4F7FB] px-3.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm dark:border-emerald-400/25 dark:bg-zinc-900 dark:text-emerald-400">
          <Sparkles size={13} />
          <span>Try It Live</span>
        </div>

        <h2
          id="try-poll-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Cast a vote &amp; see{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            instant results
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          No sign-up needed. Select your answers below, submit your vote, and watch the live tally update right away.
        </p>
      </div>

      {/* Interactive Poll Card (matches real answerPoll UI) */}
      <div className="relative mx-auto max-w-2xl">
        {/* Soft ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -bottom-4 top-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-blue-500/15 via-emerald-400/10 to-amber-500/10 blur-2xl"
        />

        <div className="space-y-5">
          {/* Poll Header Card */}
          <div className="rounded-3xl border border-slate-300/80 bg-[#F4F7FB] p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  Live Demo
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                  <ShieldCheck size={12} />
                  Anonymous
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums dark:bg-zinc-800 dark:text-zinc-300">
                  <Vote size={12} />
                  {totalVoters.toLocaleString()} voters
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                  <BarChart3 size={12} />
                  {totalQuestions} questions
                </span>
              </div>

              {submitted && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <RotateCcw size={12} />
                  Vote again
                </button>
              )}
            </div>

            <h3 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {DEMO_POLL_TITLE}
            </h3>

            {/* Progress indicator when voting */}
            {!submitted && (
              <div className="mt-4 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                  />
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-zinc-400">
                  {answeredCount}/{totalQuestions} answered
                </span>
              </div>
            )}
          </div>

          {/* Submitted banner */}
          {submitted && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <CheckCircle2 size={20} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="flex-1">
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  Vote submitted!
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  Your choices are highlighted below with the updated live percentages.
                </p>
              </div>
            </div>
          )}

          {/* Questions / Results */}
          <div className="space-y-4">
            {DEMO_QUESTIONS.map((q, qIdx) => {
              const chosenId = answers[q.id]
              const qTotal = q.options.reduce(
                (sum, opt) => sum + opt.baseVotes + (submitted && chosenId === opt.id ? 1 : 0),
                0,
              )
              const maxVotes = Math.max(
                ...q.options.map(
                  (opt) => opt.baseVotes + (submitted && chosenId === opt.id ? 1 : 0),
                ),
              )

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-[#F4F7FB] p-5 shadow-sm transition-colors dark:bg-zinc-900 ${
                    !submitted && chosenId
                      ? 'border-blue-300 dark:border-blue-500/40'
                      : 'border-slate-300/80 dark:border-zinc-800'
                  }`}
                >
                  <div className="mb-4 flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        chosenId
                          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {!submitted && chosenId ? <CheckCircle2 size={13} /> : qIdx + 1}
                    </span>
                    <p className="flex-1 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                      {q.question}
                    </p>
                  </div>

                  {!submitted ? (
                    <div className="space-y-2.5 sm:pl-8">
                      {q.options.map((opt, oIdx) => {
                        const isChosen = chosenId === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={submitting}
                            onClick={() => choose(q.id, opt.id)}
                            className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                              isChosen
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                                : 'border-slate-200 bg-white/75 hover:border-blue-400 hover:bg-blue-50/50 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-blue-500 dark:hover:bg-blue-500/5'
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                isChosen
                                  ? 'border-blue-500 bg-blue-500'
                                  : 'border-slate-300 group-hover:border-blue-400 dark:border-zinc-600'
                              }`}
                            >
                              {isChosen && <span className="h-2 w-2 rounded-full bg-white" />}
                            </span>

                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                                isChosen
                                  ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                  : 'bg-slate-200 text-slate-600 dark:bg-zinc-700 dark:text-zinc-300'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>

                            <span
                              className={`flex-1 text-sm font-medium ${
                                isChosen
                                  ? 'text-blue-700 dark:text-blue-200'
                                  : 'text-slate-800 dark:text-zinc-200'
                              }`}
                            >
                              {opt.label}
                            </span>

                            {isChosen && (
                              <CheckCircle2 size={16} className="shrink-0 text-blue-500" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2.5 sm:pl-8">
                      {q.options.map((opt) => {
                        const isChosen = chosenId === opt.id
                        const count = opt.baseVotes + (isChosen ? 1 : 0)
                        const pct = qTotal > 0 ? Math.round((count / qTotal) * 100) : 0
                        const isWinner = count === maxVotes

                        return (
                          <div
                            key={opt.id}
                            className={`relative overflow-hidden rounded-xl border p-3.5 transition-all ${
                              isChosen
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                                : 'border-slate-200 bg-white/70 dark:border-zinc-700 dark:bg-zinc-800/40'
                            }`}
                          >
                            <div
                              className={`absolute inset-y-0 left-0 rounded-xl transition-all duration-700 ease-out ${
                                isWinner
                                  ? 'bg-blue-500/15'
                                  : 'bg-slate-200/70 dark:bg-zinc-700/35'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative flex items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-2">
                                {isChosen ? (
                                  <CheckCircle2
                                    size={15}
                                    className="shrink-0 text-blue-600 dark:text-blue-400"
                                  />
                                ) : isWinner ? (
                                  <Trophy size={14} className="shrink-0 text-amber-500" />
                                ) : (
                                  <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-slate-300 dark:border-zinc-600" />
                                )}
                                <span
                                  className={`truncate text-sm font-semibold ${
                                    isChosen
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-slate-800 dark:text-zinc-200'
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </div>
                              <div className="shrink-0 text-right">
                                <span className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                                  {pct}%
                                </span>
                                <span className="ml-1.5 text-xs text-slate-500 tabular-nums dark:text-zinc-400">
                                  ({count})
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      <p className="pt-1 text-right text-xs text-slate-500 tabular-nums dark:text-zinc-400">
                        {qTotal.toLocaleString()} total votes
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Submit OR CTA */}
          {!submitted ? (
            <button
              type="button"
              disabled={!allAnswered || submitting}
              onClick={submit}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold shadow transition-all ${
                allAnswered && !submitting
                  ? 'cursor-pointer bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99]'
                  : 'cursor-not-allowed bg-slate-300/80 text-slate-500 dark:bg-zinc-800 dark:text-zinc-500'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Submitting…</span>
                </>
              ) : (
                <>
                  <Vote size={16} />
                  <span>Submit Vote</span>
                  {!allAnswered && (
                    <span className="ml-1 text-xs font-normal opacity-80">
                      ({totalQuestions - answeredCount} left)
                    </span>
                  )}
                  {allAnswered && <ChevronRight size={16} />}
                </>
              )}
            </button>
          ) : (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-300/80 bg-[#F4F7FB] px-5 py-4 sm:flex-row dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-center text-xs font-medium text-slate-600 sm:text-left dark:text-zinc-400">
                Like how fast that felt? Create your own live poll in under a minute.
              </p>
              <button
                type="button"
                onClick={handleCreateOwn}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <span>Create Your Poll</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
