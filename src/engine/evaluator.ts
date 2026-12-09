import type { TrackConfig } from '../config/tracks';
import type { DetectedIssue, Evaluation } from '../types';

export type EvaluatorConfig = Pick<
  TrackConfig,
  'correctThreshold' | 'closeThreshold' | 'lispSubstitutionIsCorrect'
>;

/** Lowercase, strip punctuation and extra spaces. */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** 0..1 where 1 = identical. */
export function similarity(a: string, b: string): number {
  const x = normalise(a);
  const y = normalise(b);
  if (!x && !y) return 1;
  if (!x || !y) return 0;
  return 1 - levenshtein(x, y) / Math.max(x.length, y.length);
}

/** Best match of the target against the whole transcript or any single spoken word in it. */
function bestSimilarity(target: string, transcript: string): number {
  const t = normalise(transcript);
  const words = t.split(' ').filter(Boolean);
  return Math.max(similarity(target, t), ...words.map((w) => similarity(target, w)));
}

// A lisp usually turns one sound into another. We try each substitution on the
// target word and see if the heard word matches that variant.
const SUBSTITUTIONS: { from: string; to: string; issue: DetectedIssue }[] = [
  { from: 'th', to: 'f', issue: 'th_as_f' },
  { from: 'th', to: 's', issue: 'th_as_s' },
  { from: 's', to: 'th', issue: 's_as_th' },
  { from: 'z', to: 'th', issue: 'z_as_th' },
  { from: 's', to: 'sh', issue: 's_as_sh' },
];

function detectIssue(target: string, heard: string): { issue: DetectedIssue; sim: number } | null {
  const t = normalise(target);
  let best: { issue: DetectedIssue; sim: number } | null = null;
  for (const rule of SUBSTITUTIONS) {
    if (!t.includes(rule.from)) continue;
    const variant = t.replaceAll(rule.from, rule.to);
    if (variant === t) continue;
    const sim = bestSimilarity(variant, heard);
    if (sim >= 0.8 && (!best || sim > best.sim)) best = { issue: rule.issue, sim };
  }
  return best;
}

/**
 * Score one attempt. Never throws, never stores audio or transcripts.
 * `transcripts` are what the recogniser heard (several alternatives are fine).
 */
export function evaluate(
  targetWord: string,
  transcripts: string[],
  cfg: EvaluatorConfig,
): Evaluation {
  const heard = transcripts.map(normalise).filter(Boolean);
  if (heard.length === 0) return { result: 'no_speech', similarity: 0 };

  let sim = 0;
  let bestHeard = heard[0];
  for (const h of heard) {
    const s = bestSimilarity(targetWord, h);
    if (s > sim) {
      sim = s;
      bestHeard = h;
    }
  }

  // First look for a known lisp pattern (e.g. "thun" for "sun"). A near-match such as
  // "shock" for "sock" can score above the correct threshold, so this must come first.
  let issue: DetectedIssue | undefined;
  let issueSim = 0;
  for (const h of heard) {
    const found = detectIssue(targetWord, h);
    if (found && found.sim > issueSim) {
      issue = found.issue;
      issueSim = found.sim;
    }
  }
  if (issue && issueSim > sim) {
    if (cfg.lispSubstitutionIsCorrect) {
      // Autism / general tracks: a lisp sound still counts as correct.
      return {
        result: 'correct',
        similarity: Math.max(sim, cfg.correctThreshold),
        detectedIssue: issue,
      };
    }
    // Lisp / both tracks: the target sound was not produced, so at best "close".
    return {
      result: sim >= cfg.closeThreshold ? 'close' : 'try_again',
      similarity: sim,
      detectedIssue: issue,
    };
  }

  if (sim >= cfg.correctThreshold) return { result: 'correct', similarity: sim };

  if (sim >= cfg.closeThreshold)
    return { result: 'close', similarity: sim, detectedIssue: 'unclear' };

  const missing =
    normalise(targetWord).length > 3 && bestHeard.length < normalise(targetWord).length * 0.6;
  return {
    result: 'try_again',
    similarity: sim,
    detectedIssue: missing ? 'missing_syllable' : 'unclear',
  };
}
