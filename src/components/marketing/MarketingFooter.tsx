import Link from 'next/link';
import Image from 'next/image';
import { ArrowUp } from 'lucide-react';

export default function MarketingFooter() {
  return (
    <footer className="bg-[#090A0F] py-12 text-zinc-300 md:py-16">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              aria-label="KeepCoding home"
            >
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg">
                <Image
                  src="/logo2nd.png"
                  alt="KeepCoding logo"
                  width={32}
                  height={32}
                  loading="eager"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-base font-semibold tracking-tight text-[#F4F4F5]">
                KeepCoding
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              Deliberate, hands-on coding practice. Keep your problem-solving reflexes sharp by writing code by hand in an isolated workspace.
            </p>
          </div>

          <div className="space-y-3">
            <span className="block font-mono text-xs uppercase tracking-wider text-zinc-300">
              Platform
            </span>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <a href="#live-workbench" className="transition-colors hover:text-[#88BDA4]">
                  Live Drill
                </a>
              </li>
              <li>
                <a href="#practice-modes" className="transition-colors hover:text-[#88BDA4]">
                  Workflows &amp; MCP
                </a>
              </li>
              <li>
                <a href="#tracks" className="transition-colors hover:text-[#88BDA4]">
                  10 Tracks
                </a>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#88BDA4]">
                  About KeepCoding
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-[#88BDA4]">
                  Privacy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="block font-mono text-xs uppercase tracking-wider text-zinc-300">
              Start Practicing
            </span>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link href="/challenges" className="transition-colors hover:text-[#88BDA4]">
                  Challenge Library
                </Link>
              </li>
              <li>
                <Link href="/prompt" className="transition-colors hover:text-[#88BDA4]">
                  Prompt Wizard
                </Link>
              </li>
              <li>
                <Link href="/challenges/create" className="transition-colors hover:text-[#88BDA4]">
                  Challenge Creator
                </Link>
              </li>
              <li>
                <Link href="/settings/agents" className="transition-colors hover:text-[#88BDA4]">
                  MCP Agent Keys
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-[#88BDA4]">
                  Log in / Sign up
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 font-mono text-xs text-zinc-400 sm:flex-row sm:items-center">
          <span>&copy; 2026 KeepCoding. Built for hands-on developers.</span>

          <a
            href="#top"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded px-1 py-0.5 text-zinc-300 transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <span>Back to top</span>
            <ArrowUp size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
