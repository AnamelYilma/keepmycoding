import Link from 'next/link';
import { ArrowRight, CheckCircle2, Code2, Terminal } from 'lucide-react';

export default function DeliberatePracticeCTA() {
  return (
    <section className="border-b border-white/[0.08] bg-[#090A0F] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="space-y-6 rounded-2xl border border-[#88BDA4]/30 bg-[#11131A] p-6 text-center sm:p-10">
          <div className="mx-auto max-w-xl space-y-2.5">
            <span className="block font-mono text-xs uppercase tracking-wider text-[#88BDA4]">
              05 // START YOUR DAILY REP
            </span>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
              Do one deliberate rep today.
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-zinc-300">
              Create a free account to open the Studio, save private challenges, invite friends, and connect your MCP agent key.
            </p>
          </div>

          <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className="btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]"
            >
              <span>Create Free Account</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              href="/prompt"
              className="btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              <span>Open Prompt Wizard</span>
            </Link>
            <Link
              href="/challenges"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/[0.12] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-[#88BDA4]/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
            >
              <span>Browse 60 Drills</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 border-t border-white/[0.08] pt-5 font-mono text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-[#88BDA4]" aria-hidden="true" />
              <span>60 Built-in Challenges</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Terminal size={13} className="text-[#88BDA4]" aria-hidden="true" />
              <span>MCP HTTP Ready</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Code2 size={13} className="text-[#88BDA4]" aria-hidden="true" />
              <span>Zero Autocomplete</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
