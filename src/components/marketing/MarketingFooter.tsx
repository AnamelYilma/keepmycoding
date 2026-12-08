import Link from 'next/link';
import Image from 'next/image';
import { ArrowUp } from 'lucide-react';

export default function MarketingFooter() {
  return (
    <footer className="bg-[#090A0F] py-8 text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            aria-label="KeepCoding home"
          >
            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg">
              <Image
                src="/logo2nd.png"
                alt="KeepCoding logo"
                width={28}
                height={28}
                loading="eager"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-sm font-semibold tracking-tight text-[#F4F4F5]">
              KeepCoding
            </span>
          </Link>
          <span className="font-mono text-xs text-zinc-400">&copy; 2026</span>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs" aria-label="Footer navigation">
          <Link href="/challenges" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            Challenges
          </Link>
          <Link href="/prompt" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            Prompt
          </Link>
          <Link href="/settings/agents" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            MCP
          </Link>
          <Link href="/about" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            About
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            Privacy
          </Link>
          <Link href="/login" className="transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]">
            Log in
          </Link>
          <a
            href="#top"
            className="inline-flex items-center gap-1 text-zinc-300 transition-colors hover:text-[#88BDA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
          >
            <span>Top</span>
            <ArrowUp size={12} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
