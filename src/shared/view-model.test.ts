import { describe, expect, it } from 'vitest';
import { missionsLock, type LevelSummary } from './view-model';

const level = (lesson: Partial<LevelSummary['lesson']>, missions: LevelSummary['missions'] = [], done = 0): LevelSummary =>
  ({ done, missions, lesson: { slides: 6, read: false, quizScore: null, quizTotal: 5, ...lesson } }) as unknown as LevelSummary;

describe('missionsLock', () => {
  it('locks until the lesson is read to the end and the quiz is finished, at any score', () => {
    expect(missionsLock(level({}))).toMatch(/every slide and take the quiz/);
    expect(missionsLock(level({ read: true }))).toMatch(/Finish the quiz/);
    expect(missionsLock(level({ quizScore: 5 }))).toMatch(/last slide/);
    expect(missionsLock(level({ read: true, quizScore: 0 }))).toBeNull();
  });

  it('never locks a level without a lesson or quiz, or one already under way', () => {
    expect(missionsLock(level({ slides: 0 }))).toBeNull();
    expect(missionsLock(level({ read: true, quizTotal: 0 }))).toBeNull();
    expect(missionsLock(level({}, [{ state: 'current' }] as unknown as LevelSummary['missions']))).toBeNull();
    expect(missionsLock(level({}, [], 2))).toBeNull();
  });
});
