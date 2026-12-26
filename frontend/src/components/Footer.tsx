import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, ExternalLink, Share2 } from 'lucide-react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { toast } from '@heroui/react'
import logoDark from '../assets/logo_dark.svg'
import logoLight from '../assets/logo_light.svg'
import { useTheme } from '../lib/ThemeContext'

const COMPANY_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '#privacy-policy' },
  { label: 'Terms', href: '#terms' },
]

const SOCIAL_LINKS = [
  { label: 'GitHub', href: '#github', icon: FaGithub },
  { label: 'LinkedIn', href: '#linkedin', icon: FaLinkedin },
]

export default function Footer() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [copied, setCopied] = useState(false)
  const year = new Date().getFullYear()

  useEffect(() => {
    setMounted(true)
  }, [])

  const logo = mounted && resolvedTheme === 'dark' ? logoDark : logoLight

  const handleShareApp = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://trustpoll.app'
    const shareData = {
      title: 'TrustPoll — Transparent & Verifiable Polling',
      text: 'Create, share, and vote on real-time polls with TrustPoll!',
      url: shareUrl,
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData)
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        toast.success('Application link copied to clipboard!')
        window.setTimeout(() => setCopied(false), 2000)
      } catch {
        toast.danger('Could not copy link. Please copy the URL from your browser.')
      }
    }
  }

  return (
    <footer className="mt-auto border-t border-slate-300/80 bg-[#F4F7FB]/70 px-4 py-12 text-slate-600 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Left: Logo, Application Name & Share */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 no-underline transition-opacity hover:opacity-90"
              aria-label="TrustPoll Home"
            >
              <img
                src={logo}
                alt="TrustPoll Logo"
                className="h-8 w-auto object-contain"
              />
              <span className="sr-only">TrustPoll</span>
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              TrustPoll — Create verified or anonymous polls in seconds, share with one click, and watch live results update across every device.
            </p>

            {/* Functional Share Via button */}
            <div className="mt-5">
              <button
                type="button"
                onClick={handleShareApp}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300/90 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60 hover:text-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500/50 dark:hover:text-blue-400"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-500" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} className="text-blue-600 dark:text-blue-400" />
                    <span>Share via…</span>
                    <ExternalLink size={12} className="opacity-60" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Dummy Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {/* Company */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Company
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={(e) => e.preventDefault()}
                      className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Legal
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                {LEGAL_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={(e) => e.preventDefault()}
                      className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Connect */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Connect
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      onClick={(e) => e.preventDefault()}
                      className="inline-flex items-center gap-2 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <Icon size={15} />
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-300/70 pt-6 text-xs text-slate-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-500">
          <p>© {year} TrustPoll. All rights reserved.</p>
          <p>Built for transparent, real-time polling.</p>
        </div>
      </div>
    </footer>
  )
}
