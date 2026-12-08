import { createBrowserClient } from '@supabase/ssr';

export function hasSupabaseBrowserConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';

  // Client bundles built without build-time NEXT_PUBLIC_SUPABASE_* vars must degrade safely
  // instead of crashing into the app error boundary during hydration.
  if (!url || !key) {
    return null;
  }

  try {
    return createBrowserClient(url, key);
  } catch {
    return null;
  }
}
