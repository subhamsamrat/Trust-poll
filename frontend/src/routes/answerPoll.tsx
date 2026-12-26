import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState, useCallback, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  CheckCircle2,
  Clock,
  Share2,
  Copy,
  Check,
  QrCode,
  ChevronRight,
  Vote,
  AlertCircle,
  Lock,
  BarChart3,
  XCircle,
  ExternalLink,
  Trophy,
  ShieldCheck,
  UserCheck,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { toast } from '@heroui/react'
import { useSubmitVoteApi, useVisitorApi } from '#/hooks/pools.hook'
import { getPollDetailForVoteApi, getPollResultsApi } from '#/api/dashboard.api'
import { getStoredUser, useCurrentUser } from '#/lib/currentUser'
import { socket } from '#/socket/socket'

export const Route = createFileRoute('/answerPoll')({
  validateSearch: (search: Record<string, unknown>) => {
    const rawId = typeof search.id === 'string' ? search.id.trim() : ''
    let id = rawId
    let mode = typeof search.mode === 'string' ? search.mode.trim().toLowerCase() : ''

    // Rescue legacy malformed URLs like /answerPoll?id=<uuid>?mode=active
    if (rawId.includes('?mode=')) {
      const [cleanId, legacyMode] = rawId.split('?mode=')
      id = cleanId.trim()
      if (!mode && legacyMode) mode = legacyMode.trim().toLowerCase()
    }

    return {
      id: id || undefined,
      mode:
        mode === 'verified' || mode === 'anonymous'
          ? mode
          : undefined,
    }
  },
  component: AnswerPoll,
})

// ─── Types ─────────────────────────────────────────────────────────────────────

interface PollOption {
  optionId: string
  option: string
}

interface PollQuestion {
  questionId: string
  question: string
  options: PollOption[]
}

interface Poll {
  id: string
  title: string
  status: 'active' | 'scheduled' | 'closed'
  responseMode: 'verified' | 'anonymous'
  isPublished: boolean
  startsAt?: string
  expiresAt: string
  questions: PollQuestion[]
}

interface LiveOptionResult {
  optionId: string
  option: string
  voteCount: number | null
  percentage: number | null
}

interface LiveQuestionResult {
  questionId: string
  question: string
  totalVotes: number | null
  options: LiveOptionResult[]
}

interface LivePollResults {
  pollId: string
  title: string
  isPublished: boolean
  canViewResults: boolean
  message: string
  totalVoters: number | null
  totalVisitors?: number | null
  startsAt?: string
  questions: LiveQuestionResult[]
}

type LoadErrorState =
  | { type: 'invalid'; message: string }
  | { type: 'notFound'; message: string }
  | { type: 'scheduled'; message: string }
  | { type: 'expired'; message: string }
  | { type: 'error'; message: string }

// ─── Helpers ───────────────────────────────────────────────────────────────────

function derivePollStatus(
  startsAt?: string | null,
  expiresAt?: string | null,
): 'active' | 'scheduled' | 'closed' {
  const now = Date.now()
  if (expiresAt) {
    const end = new Date(expiresAt).getTime()
    if (!Number.isNaN(end) && end <= now) return 'closed'
  }
  if (startsAt) {
    const start = new Date(startsAt).getTime()
    if (!Number.isNaN(start) && start > now) return 'scheduled'
  }
  return 'active'
}

function normalizePollDetail(raw: any): Poll {
  const rawPoll = raw?.poll ?? {}
  const rawQuestions: any[] = Array.isArray(raw?.questions) ? raw.questions : []
  const startsAt = rawPoll.startsAt ? String(rawPoll.startsAt) : undefined
  const expiresAt = rawPoll.expiresAt ? String(rawPoll.expiresAt) : new Date().toISOString()

  return {
    id: String(rawPoll.id ?? ''),
    title: String(rawPoll.title ?? 'Untitled Poll'),
    status: derivePollStatus(startsAt, expiresAt),
    responseMode: rawPoll.responseMode === 'anonymous' ? 'anonymous' : 'verified',
    isPublished: Boolean(rawPoll.isPublished),
    startsAt,
    expiresAt,
    questions: rawQuestions.map((q) => ({
      questionId: String(q.Qid ?? q.questionId ?? q.id ?? ''),
      question: String(q.question ?? ''),
      options: (Array.isArray(q.options) ? q.options : []).map((o: any) => ({
        optionId: String(o.Oid ?? o.optionId ?? o.id ?? ''),
        option: String(o.option ?? o.text ?? ''),
      })),
    })),
  }
}

