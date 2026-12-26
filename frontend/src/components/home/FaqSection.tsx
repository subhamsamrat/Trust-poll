import { Plus } from 'lucide-react'

interface FaqItem {
  question: string
  answer: string
}

const FAQS: FaqItem[] = [
  {
    question: 'What is the difference between Verified and Anonymous polls?',
    answer:
      'Verified polls require voters to sign in to their TrustPoll account before voting, making them ideal for teams, classrooms, and accountable decisions. Anonymous polls let anyone open the shared link and vote immediately while still protecting against duplicate submissions via a secure visitor session.',
  },
  {
    question: 'How many polls, questions, and options can I create?',
    answer:
      'Each account can keep up to 5 active or saved polls at a time. Every poll can contain up to 5 questions, and each question can have between 2 and 5 options. Deleting an older poll frees up space to create a new one.',
  },
  {
    question: 'Can I schedule a poll to start later and edit it beforehand?',
    answer:
      'Yes. Set an optional Start time and a required Expiry time when creating a poll. While the poll is scheduled, you can freely edit, add, or remove questions and options from your dashboard. Any visitor waiting on the countdown screen sees the questions automatically as soon as the poll opens.',
  },
  {
    question: 'Do voters see results immediately after voting?',
    answer:
      'That is completely up to you. Turn on the Published toggle when creating or viewing a poll and voters will see live vote counts and percentages update in real time right after they submit. When Published is off, only you can view the results on your dashboard until you decide to share them.',
  },
  {
    question: 'Can the same person vote more than once?',
    answer:
      'No. TrustPoll enforces one submission per poll for each participant — checked against the authenticated user ID for verified polls and the visitor cookie session for anonymous polls.',
  },
  {
    question: 'How do I share my poll with others?',
    answer:
      'Click the Share icon on any poll in your dashboard (or on the voting page) to copy the direct link in one click, display a scannable QR code for in-person events, or use your device’s native share sheet.',
  },
]

export function FaqSection() {
  return (
    <section
      id="faq"
      className="relative w-full py-14 sm:py-20"
      aria-labelledby="faq-heading"
    >
      {/* Top gradient divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-400/50 to-transparent dark:via-zinc-700/80"
      />

      {/* Section Header */}
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">

        <h2
          id="faq-heading"
          className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Frequently asked{' '}
          <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-300">
            questions
          </span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
          Quick answers about voting modes, limits, scheduling, live results, and sharing.
        </p>
      </div>

      {/* Native Accessible Accordion */}
      <div className="mx-auto max-w-3xl divide-y divide-slate-300/70 border-y border-slate-300/70 dark:divide-zinc-800 dark:border-zinc-800">
        {FAQS.map((item, idx) => (
          <details
            key={item.question}
            name="trustpoll-faq"
            open={idx === 0}
            className="group"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:py-6 dark:hover:text-blue-400 dark:focus-visible:ring-offset-black [&::-webkit-details-marker]:hidden">
              <span className="text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-600 sm:text-base dark:text-white dark:group-hover:text-blue-400">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300/80 bg-[#F4F7FB] text-slate-600 transition-all duration-200 group-open:rotate-45 group-open:border-blue-500 group-open:bg-blue-600 group-open:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <Plus size={15} />
              </span>
            </summary>

            <div className="pb-6 pr-10 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
