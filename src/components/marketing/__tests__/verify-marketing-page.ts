import fs from 'fs';
import path from 'path';
import { TRACK_DEFINITIONS } from '@/lib/prompts/master-prompt';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    throw new Error(message);
  }
  console.log(`[PASS] ${message}`);
}

console.log('--- Verifying KeepCoding Landing Page & Marketing Craft ---');

const marketingDir = path.resolve(__dirname, '..');
const requiredFiles = [
  'MarketingNav.tsx',
  'HeroSection.tsx',
  'InteractiveHeroWorkbench.tsx',
  'ValuePillars.tsx',
  'VisualShowcase.tsx',
  'TrackGrid.tsx',
  'DeliberatePracticeCTA.tsx',
  'MarketingFooter.tsx',
];

for (const file of requiredFiles) {
  const fullPath = path.join(marketingDir, file);
  assert(fs.existsSync(fullPath), `Marketing file exists: ${file}`);
}

for (const file of requiredFiles) {
  const fullPath = path.join(marketingDir, file);
  const content = fs.readFileSync(fullPath, 'utf8');

  assert(!content.includes('\u2014'), `Zero em dashes in ${file}`);
  assert(!content.includes('Sparkles'), `No Sparkles icon in ${file}`);
  assert(!content.includes('Zap'), `No Zap icon in ${file}`);
  assert(!content.includes('Wand2'), `No Wand2 icon in ${file}`);
  assert(!content.toLowerCase().includes('supercharge'), `No 'supercharge' buzzword in ${file}`);
  assert(!content.toLowerCase().includes('revolutionary'), `No 'revolutionary' buzzword in ${file}`);
  assert(!content.toLowerCase().includes('seamlessly'), `No 'seamlessly' buzzword in ${file}`);
  assert(!content.includes('hero-climber'), `Retired legacy climber image in ${file}`);
  assert(!content.includes('taking-control'), `Retired mismatched cartoon image in ${file}`);
}

// Check HeroSection & MarketingNav mobile-first non-split architecture
const heroContent = fs.readFileSync(path.join(marketingDir, 'HeroSection.tsx'), 'utf8');
assert(!heroContent.includes('clipPath'), 'HeroSection no longer uses rigid SVG clipPath notches');
assert(heroContent.includes('InteractiveHeroWorkbench'), 'HeroSection mounts interactive drill directly in first-section stack');

const navContent = fs.readFileSync(path.join(marketingDir, 'MarketingNav.tsx'), 'utf8');
assert(!navContent.includes("minWidth: '240px'"), 'MarketingNav removes colliding 240px minWidth lock');
assert(navContent.includes('lg:hidden') && navContent.includes('lg:flex'), 'MarketingNav uses lg breakpoint so compact viewports keep mobile menu');

// Check real product coverage across landing components
const pillarsContent = fs.readFileSync(path.join(marketingDir, 'ValuePillars.tsx'), 'utf8');
assert(pillarsContent.includes('/api/mcp'), 'ValuePillars showcases real /api/mcp endpoint');
assert(pillarsContent.includes('/prompt'), 'ValuePillars links to Prompt Wizard');
assert(pillarsContent.includes('60'), 'ValuePillars states real 60 built-in challenge count');

const trackContent = fs.readFileSync(path.join(marketingDir, 'TrackGrid.tsx'), 'utf8');
assert(trackContent.includes('TRACK_DEFINITIONS'), 'TrackGrid sources all 10 tracks from TRACK_DEFINITIONS');
assert(Object.keys(TRACK_DEFINITIONS).length === 10, 'TRACK_DEFINITIONS defines all 10 engineering tracks');

const ctaContent = fs.readFileSync(path.join(marketingDir, 'DeliberatePracticeCTA.tsx'), 'utf8');
assert(!ctaContent.includes('No account required'), 'DeliberatePracticeCTA avoids inaccurate no-account claim');
assert(!ctaContent.includes('ambient-glow'), 'DeliberatePracticeCTA avoids blurry glow blobs');

// Check page.tsx wiring and semantic landmarks
const pagePath = path.resolve(__dirname, '../../../app/page.tsx');
assert(fs.existsSync(pagePath), 'src/app/page.tsx exists');
const pageContent = fs.readFileSync(pagePath, 'utf8');
assert(!pageContent.includes('\u2014'), 'Zero em dashes in src/app/page.tsx');
assert(pageContent.includes('MarketingNav'), 'src/app/page.tsx includes MarketingNav');
assert(pageContent.includes('HeroSection'), 'src/app/page.tsx includes HeroSection');
assert(pageContent.includes('ValuePillars'), 'src/app/page.tsx includes ValuePillars');
assert(pageContent.includes('TrackGrid'), 'src/app/page.tsx includes TrackGrid');
assert(!pageContent.includes('landing-page-2'), 'src/app/page.tsx does not depend on landing-page-2');

const workbenchContent = fs.readFileSync(path.join(marketingDir, 'InteractiveHeroWorkbench.tsx'), 'utf8');
for (const lang of ['TypeScript', 'Python', 'Go', 'Rust', 'PHP']) {
  assert(workbenchContent.includes(lang), `InteractiveHeroWorkbench supports ${lang}`);
}

// Regression check: browser client must return null instead of throwing when NEXT_PUBLIC_SUPABASE_* is absent
const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
try {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert(
    createSupabaseBrowserClient() === null,
    'createSupabaseBrowserClient returns null safely when NEXT_PUBLIC_SUPABASE_* vars are absent'
  );
} finally {
  if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
  if (prevPub !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
  if (prevAnon !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
}

console.log('--- Marketing Page Verification: All checks passed! ---');
