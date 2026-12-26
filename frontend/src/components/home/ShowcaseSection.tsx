import { useEffect, useState } from 'react'
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Image as ImageIcon,
  LayoutDashboard,
  Maximize2,
  Radio,
  X,
} from 'lucide-react'
import dashboardLiveImg from '#/assets/screenshots/dashboard-live.png'
import allPollsImg from '#/assets/screenshots/all-polls.png'
import pollOverviewImg from '#/assets/screenshots/poll-overview.png'
import pollResultsImg from '#/assets/screenshots/poll-results.png'

interface ScreenshotItem {
  id: string
  tab: string
  title: string
  description: string
  image: string
  alt: string
  icon: typeof LayoutDashboard
  highlights: string[]
}

const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'dashboard',
    tab: 'Live Dashboard',
    title: 'Real-Time Creator Dashboard',
    description:
      'See total polls, active sessions, total voters, and published status at a glance alongside interactive Visitors vs. Voters and Top Performing Polls charts.',
    image: dashboardLiveImg,
    alt: 'TrustPoll live dashboard showing KPI cards, Voting Activity chart, and Top Performing Polls chart',
    icon: LayoutDashboard,
    highlights: [
      'Live KPI cards synced via WebSockets',
      'Visitors vs. Voters bar chart',
      'Top Performing Polls ranking',
    ],
  },
  {
    id: 'all-polls',
    tab: 'All Polls',
    title: 'Manage Every Poll in One Place',
    description:
      'Filter by Active, Scheduled, or Closed status, search instantly by title, check voting mode, share with one click, and jump straight into analytics.',
    image: allPollsImg,
    alt: 'TrustPoll All Polls table showing search bar, status filters, voting mode, share buttons, and view actions',
    icon: ClipboardList,
    highlights: [
      'Instant search & status filter tabs',
      'Verified & Anonymous badges',
      'One-click Share & View actions',
    ],
  },
  {
    id: 'overview',
    tab: 'Poll Overview',
    title: 'Deep Poll Analytics & Metadata',
    description:
      'Inspect every poll’s live visitor count, unique voters, submission rate, schedule timestamps, and publishing controls inside a clean modal view.',
    image: pollOverviewImg,
    alt: 'TrustPoll poll overview modal showing visitors, voters, submit rate, questions count, and schedule metadata',
    icon: BarChart3,
    highlights: [
      'Live Visitors, Voters & Submit Rate',
      'Start, Expiry & Created timestamps',
      'Publish results & delete controls',
    ],
  },
  {
    id: 'results',
    tab: 'Live Results',
    title: 'Question-by-Question Live Results',
    description:
      'Watch participation conversion and per-option vote bars update the moment ballots arrive — complete with percentages and leading option highlights.',
    image: pollResultsImg,
    alt: 'TrustPoll live results tab showing participation progress bar and vote percentages per option',
    icon: Radio,
    highlights: [
      'Overall participation conversion bar',
      'Per-question total vote counts',
      'Real-time percentage bars with leader stars',
    ],
  },
]

export function ShowcaseSection() {
  const [activeId, setActiveId] = useState<string>(SCREENSHOTS[0].id)
  const [lightboxItem, setLightboxItem] = useState<ScreenshotItem | null>(null)

  const active = SCREENSHOTS.find((s) => s.id === activeId) ?? SCREENSHOTS[0]

  useEffect(() => {
    if (!lightboxItem) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxItem])

  return (
    <section
      id="preview"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="showcase-heading"
    >
      {/* Top gradient divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />

      {/* Section Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          <ImageIcon size={14} />
          <span>Inside TrustPoll</span>
        </div>

        <h2
          id="showcase-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Built with a{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            clean, real-time interface
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          Take a closer look at the actual TrustPoll dashboard, poll manager, analytics modal, and live results view.
        </p>
      </div>

      {/* Interactive Tabs */}
      <div
        role="tablist"
        aria-label="TrustPoll screenshots"
        className="mb-6 flex flex-wrap items-center justify-center gap-2"
      >
        {SCREENSHOTS.map((item) => {
          const Icon = item.icon
          const isActive = item.id === active.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(item.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                isActive
                  ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'border-slate-300/80 bg-[#F4F7FB] text-slate-700 hover:border-blue-400/60 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-500/40 dark:hover:text-blue-400'
              }`}
            >
              <Icon size={15} />
              <span>{item.tab}</span>
            </button>
          )
        })}
      </div>

      {/* Featured Screenshot Frame */}
      <div className="relative">
        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -bottom-4 top-8 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-blue-500/15 via-purple-500/10 to-emerald-500/10 blur-2xl"
        />

        <div className="overflow-hidden rounded-[1.75rem] border border-slate-300/90 bg-[#0A0A0D] shadow-2xl dark:border-zinc-800">
          {/* Image stage (uniform dark canvas so dark-mode captures integrate cleanly in both themes) */}
          <button
            type="button"
            onClick={() => setLightboxItem(active)}
            aria-label={`Open full preview of ${active.title}`}
            className="group relative flex aspect-[16/9] w-full cursor-zoom-in items-center justify-center overflow-hidden bg-gradient-to-b from-[#0E1015] to-[#08090C] p-3 sm:p-5"
          >
            <img
              key={active.id}
              src={active.image}
              alt={active.alt}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-[1.015]"
            />

            <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-white opacity-90 backdrop-blur-md transition group-hover:opacity-100">
              <Maximize2 size={12} />
              Click to expand
            </span>
          </button>

          {/* Caption & Highlights Bar */}
          <div className="flex flex-col gap-4 border-t border-white/10 bg-[#111318] px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h3 className="text-base font-bold text-white sm:text-lg">{active.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {active.description}
              </p>
            </div>

            <ul className="flex flex-col gap-1.5 text-xs font-medium text-zinc-300 lg:shrink-0">
              {active.highlights.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {SCREENSHOTS.map((item) => {
          const isActive = item.id === active.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              aria-label={`View ${item.tab} screenshot`}
              className={`group cursor-pointer overflow-hidden rounded-2xl border bg-[#0E1015] p-1.5 text-left transition-all duration-200 ${
                isActive
                  ? 'border-blue-500 shadow-lg shadow-blue-500/20 ring-2 ring-blue-500/30'
                  : 'border-slate-300/70 opacity-75 hover:opacity-100 dark:border-zinc-800'
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-black">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p
                className={`mt-2 px-1 pb-0.5 text-[11px] font-bold ${
                  isActive ? 'text-blue-400' : 'text-zinc-300'
                }`}
              >
                {item.tab}
              </p>
            </button>
          )
        })}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
        >
          <div className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0A0A0D] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{lightboxItem.title}</p>
                <p className="truncate text-xs text-zinc-400">{lightboxItem.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-zinc-200 transition hover:bg-white/20"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#060709] p-3 sm:p-5">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                className="max-h-[78vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