// ─── Countdown hook ────────────────────────────────────────────────────────────

function useCountdown(targetISO: string) {
  const calc = useCallback(() => {
    const diff = new Date(targetISO).getTime() - Date.now()
    if (Number.isNaN(diff) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
    }
    const s = Math.floor(diff / 1000)
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
      expired: false,
    }
  }, [targetISO])

  const [time, setTime] = useState(calc)

  useEffect(() => {
    setTime(calc())
    const id = setInterval(() => setTime(calc()), 1000)
    return () => clearInterval(id)
  }, [calc])

  return time
}

// ─── QR Code Component ────────────────────────────────────────────────────────

function QRCodeImage({ url, size = 180 }: { url: string; size?: number }) {
  return (
    <div className="p-3.5 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center">
      <QRCodeSVG
        value={url}
        size={size}
        level="M"
        marginSize={1}
        bgColor="#ffffff"
        fgColor="#000000"
      />
    </div>
  )
}

// ─── Countdown block ──────────────────────────────────────────────────────────

function CountdownBlock({
  expiresAt,
  label = 'remaining',
  expiredMessage = 'This poll has expired',
}: {
  expiresAt: string
  label?: string
  expiredMessage?: string
}) {
  const { days, hours, minutes, seconds, expired } = useCountdown(expiresAt)

  if (expired) {
    return (
      <div className="flex items-center gap-2 justify-center text-amber-500 text-sm font-semibold">
        <AlertCircle size={16} />
        {expiredMessage}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 justify-center">
      <Clock size={15} className="text-slate-400 dark:text-zinc-500 shrink-0" />
      <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-zinc-200">
        {days > 0 && (
          <>
            <TimeUnit value={days} label="d" />
            <span className="text-slate-400">:</span>
          </>
        )}
        <TimeUnit value={hours} label="h" />
        <span className="text-slate-400">:</span>
        <TimeUnit value={minutes} label="m" />
        <span className="text-slate-400">:</span>
        <TimeUnit value={seconds} label="s" />
      </div>
      <span className="text-xs text-slate-400 dark:text-zinc-500">{label}</span>
    </div>
  )
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <span className="inline-flex flex-col items-center">
      <span className="tabular-nums font-bold text-slate-900 dark:text-white text-base leading-tight">
        {pad(value)}
      </span>
      <span className="text-[9px] font-normal text-slate-400 dark:text-zinc-500 uppercase tracking-wider leading-none">
        {label}
      </span>
    </span>
  )
}

// ─── Results bar ──────────────────────────────────────────────────────────────

