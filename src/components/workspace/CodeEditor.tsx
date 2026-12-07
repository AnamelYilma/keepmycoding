'use client';

import { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import CodeMirror, { ReactCodeMirrorRef, EditorView, type BasicSetupOptions } from '@uiw/react-codemirror';
import type { Extension } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { go } from '@codemirror/lang-go';
import { rust } from '@codemirror/lang-rust';
import { php } from '@codemirror/lang-php';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { Lock, FileCode, Check } from 'lucide-react';
import { ChallengeFile } from '@/lib/types/challenge';
import { languageForPath, isScriptLanguage, type EditorLanguage } from '@/lib/editor/languages';
import { guideBase } from '@/lib/editor/tooltip';
import { goGuidance } from '@/lib/editor/go';
import { rustGuidance } from '@/lib/editor/rust';
import { phpGuidance } from '@/lib/editor/php';
import { pythonGuidance } from '@/lib/editor/python';

interface CodeEditorProps {
  file: ChallengeFile;
  /** All challenge files, so TS/JS imports between them resolve. */
  files?: ChallengeFile[];
  onChange: (newContent: string) => void;
  isDirty: boolean;
  targetLine?: number | null;
}

// Module-level so @uiw/react-codemirror does not reconfigure the editor on every render.
const SETUP_BASE: BasicSetupOptions = {
  lineNumbers: true,
  highlightActiveLineGutter: true,
  highlightSpecialChars: true,
  history: true,
  foldGutter: true,
  drawSelection: true,
  dropCursor: true,
  allowMultipleSelections: true,
  indentOnInput: true,
  syntaxHighlighting: true,
  bracketMatching: true,
  closeBrackets: true,
  rectangularSelection: true,
  crosshairCursor: true,
  highlightActiveLine: true,
  highlightSelectionMatches: true,
  closeBracketsKeymap: true,
  defaultKeymap: true,
  searchKeymap: true,
  historyKeymap: true,
  foldKeymap: true,
  completionKeymap: true,
  lintKeymap: true,
};
const SETUP_EDITABLE: BasicSetupOptions = { ...SETUP_BASE, autocompletion: true };
// Read-only files keep highlighting and hover but get no completion.
const SETUP_READONLY: BasicSetupOptions = { ...SETUP_BASE, autocompletion: false };

function languageSupport(lang: EditorLanguage | null, editable: boolean): Extension[] {
  switch (lang) {
    case 'ts':
      return [javascript({ typescript: true })];
    case 'tsx':
      return [javascript({ typescript: true, jsx: true })];
    case 'js':
      return [javascript()];
    case 'jsx':
      return [javascript({ jsx: true })];
    case 'python':
      return [python(), pythonGuidance(editable)];
    case 'go':
      return [go(), goGuidance(editable)];
    case 'rust':
      return [rust(), rustGuidance(editable)];
    case 'php':
      return [php(), phpGuidance(editable)];
    case 'html':
      return [html()];
    case 'css':
      return [css()];
    default:
      return [];
  }
}

export function CodeEditor({ file, files, onChange, isDirty, targetLine }: CodeEditorProps) {
  const editorRef = useRef<ReactCodeMirrorRef>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Jump and scroll to line when targetLine changes
  useEffect(() => {
    if (!targetLine || !editorRef.current?.view) return;

    const view = editorRef.current.view;
    const doc = view.state.doc;
    const clampedLine = Math.min(Math.max(1, targetLine), doc.lines);
    const line = doc.line(clampedLine);

    view.dispatch({
      selection: { anchor: line.from },
      scrollIntoView: true,
      effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
    });
    view.focus();
  }, [targetLine]);

  const lang = languageForPath(file.path);
  const isScript = isScriptLanguage(lang);

  // TypeScript worker extensions load lazily, only once a TS/JS file is open.
  const [tsGuide, setTsGuide] = useState<{ path: string; ext: Extension } | null>(null);
  useEffect(() => {
    if (!isScript) return;
    let active = true;
    import('@/lib/editor/typescript').then(async ({ getTsWorker, typescriptGuidance }) => {
      const worker = await getTsWorker();
      if (active) setTsGuide({ path: file.path, ext: typescriptGuidance(worker, file.path, file.isEditable) });
    }).catch((err) => console.warn('TypeScript guidance unavailable', err));
    return () => {
      active = false;
    };
  }, [isScript, file.path, file.isEditable]);

  // Mirror the other script files into the worker so imports between challenge files resolve.
  const syncedRef = useRef(new Map<string, string>());
  useEffect(() => {
    if (!tsGuide || !files) return;
    import('@/lib/editor/typescript').then(async ({ getTsWorker, vfsPath }) => {
      const worker = await getTsWorker();
      for (const f of files) {
        if (f.path === file.path || !isScriptLanguage(languageForPath(f.path))) continue;
        if (syncedRef.current.get(f.path) === f.content) continue;
        syncedRef.current.set(f.path, f.content);
        worker.updateFile({ path: vfsPath(f.path), code: f.content });
      }
    });
  }, [tsGuide, files, file.path]);

  const extensions = useMemo(() => {
    const ts = tsGuide && tsGuide.path === file.path ? tsGuide.ext : [];
    return [guideBase(), languageSupport(lang, file.isEditable), ts];
  }, [lang, file.isEditable, file.path, tsGuide]);

  // Stable identity: a new onChange makes @uiw/react-codemirror reconfigure the whole editor.
  const editable = file.isEditable;
  const handleChange = useCallback(
    (val: string) => {
      if (editable) onChangeRef.current(val);
    },
    [editable]
  );

  return (
    <div className="flex flex-col h-full bg-[#12151e] border border-white/12 rounded-xl overflow-hidden shadow-lg">
      {/* File Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#090A0F] border-b border-white/12 text-xs">
        <div className="flex items-center gap-2.5">
          <FileCode className="w-4 h-4 text-[#88BDA4]" aria-hidden="true" />
          <span className="font-mono font-medium text-zinc-100">{file.path}</span>
          {isDirty && (
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#241d13] text-amber-400 border border-amber-500/40 font-mono font-medium" aria-label="Modified">
              Modified
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!file.isEditable ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono px-2 py-0.5 rounded bg-[#181d2a] border border-white/10">
              <Lock className="w-3 h-3 text-zinc-400" aria-hidden="true" />
              <span>Read-only</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-200 font-mono px-2 py-0.5 rounded bg-[#181d2a] border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-[#88BDA4]" />
              <span>Editable</span>
            </span>
          )}
        </div>
      </div>

      {/* Readonly Alert Banner if locked */}
      {!file.isEditable && (
        <div className="px-4 py-2 bg-[#090A0F] border-b border-white/8 flex items-center gap-2 text-xs text-zinc-400" role="status">
          <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <span>This file is read-only reference context and cannot be edited.</span>
        </div>
      )}

      {/* CodeMirror Workspace */}
      <div className="flex-1 overflow-auto font-mono text-[13px] bg-[#090A0F]">
        <CodeMirror
          key={file.path}
          ref={editorRef}
          value={file.content}
          height="100%"
          theme={oneDark}
          extensions={extensions}
          readOnly={!file.isEditable}
          editable={file.isEditable}
          onChange={handleChange}
          basicSetup={file.isEditable ? SETUP_EDITABLE : SETUP_READONLY}
          className="h-full"
        />
      </div>
    </div>
  );
}
