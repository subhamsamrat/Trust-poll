import { useEffect, useId, useRef, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { X, Plus, Trash2, ChevronDown, ListChecks, Loader2, Info, AlertCircle } from 'lucide-react'
import { toast } from '@heroui/react'
import { useCreatePollApi } from '#/hooks/dashboard.hook'

// ─── Types ────────────────────────────────────────────────────────────────────

interface OptionField {
  text: string
}

interface QuestionField {
  question: string
  options: OptionField[]
}

interface CreatePollFormValues {
  title: string
  isActive: boolean
  responseMode: 'verified' | 'anonymous'
  startsAt: string
  expiresAt: string
  isPublished: boolean
  questions: QuestionField[]
}

interface CreatePollProps {
  isOpen: boolean
  onClose: () => void
  creatorId: string
  pollCount?: number
}

// ─── Limits ───────────────────────────────────────────────────────────────────

const MAX_POLLS = 5
const MAX_QUESTIONS = 5
const MAX_OPTIONS = 5

// ─── Helper ───────────────────────────────────────────────────────────────────

const toLocalDatetimeValue = (date: Date) => {
  // Produces "YYYY-MM-DDTHH:MM" suitable for <input type="datetime-local">
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// ─── Component ────────────────────────────────────────────────────────────────

const CreatePoll = ({ isOpen, onClose, creatorId, pollCount = 0 }: CreatePollProps) => {
  const hasReachedPollLimit = pollCount >= MAX_POLLS
  const now = new Date()
  const defaultExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // +7 days

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreatePollFormValues>({
    defaultValues: {
      title: '',
      isActive: true,
      responseMode: 'verified',
      startsAt: '',
      expiresAt: toLocalDatetimeValue(defaultExpiry),
      isPublished: false,
      questions: [
        {
          question: '',
          options: [{ text: '' }, { text: '' }],
        },
      ],
    },
  })

  const {
    fields: questionFields,
    append: appendQuestion,
    remove: removeQuestion,
  } = useFieldArray({ control, name: 'questions' })

  const createPollApi = useCreatePollApi()
  const isLoading = isSubmitting || createPollApi.isPending

  const publishedInfoId = useId()
  const infoTriggerRef = useRef<HTMLButtonElement>(null)
  const infoPopoverRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const [isInfoOpen, setIsInfoOpen] = useState(false)

  const clearInfoCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const hasNativeInterestFor = () =>
    typeof HTMLButtonElement !== 'undefined' && 'interestForElement' in HTMLButtonElement.prototype

  const positionInfoFallback = () => {
    const triggerEl = infoTriggerRef.current
    const popoverEl = infoPopoverRef.current
    if (!triggerEl || !popoverEl) return
    if (typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-start')) return

    const triggerRect = triggerEl.getBoundingClientRect()
    const tipRect = popoverEl.getBoundingClientRect()
    const gap = 8
    let top = triggerRect.top - tipRect.height - gap
    if (top < 8) top = triggerRect.bottom + gap
    const left = Math.min(
      Math.max(8, triggerRect.left + triggerRect.width / 2 - tipRect.width / 2),
      window.innerWidth - tipRect.width - 8,
    )
    popoverEl.style.inset = 'auto'
    popoverEl.style.margin = '0'
    popoverEl.style.top = `${Math.round(top)}px`
    popoverEl.style.left = `${Math.round(left)}px`
  }

  const clearInfoFallbackPosition = () => {
    const popoverEl = infoPopoverRef.current
    if (!popoverEl) return
    popoverEl.style.inset = ''
    popoverEl.style.margin = ''
    popoverEl.style.top = ''
    popoverEl.style.left = ''
  }

  const openInfoPopover = () => {
    if (hasNativeInterestFor()) return
    clearInfoCloseTimer()
    const popoverEl = infoPopoverRef.current
    const triggerEl = infoTriggerRef.current
    if (!popoverEl || typeof popoverEl.showPopover !== 'function') return
    try {
      if (popoverEl.matches(':popover-open')) return
      popoverEl.showPopover(triggerEl ? { source: triggerEl } : undefined)
      positionInfoFallback()
    } catch {
      try {
        popoverEl.showPopover()
        positionInfoFallback()
      } catch {
        // Ignore if popover cannot be shown
      }
    }
  }

  const scheduleCloseInfoPopover = () => {
    if (hasNativeInterestFor()) return
    clearInfoCloseTimer()
    closeTimerRef.current = window.setTimeout(() => {
      const popoverEl = infoPopoverRef.current
      if (popoverEl && typeof popoverEl.hidePopover === 'function') {
        try {
          if (popoverEl.matches(':popover-open')) popoverEl.hidePopover()
        } catch {
          // Ignore if already closed
        }
      }
      closeTimerRef.current = null
    }, 150)
  }

  // Sync aria-expanded, handle popover="hint" fallback, and fallback positioning
  useEffect(() => {
    if (!isOpen) {
      setIsInfoOpen(false)
      return () => {
        clearInfoCloseTimer()
      }
    }

    const popoverEl = infoPopoverRef.current
    if (!popoverEl) return

    const probe = document.createElement('div')
    probe.popover = 'hint'
    const hintSupported = probe.popover === 'hint'

    const handleBeforeToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent
      if (!hintSupported && toggleEvent.newState === 'open') {
        popoverEl.popover = 'auto'
      }
    }

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent
      const open = toggleEvent.newState === 'open'
      setIsInfoOpen(open)
      if (open) {
        positionInfoFallback()
      } else {
        clearInfoFallbackPosition()
      }
    }

    const handleReposition = () => {
      try {
        if (popoverEl.matches(':popover-open')) positionInfoFallback()
      } catch {
        // Ignore if :popover-open is unsupported
      }
    }

    popoverEl.addEventListener('beforetoggle', handleBeforeToggle, true)
    popoverEl.addEventListener('toggle', handleToggle)
    window.addEventListener('resize', handleReposition)
    document.addEventListener('scroll', handleReposition, true)

    return () => {
      clearInfoCloseTimer()
      popoverEl.removeEventListener('beforetoggle', handleBeforeToggle, true)
      popoverEl.removeEventListener('toggle', handleToggle)
      window.removeEventListener('resize', handleReposition)
      document.removeEventListener('scroll', handleReposition, true)
    }
  }, [isOpen])

  // Trap keyboard / close on Escape (dismiss tooltip first if open)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        const popoverEl = infoPopoverRef.current
        if (popoverEl && typeof popoverEl.hidePopover === 'function') {
          try {
            if (popoverEl.matches(':popover-open')) {
              popoverEl.hidePopover()
              return
            }
          } catch {
            // Ignore if :popover-open is unsupported
          }
        }
        onClose()
      }
    }
    if (isOpen) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, isLoading, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const onSubmit = async (data: CreatePollFormValues) => {
    if (hasReachedPollLimit) {
      toast.warning(`You have reached the maximum limit of ${MAX_POLLS} polls. Delete an existing poll to create a new one.`)
      return
    }
    if (data.questions.length > MAX_QUESTIONS) {
      toast.warning(`A poll can have a maximum of ${MAX_QUESTIONS} questions.`)
      return
    }
    if (data.questions.some((q) => q.options.length > MAX_OPTIONS)) {
      toast.warning(`Each question can have a maximum of ${MAX_OPTIONS} options.`)
      return
    }

    console.log("raw Data=",data);
    
    const payload = {
      title: data.title,
      creatorId,
      isActive: data.isActive,
      responseMode: data.responseMode,
      ...(data.startsAt ? { startsAt: new Date(data.startsAt).toISOString() } : {}),
      expiresAt: new Date(data.expiresAt).toISOString(),
      isPublished: data.isPublished,  
      questions: data.questions.map((q) => ({
        question: q.question,
        options: q.options.map((o) => ({ text: o.text })),
      })),
    }
    try {
      console.log("payload=",payload);
      
      const res = await createPollApi.mutateAsync(payload)
      
      reset()
      onClose()
      toast.success(res?.message ? res.message : 'Poll created Successfully')
    } catch {
      
    }
  }

  if (!isOpen) return null

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget && !isLoading) onClose() }}
    >
      {/* Blurred semi-transparent backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />

      {/* Modal panel */}
      <div
        className="
          relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto
          rounded-3xl border border-slate-200/60 dark:border-white/10
          bg-[#F4F7FB]/90 dark:bg-zinc-900/80
          backdrop-blur-xl shadow-2xl
          p-6 sm:p-8
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-500">
              <ListChecks size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create New Poll</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Fill in the details below</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-500 dark:text-zinc-400 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {hasReachedPollLimit && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-300">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-500" />
              <span>
                You have reached the maximum limit of <strong>{MAX_POLLS} polls</strong>. Please delete an existing poll before creating a new one.
              </span>
            </div>
          )}

          {/* ── Title ── */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              Poll Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter poll title"
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 1, message: 'Title cannot be empty' },
                maxLength: { value: 255, message: 'Title must be at most 255 characters' },
              })}
              className="
                w-full px-4 py-2.5 text-sm rounded-xl
                border border-slate-200 dark:border-zinc-700
                bg-slate-50 dark:bg-zinc-800/80
                text-slate-900 dark:text-white
                placeholder-slate-400 dark:placeholder-zinc-500
                focus:outline-none focus:ring-2 focus:ring-blue-500 transition
              "
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
            )}
          </div>

          {/* ── Response Mode ── */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              Response Mode
            </label>
            <div className="relative">
              <select
                {...register('responseMode')}
                className="
                  w-full appearance-none px-4 py-2.5 pr-10 text-sm rounded-xl
                  border border-slate-200 dark:border-zinc-700
                  bg-slate-50 dark:bg-zinc-800/80
                  text-slate-900 dark:text-white
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer
                "
              >
                <option value="verified">Verified</option>
                <option value="anonymous">Anonymous</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
            </div>
          </div>

          {/* ── Dates row ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Starts At (optional) */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Starts At <span className="text-slate-400 dark:text-zinc-500 font-normal text-xs">(optional)</span>
              </label>
              <input
                type="datetime-local"
                {...register('startsAt', {
                  validate: (v) => {
                    if (!v) return true
                    if (new Date(v) < new Date()) return 'Start date cannot be in the past'
                    return true
                  },
                })}
                className="
                  w-full px-4 py-2.5 text-sm rounded-xl
                  border border-slate-200 dark:border-zinc-700
                  bg-slate-50 dark:bg-zinc-800/80
                  text-slate-900 dark:text-white
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                "
              />
              {errors.startsAt && (
                <p className="mt-1 text-xs text-red-500">{errors.startsAt.message}</p>
              )}
            </div>

            {/* Expires At */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                Expires At <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                {...register('expiresAt', {
                  required: 'Expiry date is required',
                  validate: (v, formValues) => {
                    if (new Date(v) < new Date()) return 'Expiry date cannot be in the past'
                    if (formValues.startsAt && new Date(v) <= new Date(formValues.startsAt))
                      return 'Expiry must be after start date'
                    return true
                  },
                })}
                className="
                  w-full px-4 py-2.5 text-sm rounded-xl
                  border border-slate-200 dark:border-zinc-700
                  bg-slate-50 dark:bg-zinc-800/80
                  text-slate-900 dark:text-white
                  focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                "
              />
              {errors.expiresAt && (
                <p className="mt-1 text-xs text-red-500">{errors.expiresAt.message}</p>
              )}
            </div>
          </div>

          {/* ── Toggles row ── */}
          <div className="flex flex-wrap gap-6">
            {/* isActive toggle */}
            {/* <label className="flex items-center gap-2.5 cursor-pointer group select-none">
              <div className="relative">
                <input type="checkbox" {...register('isActive')} className="sr-only peer" />
                <div className="w-10 h-6 rounded-full bg-slate-200 dark:bg-zinc-700 peer-checked:bg-blue-600 transition-colors" />
                <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">Active</span>
            </label> */}

            {/* isPublished toggle */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2.5 cursor-pointer group select-none">
                <div className="relative">
                  <input type="checkbox" {...register('isPublished')} className="sr-only peer" />
                  <div className="w-10 h-6 rounded-full bg-slate-200 dark:bg-zinc-700 peer-checked:bg-blue-600 transition-colors" />
                  <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
                </div>
                <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">Published</span>
              </label>

              <button
                ref={infoTriggerRef}
                type="button"
                aria-label="More about Published"
                aria-expanded={isInfoOpen}
                popoverTarget={publishedInfoId}
                popoverTargetAction="show"
                onMouseEnter={openInfoPopover}
                onMouseLeave={scheduleCloseInfoPopover}
                onFocus={openInfoPopover}
                onBlur={scheduleCloseInfoPopover}
                {...({ interestfor: publishedInfoId } as Record<string, string>)}
                className="poll-info-trigger inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-400 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition cursor-pointer"
              >
                <Info size={14} aria-hidden="true" />
              </button>
              <div
                ref={infoPopoverRef}
                id={publishedInfoId}
                role="tooltip"
                popover="hint"
                onMouseEnter={clearInfoCloseTimer}
                onMouseLeave={scheduleCloseInfoPopover}
                className="poll-info-tooltip w-max max-w-[240px] rounded-xl border border-slate-300 dark:border-zinc-700 bg-[#F4F7FB] dark:bg-zinc-900 px-3 py-2 text-xs font-medium leading-relaxed text-slate-700 dark:text-zinc-200 shadow-lg"
              >
                When Published is turned on, users can receive instant live results after submitting their vote.
              </div>
            </div>
          </div>

          {/* ── Questions ── */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Questions <span className="text-red-500">*</span>
                <span className="ml-2 text-xs font-normal text-slate-400 dark:text-zinc-500">
                  ({questionFields.length}/{MAX_QUESTIONS})
                </span>
              </label>
              {questionFields.length < MAX_QUESTIONS ? (
                <button
                  type="button"
                  onClick={() => appendQuestion({ question: '', options: [{ text: '' }, { text: '' }] })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  Add Question
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                  <AlertCircle size={13} />
                  Max {MAX_QUESTIONS} questions reached
                </span>
              )}
            </div>

            <div className="space-y-4">
              {questionFields.map((qField, qIndex) => (
                <QuestionBlock
                  key={qField.id}
                  qIndex={qIndex}
                  control={control}
                  register={register}
                  errors={errors}
                  canRemove={questionFields.length > 1}
                  onRemove={() => removeQuestion(qIndex)}
                />
              ))}
            </div>
          </div>

          {/* ── Footer Actions ── */}
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || hasReachedPollLimit}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-sm transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Creating…</span>
                </>
              ) : (
                'Create Poll'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── QuestionBlock sub-component ─────────────────────────────────────────────

interface QuestionBlockProps {
  qIndex: number
  control: ReturnType<typeof useForm<CreatePollFormValues>>['control']
  register: ReturnType<typeof useForm<CreatePollFormValues>>['register']
  errors: ReturnType<typeof useForm<CreatePollFormValues>>['formState']['errors']
  canRemove: boolean
  onRemove: () => void
}

const QuestionBlock = ({ qIndex, control, register, errors, canRemove, onRemove }: QuestionBlockProps) => {
  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({ control, name: `questions.${qIndex}.options` })

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-800/40 p-4">
      {/* Question header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
          Question {qIndex + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition cursor-pointer"
          >
            <Trash2 size={13} />
            Remove
          </button>
        )}
      </div>

      {/* Question text input */}
      <input
        type="text"
        placeholder="Enter your question…"
        {...register(`questions.${qIndex}.question`, {
          required: 'Question text is required',
          minLength: { value: 1, message: 'Question cannot be empty' },
          maxLength: { value: 255, message: 'Question must be at most 255 characters' },
        })}
        className="
          w-full px-3.5 py-2.5 text-sm rounded-xl mb-3
          border border-slate-300 dark:border-zinc-700
          bg-[#F8FAFD] dark:bg-zinc-900/60
          text-slate-900 dark:text-white
          placeholder-slate-400 dark:placeholder-zinc-500
          focus:outline-none focus:ring-2 focus:ring-blue-500 transition
        "
      />
      {errors.questions?.[qIndex]?.question && (
        <p className="mb-2 text-xs text-red-500">{errors.questions[qIndex]?.question?.message}</p>
      )}

      {/* Options */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
          Options <span className="font-normal">({optionFields.length}/{MAX_OPTIONS})</span>
        </p>

        {optionFields.map((oField, oIndex) => (
          <div key={oField.id} className="flex items-center gap-2">
            <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 dark:bg-zinc-700 text-[10px] font-bold text-slate-600 dark:text-zinc-300">
              {oIndex + 1}
            </span>
            <input
              type="text"
              placeholder={`Option ${oIndex + 1}`}
              {...register(`questions.${qIndex}.options.${oIndex}.text`, {
                required: 'Option text is required',
                minLength: { value: 1, message: 'Cannot be empty' },
                maxLength: { value: 255, message: 'At most 255 characters' },
              })}
              className="
                flex-1 px-3 py-2 text-sm rounded-xl
                border border-slate-300 dark:border-zinc-700
                bg-[#F8FAFD] dark:bg-zinc-900/60
                text-slate-900 dark:text-white
                placeholder-slate-400 dark:placeholder-zinc-500
                focus:outline-none focus:ring-2 focus:ring-blue-500 transition
              "
            />
            {optionFields.length > 2 && (
              <button
                type="button"
                onClick={() => removeOption(oIndex)}
                className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition cursor-pointer"
                aria-label="Remove option"
              >
                <X size={13} />
              </button>
            )}
          </div>
        ))}

        {/* Option error */}
        {errors.questions?.[qIndex]?.options && (
          <p className="text-xs text-red-500">All option fields are required</p>
        )}

        {optionFields.length < MAX_OPTIONS ? (
          <button
            type="button"
            onClick={() => appendOption({ text: '' })}
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
          >
            <Plus size={13} />
            Add Option
          </button>
        ) : (
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
            <AlertCircle size={12} />
            Maximum {MAX_OPTIONS} options reached
          </p>
        )}
      </div>
    </div>
  )
}

export default CreatePoll