function ResultBar({
  label,
  count,
  total,
  percentage,
  chosen,
  isWinner,
}: {
  label: string
  count: number
  total: number
  percentage?: number | null
  chosen: boolean
  isWinner: boolean
}) {
  const pct =
    percentage !== undefined && percentage !== null
      ? Math.round(percentage)
      : total === 0
      ? 0
      : Math.round((count / total) * 100)

  return (
    <div
      className={`relative overflow-hidden rounded-xl border p-3.5 transition-all ${
        chosen
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
          : 'border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/40'
      }`}
    >
      <div
        className={`absolute inset-0 rounded-xl transition-all duration-1000 ease-out ${
          isWinner ? 'bg-blue-500/12' : 'bg-slate-200/60 dark:bg-zinc-700/30'
        }`}
        style={{ width: `${pct}%` }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {chosen && (
            <CheckCircle2 size={15} className="shrink-0 text-blue-600 dark:text-blue-400" />
          )}
          {isWinner && !chosen && (
            <Trophy size={14} className="shrink-0 text-amber-400" />
          )}
          {!chosen && !isWinner && (
            <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 dark:border-zinc-600 shrink-0" />
          )}
          <span
            className={`text-sm font-semibold truncate ${
              chosen ? 'text-blue-700 dark:text-blue-300' : 'text-slate-800 dark:text-zinc-200'
            }`}
          >
            {label}
          </span>
        </div>
        <div className="shrink-0 text-right">
          <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">{pct}%</span>
          <span className="ml-1 text-xs text-slate-400 dark:text-zinc-500">({count})</span>
        </div>
      </div>
    </div>
  )
}

// ─── Share panel (Modal) ──────────────────────────────────────────────────────

function SharePanel({ url, show, onClose }: { url: string; show: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const [showQR, setShowQR] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  const shareVia = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Vote on this poll!', url })
      } catch {
        // user cancelled
      }
    }
  }

  if (!show) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />

      <div
        className="relative z-10 w-full max-w-sm rounded-3xl border border-slate-300/80 dark:border-white/10 bg-[#F4F7FB]/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <Share2 size={16} className="text-blue-500" />
            Share this Poll
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 transition cursor-pointer"
            aria-label="Close"
          >
            <XCircle size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex-1 truncate rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 py-2 text-xs text-slate-600 dark:text-zinc-300 font-mono">
            {url}
          </div>
          <button
            type="button"
            onClick={copy}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold transition cursor-pointer"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowQR(!showQR)}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/60 text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-700 transition mb-3 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <QrCode size={15} className="text-blue-500" />
            Show QR Code
          </span>
          <ChevronRight size={14} className={`transition-transform ${showQR ? 'rotate-90' : ''}`} />
        </button>

        {showQR && (
          <div className="mb-4 py-4 px-2 bg-slate-50 dark:bg-zinc-800/80 rounded-2xl border border-slate-200 dark:border-zinc-700 flex flex-col items-center justify-center">
            <QRCodeImage url={url} size={168} />
            <p className="text-center text-xs text-slate-400 dark:text-zinc-500 mt-2.5">
              Scan with phone camera to open
            </p>
          </div>
        )}

        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            type="button"
            onClick={shareVia}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white text-sm font-semibold shadow transition cursor-pointer"
          >
            <ExternalLink size={14} />
            Share via…
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Main AnswerPoll component ────────────────────────────────────────────────

