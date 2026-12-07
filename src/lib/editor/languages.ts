// Maps a file path to the editor language id. Kept free of CodeMirror imports so it can be unit-checked.

export type EditorLanguage =
  | 'ts'
  | 'tsx'
  | 'js'
  | 'jsx'
  | 'python'
  | 'go'
  | 'rust'
  | 'php'
  | 'html'
  | 'css';

const BY_EXTENSION: Record<string, EditorLanguage> = {
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  py: 'python',
  go: 'go',
  rs: 'rust',
  php: 'php',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'css',
};

export function languageForPath(path: string): EditorLanguage | null {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  return BY_EXTENSION[ext] ?? null;
}

/** TS/JS files get the type-aware worker. */
export function isScriptLanguage(lang: EditorLanguage | null): lang is 'ts' | 'tsx' | 'js' | 'jsx' {
  return lang === 'ts' || lang === 'tsx' || lang === 'js' || lang === 'jsx';
}
