import { describe, expect, it } from 'vitest';
import type { NaturalVoiceChunk } from '../../shared/api';
import { ChunkQueue } from './read-aloud';

const chunk = (index: number, last = false, id = 'a'): NaturalVoiceChunk => ({ id, index, last, wav: new Uint8Array([index + 1]) });
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('ChunkQueue', () => {
  it('plays chunks in index order as they arrive, then calls onDone once', async () => {
    const played: number[] = [];
    let done = 0;
    const q = new ChunkQueue('a', async (wav) => void played.push(wav[0]! - 1), () => done++);
    q.push(chunk(1));
    await tick();
    expect(played).toEqual([]); // waits for 0
    q.push(chunk(0));
    q.push(chunk(9, false, 'other')); // another utterance: ignored
    await tick();
    expect(played).toEqual([0, 1]);
    q.push(chunk(2, true));
    await tick();
    expect(played).toEqual([0, 1, 2]);
    expect(done).toBe(1);
    q.stop();
    expect(done).toBe(1);
  });

  it('skips empty chunks, and stop() ends playback early and calls onDone', async () => {
    const played: number[] = [];
    let done = 0;
    let release!: () => void;
    const q = new ChunkQueue('a', (wav) => {
      played.push(wav[0]!);
      return new Promise<void>((r) => (release = r));
    }, () => done++);
    q.push({ id: 'a', index: 0, last: false, wav: new Uint8Array() });
    q.push(chunk(1));
    q.push(chunk(2, true));
    await tick();
    expect(played).toEqual([2]); // chunk 1 playing
    q.stop();
    release();
    await tick();
    expect(played).toEqual([2]);
    expect(done).toBe(1);
  });
});

describe('pause / resume', () => {
  it('pauses and resumes in place, and a stop while paused leaves the next reading audible', async () => {
    const calls: string[] = [];
    const spoken: { onend?: () => void }[] = [];
    const g = globalThis as Record<string, unknown>;
    g.window = {}; // no natural voice: the macOS system voice path
    g.speechSynthesis = {
      getVoices: () => [{ name: 'Ava', lang: 'en-US', localService: true, voiceURI: 'ava' }],
      speak: (u: { onend?: () => void }) => { calls.push('speak'); spoken.push(u); },
      pause: () => calls.push('pause'),
      resume: () => calls.push('resume'),
      cancel: () => calls.push('cancel'),
      addEventListener() {}, removeEventListener() {},
    };
    g.SpeechSynthesisUtterance = class { constructor(readonly text: string) {} };
    g.AudioContext = class { suspend = async () => void calls.push('suspend'); resume = async () => void calls.push('ctx-resume'); };
    const { speak, pauseSpeaking, resumeSpeaking, stopSpeaking } = await import('./read-aloud');

    speak('A branch is a label.');
    pauseSpeaking();
    resumeSpeaking();
    expect(calls.slice(-4)).toEqual(['pause', 'suspend', 'resume', 'ctx-resume']);
    expect(calls.filter((c) => c === 'speak')).toHaveLength(1); // resumed, not restarted

    calls.length = 0;
    pauseSpeaking();
    stopSpeaking();
    // macOS stays paused after a cancel unless resumed, which made the next "Read aloud" silent.
    expect(calls.slice(-3)).toEqual(['cancel', 'resume', 'ctx-resume']);
    resumeSpeaking(); // already playing again: nothing to do
    expect(calls.at(-1)).toBe('ctx-resume');
  });
});
