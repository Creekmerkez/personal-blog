// Czech says "v Ukrajině", "do Ukrajiny": Ukraine is a country, not a region
// ("na Ukrajině" is the old usage the owner doesn't want in her texts).
// Fixed in the exam topics and words she keeps in the app, every time it opens,
// so text she types or imports later is put right too.
//
// "na Ukrajině" (where) always becomes "v Ukrajině". "na Ukrajinu" becomes
// "do Ukrajiny" only after a verb of going, because elsewhere it is correct:
// "vzpomínám na Ukrajinu" (I remember Ukraine), "myslím na Ukrajinu".

const MOTION =
  '(?:je[dlt]\\p{L}*|jezd\\p{L}*|pojed\\p{L}*|přije\\p{L}*|odje\\p{L}*|vyje\\p{L}*|cest\\p{L}*|let\\p{L}*|polet\\p{L}*|odlet\\p{L}*|přilet\\p{L}*|vr[aá]t\\p{L}*|vrac\\p{L}*|posl\\p{L}*|pos[ií]l\\p{L}*|stěh\\p{L}*|přestěh\\p{L}*|odstěh\\p{L}*|šel|šla|šli|půjd\\p{L}*|chod\\p{L}*|odešl\\p{L}*|odešel|přišl\\p{L}*|přišel|dojed\\p{L}*|dojel\\p{L}*|dojet)';

const WHERE = /(^|[^\p{L}])([Nn])a Ukrajině(?!\p{L})/gu;
const WHERE_TO = new RegExp(`(${MOTION}(?:\\s+(?:se|si|zpátky|zpět|domů|zase|znovu|často|brzy|letos))*\\s+)([Nn])a Ukrajinu(?!\\p{L})`, 'giu');

/** The text with "na Ukrajině" → "v Ukrajině" and, after verbs of going, "na Ukrajinu" → "do Ukrajiny". */
export function fixUkraine(text) {
  if (typeof text !== 'string' || !text.includes('Ukrajin')) return text;
  return text
    .replace(WHERE, (_, before, n) => `${before}${n === 'N' ? 'V' : 'v'} Ukrajině`)
    .replace(WHERE_TO, (_, before, n) => `${before}${n === 'N' ? 'Do' : 'do'} Ukrajiny`);
}

const fixFields = (item, keys) => {
  let changed = false;
  const next = { ...item };
  for (const key of keys) {
    const fixed = fixUkraine(item[key]);
    if (fixed !== item[key]) {
      next[key] = fixed;
      changed = true;
    }
  }
  return changed ? next : item;
};

/** The data with exam topics and words fixed; the same object when nothing needed it. */
export function fixUkraineInData(data) {
  const examTopics = data.examTopics.map((t) => fixFields(t, ['title', 'text']));
  const words = data.words.map((w) => fixFields(w, ['word', 'translation', 'notes']));
  const changed = examTopics.some((t, i) => t !== data.examTopics[i]) || words.some((w, i) => w !== data.words[i]);
  return changed ? { ...data, examTopics, words } : data;
}
