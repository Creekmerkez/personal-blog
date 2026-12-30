import { describe, it, expect } from 'vitest';
import { emptyData } from './backup';
import { fixUkraine, fixUkraineInData } from './ukraine';

describe('v Ukrajině, not na Ukrajině', () => {
  it('fixes where: na Ukrajině → v Ukrajině, also at the start of a sentence (positive)', () => {
    expect(fixUkraine('Moji rodiče žijí na Ukrajině.')).toBe('Moji rodiče žijí v Ukrajině.');
    expect(fixUkraine('Na Ukrajině mám babičku.')).toBe('V Ukrajině mám babičku.');
    expect(fixUkraine('Byla jsem na Ukrajině i v Polsku.\nNa Ukrajině je teď válka.')).toBe('Byla jsem v Ukrajině i v Polsku.\nV Ukrajině je teď válka.');
  });

  it('fixes where to after a verb of going: na Ukrajinu → do Ukrajiny (positive)', () => {
    expect(fixUkraine('Často jezdím na Ukrajinu.')).toBe('Často jezdím do Ukrajiny.');
    expect(fixUkraine('Letos pojedu na Ukrajinu za rodiči.')).toBe('Letos pojedu do Ukrajiny za rodiči.');
    expect(fixUkraine('Chci se vrátit domů na Ukrajinu.')).toBe('Chci se vrátit domů do Ukrajiny.');
    expect(fixUkraine('Posílám balík na Ukrajinu.')).toBe('Posílám balík na Ukrajinu.'); // object between: left alone
  });

  it('leaves na Ukrajinu alone where it is right, and other words untouched (negative)', () => {
    expect(fixUkraine('Často vzpomínám na Ukrajinu.')).toBe('Často vzpomínám na Ukrajinu.');
    expect(fixUkraine('Myslím na Ukrajinu.')).toBe('Myslím na Ukrajinu.');
    expect(fixUkraine('Jsem z Ukrajiny.')).toBe('Jsem z Ukrajiny.');
    expect(fixUkraine('Bydlím v Praze.')).toBe('Bydlím v Praze.');
    expect(fixUkraine(undefined)).toBe(undefined);
  });

  it('fixes exam topics and words, and returns the same data when nothing needs it', () => {
    const data = {
      ...emptyData(),
      examTopics: [{ id: 't', title: 'Moje rodina', text: 'Moji rodiče žijí na Ukrajině.' }, { id: 'u', title: 'Bydlení', text: 'Bydlím v Praze.' }],
      words: [{ id: 'w', word: 'na Ukrajině', translation: 'в Україні', notes: '' }],
    };
    const fixed = fixUkraineInData(data);
    expect(fixed.examTopics[0].text).toBe('Moji rodiče žijí v Ukrajině.');
    expect(fixed.examTopics[1]).toBe(data.examTopics[1]);
    expect(fixed.words[0].word).toBe('v Ukrajině');
    expect(fixUkraineInData(fixed)).toBe(fixed);
  });
});
