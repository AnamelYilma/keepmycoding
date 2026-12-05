import { validateRawChallenge } from '@/lib/parser/challenge-validator';
import { normalizeSources, type ChallengeSource } from '@/lib/challenges/library';
import type { Challenge } from '@/lib/types/challenge';

export type ChallengeVisibility = 'public' | 'private' | 'temporary';

export interface PreparedChallenge {
  title: string;
  summary: string;
  topic: string;
  language: string;
  track: number;
  level: number;
  challengeType: string;
  visibility: ChallengeVisibility;
  solverChallenge: Omit<Challenge, 'reference'>;
  reason: string;
  learningGoal: string;
  reference: string;
  explanation: string;
  sources: ChallengeSource[];
}

export type PrepareResult =
  | { ok: true; challenge: PreparedChallenge }
  | { ok: false; status: number; error: string; validationErrors?: string[] };

/** Validates a challenge save request. Shared by the web save route and the MCP create tool. */
export function prepareChallenge(payload: Record<string, unknown>): PrepareResult {
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const summary = typeof payload.summary === 'string' ? payload.summary.trim() : '';
  const topic = typeof payload.topic === 'string' ? payload.topic.trim() : '';
  const reason = typeof payload.reason === 'string' ? payload.reason.trim() : '';
  const learningGoal = typeof payload.learningGoal === 'string' ? payload.learningGoal.trim() : '';
  const explanation = typeof payload.explanation === 'string' ? payload.explanation.trim() : '';
  const visibility =
    payload.visibility === 'public'
      ? 'public'
      : payload.visibility === 'temporary'
      ? 'temporary'
      : payload.visibility === 'private'
      ? 'private'
      : null;
  const sources = normalizeSources(payload.sources);
  const rawText = typeof payload.rawText === 'string' ? payload.rawText : '';

  if (rawText.length === 0 || rawText.length > 300_000) {
    return { ok: false, status: 400, error: 'Paste a challenge under 300,000 characters.' };
  }

  const validation = validateRawChallenge(rawText);
  if (!validation.valid || !validation.challenge) {
    return { ok: false, status: 400, error: 'The challenge format needs correction.', validationErrors: validation.errors };
  }

  const challenge = validation.challenge;

  // Intelligent auto-derived fallbacks if user did not fill them in (e.g. temporary or private mode)
  const taskFirstLine = challenge.task
    .split('\n')[0]
    .replace(/^#+\s*/, '')
    .replace(/^TASK:\s*/i, '')
    .replace(/^[A-Z_]+:\s*/, '')
    .trim();

  const derivedTitle = title || challenge.metadata.title || taskFirstLine || `${challenge.metadata.editableLanguage} Level ${challenge.metadata.level} Challenge`;
  const finalTitle = derivedTitle.slice(0, 120);

  const derivedTopic = topic || challenge.metadata.topic || challenge.metadata.type || 'Web Development';
  const finalTopic = derivedTopic.slice(0, 80);

  const derivedSummary = summary || challenge.metadata.summary || `Practice ${finalTopic} at Level ${challenge.metadata.level} in ${challenge.metadata.editableLanguage}.`;
  const finalSummary = derivedSummary.slice(0, 500);

  if (finalTitle.length < 3 || finalTitle.length > 120) {
    return { ok: false, status: 400, error: 'Challenge title must be 3 to 120 characters.' };
  }
  if (finalSummary.length < 10 || finalSummary.length > 500) {
    return { ok: false, status: 400, error: 'Summary must be 10 to 500 characters.' };
  }
  if (!finalTopic || finalTopic.length > 80 || reason.length > 2000 || learningGoal.length > 500 || explanation.length > 8000) {
    return { ok: false, status: 400, error: 'Some challenge details are missing or too long.' };
  }
  if (!visibility || !sources) {
    return { ok: false, status: 400, error: 'Choose a visibility and provide valid HTTP or HTTPS source links.' };
  }

  const editableFiles = challenge.files.filter((file) => file.isEditable && !file.isAnswerFile);
  const codeFiles = challenge.files.filter((file) => !file.isAnswerFile);
  const editableLanguage = challenge.metadata.editableLanguage?.trim();
  if (!Number.isInteger(challenge.metadata.track) || challenge.metadata.track < 1 || challenge.metadata.track > 10 ||
      !Number.isInteger(challenge.metadata.level) || challenge.metadata.level < 1 || challenge.metadata.level > 12 ||
      !challenge.reference.trim() || !editableLanguage || codeFiles.length > 10 ||
      codeFiles.some((file) => file.content.split('\n').length > 1000)) {
    return { ok: false, status: 400, error: 'The challenge is missing a reference, language, or exceeds file limits.' };
  }
  if (editableFiles.length === 0) {
    return { ok: false, status: 400, error: 'Include at least one editable code file.' };
  }

  const { reference, ...solverChallenge } = challenge;
  return {
    ok: true,
    challenge: {
      title: finalTitle,
      summary: finalSummary,
      topic: finalTopic,
      language: editableLanguage,
      track: challenge.metadata.track,
      level: challenge.metadata.level,
      challengeType: challenge.metadata.type,
      visibility,
      solverChallenge,
      reason,
      learningGoal,
      reference,
      explanation,
      sources,
    },
  };
}