export default function AnswerPoll() {
  const { id: pollId, mode: urlMode } = Route.useSearch()
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  const [hydrated, setHydrated] = useState(false)
  const [poll, setPoll] = useState<Poll | null>(null)
  const [liveResults, setLiveResults] = useState<LivePollResults | null>(null)
  const [isLoadingPoll, setIsLoadingPoll] = useState(true)
  const [isLoadingResults, setIsLoadingResults] = useState(false)
  const [authRequired, setAuthRequired] = useState(false)
  const [errorState, setErrorState] = useState<LoadErrorState | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [alreadyVoted, setAlreadyVoted] = useState(false)
  const [showShare, setShowShare] = useState(false)

  const visitorMutation = useVisitorApi()
  const submitVoteMutation = useSubmitVoteApi()
  const loadRequestRef = useRef<{
    key: string
    promise: Promise<{ poll: Poll; results: LivePollResults | null }>
  } | null>(null)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const isLoggedIn = hydrated && Boolean(currentUser?.accessToken || getStoredUser()?.accessToken)

  const pollUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : pollId
      ? `https://trustpoll.app/answerPoll?id=${pollId}`
      : 'https://trustpoll.app'

  const handleGoToLogin = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('redirectAfterLogin', `${window.location.pathname}${window.location.search}`)
    }
    navigate({ to: '/login' })
  }

  const refreshResults = useCallback(async (targetPollId: string) => {
    setIsLoadingResults(true)
    try {
      const res: LivePollResults = await getPollResultsApi(targetPollId)
      setLiveResults(res)
    } catch {
      // Non-fatal: results may be fetched over socket or unavailable
    } finally {
      setIsLoadingResults(false)
    }
  }, [])

  // Step 1 & 2: Check auth mode, call visit API first, then fetch poll detail
  useEffect(() => {
    if (!hydrated) return

    if (!pollId) {
      setIsLoadingPoll(false)
      setErrorState({
        type: 'invalid',
        message: 'No poll ID was found in the URL. Please check the link and try again.',
      })
      return
    }

    // Verified mode requires login before calling protected poll endpoints
    if (urlMode === 'verified' && !isLoggedIn) {
      setIsLoadingPoll(false)
      setAuthRequired(true)
      setErrorState(null)
      return
    }

    const sessionKey = `${pollId}:${urlMode ?? 'auto'}:${isLoggedIn ? 'auth' : 'guest'}:${retryCount}`

    if (loadRequestRef.current?.key !== sessionKey) {
      const promise = (async () => {
        // Always call visit first:
        // - For anonymous mode, generates/reuses visitorId httpOnly cookie
        // - For verified mode, verifies authentication on the server
        await visitorMutation.mutateAsync(pollId)

        // Then fetch poll detail (uses Bearer token for verified or visitorId cookie for anonymous)
        const detailData = await getPollDetailForVoteApi(pollId)
        const normalized = normalizePollDetail(detailData)

        // Fetch initial results (voter count + published state)
        let initialResults: LivePollResults | null = null
        try {
          initialResults = await getPollResultsApi(normalized.id)
        } catch {
          // Non-fatal: results may arrive over socket or be unavailable
        }

        return { poll: normalized, results: initialResults }
      })()

      loadRequestRef.current = { key: sessionKey, promise }
    }

    let cancelled = false
    setIsLoadingPoll(true)
    setAuthRequired(false)
    setErrorState(null)

    loadRequestRef.current.promise
      .then(({ poll: loadedPoll, results }) => {
        if (cancelled) return
        setPoll(loadedPoll)
        if (results) setLiveResults(results)
      })
      .catch((err: any) => {
        if (cancelled) return
        const status = err?.response?.status
        const message =
          err?.response?.data?.message || err?.message || 'Failed to load poll. Please try again.'

        if (status === 401) {
          setAuthRequired(true)
        } else if (status === 404) {
          setErrorState({ type: 'notFound', message })
        } else if (status === 400 && message.toLowerCase().includes('not started')) {
          setErrorState({ type: 'scheduled', message })
        } else if (status === 400 && message.toLowerCase().includes('expired')) {
          setErrorState({ type: 'expired', message })
        } else {
          setErrorState({ type: 'error', message })
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPoll(false)
      })

    return () => {
      cancelled = true
    }
  }, [hydrated, pollId, urlMode, isLoggedIn, retryCount])

  // Subscribe to live poll results & publish events over WebSocket
  useEffect(() => {
    if (!poll?.id) return

    if (!socket.connected) {
      socket.connect()
    }

    const requestLiveResults = () => {
      socket.emit('get_poll_results', {
        pollId: poll.id,
        user: null,
      })
    }

    requestLiveResults()

    const handleLiveResults = (res: LivePollResults) => {
      if (!res.pollId || res.pollId === poll.id) {
        setLiveResults(res)
        if (typeof res.isPublished === 'boolean') {
          setPoll((prev) => (prev ? { ...prev, isPublished: res.isPublished } : prev))
        }
      }
    }

    const handleConnect = () => {
      requestLiveResults()
    }

    socket.on('poll_results', handleLiveResults)
    socket.on('results_published', handleLiveResults)
    socket.on('connect', handleConnect)

    return () => {
      socket.off('poll_results', handleLiveResults)
      socket.off('results_published', handleLiveResults)
      socket.off('connect', handleConnect)
      socket.emit('leave_poll', { pollId: poll.id })
    }
  }, [poll?.id])

  // Automatically transition a scheduled poll once startsAt is reached
  useEffect(() => {
    if (!poll?.startsAt || poll.status !== 'scheduled') return
    const targetMs = new Date(poll.startsAt).getTime()
    if (Number.isNaN(targetMs)) return

    const MAX_TIMEOUT = 2_147_483_647
    let timerId: number | undefined

    const schedule = () => {
      const remaining = targetMs - Date.now()
      if (remaining <= 0) {
        const nextStatus = derivePollStatus(poll.startsAt, poll.expiresAt)
        setPoll((prev) => (prev ? { ...prev, status: nextStatus } : prev))
        return
      }
      timerId = window.setTimeout(schedule, Math.min(remaining, MAX_TIMEOUT))
    }

    schedule()
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId)
    }
  }, [poll?.startsAt, poll?.expiresAt, poll?.status])

  const countdown = useCountdown(poll?.expiresAt ?? new Date(Date.now() + 86400000).toISOString())

  const isExpiredOrClosed = poll ? countdown.expired || poll.status === 'closed' : false
  const allAnswered = poll ? poll.questions.every((q) => Boolean(answers[q.questionId])) : false
  const submitting = submitVoteMutation.isPending

  const choose = (questionId: string, optionId: string) => {
    if (submitted || isExpiredOrClosed || submitting) return
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const submit = async () => {
    if (!poll || !allAnswered || submitting || isExpiredOrClosed) return

    const payloadAnswers = poll.questions.map((q) => ({
      questionId: q.questionId,
      optionId: answers[q.questionId],
    }))

    try {
      const res = await submitVoteMutation.mutateAsync({
        pollId: poll.id,
        answers: payloadAnswers,
      })
      toast.success(res?.message || 'Vote submitted successfully!')
      setSubmitted(true)
      await refreshResults(poll.id)
      socket.emit('get_poll_results', { pollId: poll.id, user: null })
    } catch (err: any) {
      const status = err?.response?.status
      const message =
        err?.response?.data?.message || err?.message || 'Failed to submit vote. Please try again.'

      if (status === 401) {
        setAuthRequired(true)
        toast.danger(message)
      } else if (message.toLowerCase().includes('already submitted')) {
        toast.warning(message)
        setAlreadyVoted(true)
        setSubmitted(true)
        await refreshResults(poll.id)
        socket.emit('get_poll_results', { pollId: poll.id, user: null })
      } else {
        toast.danger(message)
      }
    }
  }

  const handleRetry = () => {
    loadRequestRef.current = null
    setRetryCount((c) => c + 1)
  }

  // ── Loading state ────────────────────────────────────────────────────────────

  if (!hydrated || isLoadingPoll) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-zinc-400">
          <Loader2 size={28} className="animate-spin text-blue-500" />
          <p className="text-sm font-medium">Loading poll…</p>
        </div>
      </div>
    )
  }

  // ── Login required state (verified poll) ─────────────────────────────────────

  if (authRequired) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-8 text-center shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mx-auto mb-5">
            <ShieldCheck size={30} />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Sign in required
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            This is a <strong className="text-slate-700 dark:text-zinc-200">verified</strong> poll.
            Please log in to your account to view and submit your vote.
          </p>
          <button
            type="button"
            onClick={handleGoToLogin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
          >
            <UserCheck size={16} />
            Log in to Vote
          </button>
        </div>
      </div>
    )
  }

  // ── Error / Invalid / Scheduled / Expired states ─────────────────────────────

  if (errorState || !poll) {
    const type = errorState?.type ?? 'error'
    const icon =
      type === 'scheduled' ? (
        <Clock size={28} />
      ) : type === 'expired' ? (
        <AlertCircle size={28} />
      ) : (
        <XCircle size={28} />
      )
    const iconBg =
      type === 'scheduled'
        ? 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
        : type === 'expired'
        ? 'bg-amber-500/10 text-amber-500'
        : 'bg-red-500/10 text-red-500'
    const heading =
      type === 'invalid'
        ? 'Invalid poll link'
        : type === 'notFound'
        ? 'Poll not found'
        : type === 'scheduled'
        ? "Poll hasn't started yet"
        : type === 'expired'
        ? 'Poll has expired'
        : 'Unable to load poll'

    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-8 text-center shadow-sm">
          <div className={`flex h-16 w-16 items-center justify-center rounded-3xl mx-auto mb-5 ${iconBg}`}>
            {icon}
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{heading}</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
            {errorState?.message || 'Something went wrong while fetching this poll.'}
          </p>
          {type === 'error' && (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          )}
        </div>
      </div>
    )
  }

  // ── Scheduled view (e.g., if creator opens their scheduled poll) ─────────────

  if (poll.status === 'scheduled') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 mx-auto mb-5">
            <Clock size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{poll.title}</h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mb-6">
            This poll hasn't started yet. It opens on{' '}
            <span className="font-semibold text-slate-700 dark:text-zinc-200">
              {new Date(poll.startsAt ?? poll.expiresAt).toLocaleString()}
            </span>
            .
          </p>
          {poll.startsAt && (
            <CountdownBlock
              expiresAt={poll.startsAt}
              label="until start"
              expiredMessage="Starting poll…"
            />
          )}
          <button
            type="button"
            onClick={() => setShowShare(true)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Share2 size={15} /> Share
          </button>
          <SharePanel url={pollUrl} show={showShare} onClose={() => setShowShare(false)} />
        </div>
      </div>
    )
  }

  const isPublished = Boolean(liveResults?.isPublished ?? poll.isPublished)
  const canViewResults = Boolean(liveResults?.canViewResults ?? isPublished)
  const totalVotersCount =
    liveResults?.totalVoters !== null && liveResults?.totalVoters !== undefined
      ? liveResults.totalVoters
      : null

  return (
    <>
      <SharePanel url={pollUrl} show={showShare} onClose={() => setShowShare(false)} />

      <div className="min-h-screen py-10 px-4">
        <div className="w-full max-w-2xl mx-auto space-y-6">
          {/* ── Poll header card ── */}
          <div className="rounded-3xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    !isExpiredOrClosed
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      !isExpiredOrClosed ? 'bg-green-500 animate-pulse' : 'bg-amber-500'
                    }`}
                  />
                  {!isExpiredOrClosed ? 'Live' : 'Closed'}
                </span>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                    poll.responseMode === 'verified'
                      ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                  }`}
                >
                  <ShieldCheck size={11} />
                  {poll.responseMode}
                </span>

                {totalVotersCount !== null && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                    <Vote size={11} />
                    {totalVotersCount.toLocaleString()} voters
                  </span>
                )}

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                  <BarChart3 size={11} />
                  {poll.questions.length} questions
                </span>
              </div>

              {/* Share & QR button */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowShare(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-700 transition cursor-pointer"
                  title="View QR Code"
                >
                  <QrCode size={13} />
                  <span>QR Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowShare(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  <Share2 size={13} />
                  <span>Share</span>
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
              {poll.title}
            </h1>

            <div className="rounded-xl border border-slate-100 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/50 px-4 py-3">
              <CountdownBlock expiresAt={poll.expiresAt} />
            </div>
          </div>

          {/* ── Results state after submission ── */}
          {submitted ? (
            <>
              <div
                className={`flex items-center gap-3 rounded-2xl border px-5 py-4 ${
                  alreadyVoted
                    ? 'border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/10'
                    : 'border-green-200 dark:border-green-500/30 bg-green-50 dark:bg-green-500/10'
                }`}
              >
                <CheckCircle2
                  size={22}
                  className={`shrink-0 ${
                    alreadyVoted
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-green-600 dark:text-green-400'
                  }`}
                />
                <div>
                  <p
                    className={`font-bold text-sm ${
                      alreadyVoted
                        ? 'text-blue-800 dark:text-blue-300'
                        : 'text-green-800 dark:text-green-300'
                    }`}
                  >
                    {alreadyVoted ? 'Already voted!' : 'Vote submitted!'}
                  </p>
                  <p
                    className={`text-xs mt-0.5 ${
                      alreadyVoted
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-green-700 dark:text-green-400'
                    }`}
                  >
                    {alreadyVoted
                      ? 'You have already submitted your response for this poll.'
                      : 'Thank you for participating.'}
                  </p>
                </div>
              </div>

              {isLoadingResults && !liveResults ? (
                <div className="rounded-2xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-8 flex flex-col items-center gap-3 text-slate-600 dark:text-zinc-400">
                  <Loader2 size={24} className="animate-spin text-blue-500" />
                  <p className="text-sm font-medium">Loading live results…</p>
                </div>
              ) : isPublished && canViewResults && liveResults && liveResults.questions.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <BarChart3 size={16} className="text-blue-500" />
                    Live Results
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live
                    </span>
                  </div>

                  {liveResults.questions.map((q, qIdx) => {
                    const qTotal =
                      q.totalVotes !== null
                        ? q.totalVotes
                        : q.options.reduce((s, o) => s + (o.voteCount ?? 0), 0)
                    const max = Math.max(0, ...q.options.map((o) => o.voteCount ?? 0))
                    const chosen = answers[q.questionId]

                    return (
                      <div
                        key={q.questionId}
                        className="rounded-2xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-5 shadow-sm"
                      >
                        <div className="flex items-start gap-2 mb-4">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                            {qIdx + 1}
                          </span>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                            {q.question}
                          </p>
                        </div>
                        <div className="space-y-2.5">
                          {q.options.map((opt) => (
                            <ResultBar
                              key={opt.optionId}
                              label={opt.option}
                              count={opt.voteCount ?? 0}
                              total={qTotal}
                              percentage={opt.percentage}
                              chosen={opt.optionId === chosen}
                              isWinner={(opt.voteCount ?? 0) === max && max > 0}
                            />
                          ))}
                        </div>
                        <p className="mt-3 text-right text-xs text-slate-400 dark:text-zinc-500">
                          {qTotal} total votes
                        </p>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-300/80 dark:border-zinc-800 bg-[#F4F7FB] dark:bg-zinc-900 p-8 text-center shadow-sm">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 mx-auto mb-4">
                    <Lock size={24} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    Results not published yet
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">
                    The poll creator hasn't published the results yet. Check back later or keep this
                    page open for live updates.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowShare(true)}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer"
                  >
                    <Share2 size={14} />
                    Share Poll
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              {isExpiredOrClosed && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                  <AlertCircle size={14} />
                  This poll is {poll.status === 'closed' ? 'closed' : 'expired'} — voting is no longer available.
                </div>
              )}

              {/* Progress indicator */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-zinc-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{
                      width: `${
                        poll.questions.length > 0
                          ? (Object.keys(answers).length / poll.questions.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500 dark:text-zinc-400 shrink-0 tabular-nums">
                  {Object.keys(answers).length}/{poll.questions.length} answered
                </span>
              </div>

              {/* Questions */}
              <div className="space-y-4">
                {poll.questions.map((q, qIdx) => {
                  const chosen = answers[q.questionId]
                  const answered = Boolean(chosen)

                  return (
                    <div
                      key={q.questionId}
                      className={`rounded-2xl border bg-[#F4F7FB] dark:bg-zinc-900 p-5 shadow-sm transition-all ${
                        answered
                          ? 'border-blue-300 dark:border-blue-500/40'
                          : 'border-slate-200 dark:border-zinc-800'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 mb-4">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold mt-0.5 ${
                            answered
                              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                              : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                          }`}
                        >
                          {answered ? <CheckCircle2 size={13} /> : qIdx + 1}
                        </span>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug flex-1">
                          {q.question}
                        </p>
                      </div>

                      <div className="space-y-2.5 pl-8">
                        {q.options.map((opt, oIdx) => {
                          const isChosen = chosen === opt.optionId
                          const disabled = isExpiredOrClosed || submitting

                          return (
                            <button
                              key={opt.optionId}
                              type="button"
                              disabled={disabled}
                              onClick={() => choose(q.questionId, opt.optionId)}
                              className={`
                                w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left
                                transition-all duration-150 group
                                ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-blue-400 dark:hover:border-blue-500'}
                                ${
                                  isChosen
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                                    : 'border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-500/5'
                                }
                              `}
                            >
                              <div
                                className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-full border-2 transition-colors ${
                                  isChosen
                                    ? 'border-blue-500 bg-blue-500'
                                    : 'border-slate-300 dark:border-zinc-600 group-hover:border-blue-400'
                                }`}
                              >
                                {isChosen && <div className="w-2 h-2 rounded-full bg-white" />}
                              </div>

                              <span
                                className={`shrink-0 flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold ${
                                  isChosen
                                    ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                    : 'bg-slate-200 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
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
                                {opt.option}
                              </span>

                              {isChosen && (
                                <CheckCircle2 size={16} className="shrink-0 text-blue-500" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              {!isExpiredOrClosed && (
                <button
                  type="button"
                  disabled={!allAnswered || submitting}
                  onClick={submit}
                  className={`
                    w-full flex items-center justify-center gap-2
                    py-3.5 rounded-2xl text-sm font-bold shadow transition-all
                    ${
                      allAnswered && !submitting
                        ? 'bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white cursor-pointer'
                        : 'bg-slate-200 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 cursor-not-allowed'
                    }
                  `}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Vote size={16} />
                      Submit Vote
                      {!allAnswered && (
                        <span className="ml-1 text-xs font-normal opacity-70">
                          ({poll.questions.length - Object.keys(answers).length} left)
                        </span>
                      )}
                      {allAnswered && <ChevronRight size={16} />}
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
