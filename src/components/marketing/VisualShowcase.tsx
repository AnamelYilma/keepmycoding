import Link from 'next/link';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Users, XCircle } from 'lucide-react';

const STUDIO_GUARANTEES = [
  'Read-only companion files lock types and fixtures while you edit solution files.',
  'Zero ghost completions or tab-filled code inside the CodeMirror workspace.',
  'Server-side /api/judge checks behavior, validation, and boundary reasoning.',
  'Author reference solutions stay hidden until your submission passes.',
];

export default function VisualShowcase() {
  return (
    <section className="border-b border-white/[0.08] bg-[#090A0F] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Studio Isolation Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#11131A] p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="block font-mono text-xs uppercase tracking-wider text-[#88BDA4]">
                  02 // STUDIO ISOLATION
                </span>
                <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
                  Built for recall, not passive copy-paste.
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#090A0F] p-4">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-rose-400">
                    <XCircle size={14} aria-hidden="true" />
                    <span>AUTOCOMPLETE HABIT</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    Tab-accepting whole functions feels productive until a blank screen or 2 AM incident hits.
                  </p>
                </div>

                <div className="rounded-xl border border-[#88BDA4]/40 bg-[#141925] p-4">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#88BDA4]">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>ZERO-AI STUDIO</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                    Every guard, loop, and edge case comes from your own memory and gets graded cleanly.
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5 border-t border-white/[0.08] pt-5">
                {STUDIO_GUARANTEES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <ShieldCheck
                      size={16}
                      className="mt-0.5 shrink-0 text-[#88BDA4]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 border-t border-white/[0.08] pt-5">
              <Link
                href="/studio?builtin=ts-l1-expiry-guard"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#88BDA4] px-5 py-2.5 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4] sm:text-sm"
              >
                <span>Try a Real Studio File</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Private Challenges & Team Invites Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#11131A] p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[#88BDA4]">
                  03 // PRIVATE &amp; TEAM INVITES
                </span>
                <Users size={16} className="text-zinc-400" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold tracking-tight text-[#F4F4F5] sm:text-2xl">
                  Share a challenge without exposing solvers&apos; code.
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  Keep drills private to yourself, publish to the community library, or send a one-click invite link for mentors, teammates, or study groups.
                </p>
              </div>

              {/* Clean product telemetry preview */}
              <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#090A0F] p-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <span className="flex items-center gap-1.5 text-[#88BDA4]">
                    <Lock size={13} aria-hidden="true" />
                    <span>Invite Link Flow</span>
                  </span>
                  <span className="text-[11px] text-zinc-400">/join/[token]</span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Visibility modes</span>
                  <span className="text-zinc-200">Temporary · Private · Public</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Creator sees</span>
                  <span className="text-emerald-400">Started &amp; Completed status</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Solver code privacy</span>
                  <span className="text-[#88BDA4]">Strictly hidden from author</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Reference unlock</span>
                  <span className="text-zinc-200">Revealed after PASS</span>
                </div>
              </div>
            </div>

            <div className="mt-7 border-t border-white/[0.08] pt-5">
              <Link
                href="/challenges/create"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md font-mono text-xs font-semibold text-[#88BDA4] transition-colors hover:text-[#9cd1b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88BDA4]"
              >
                <span>Create or Share a Challenge</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
