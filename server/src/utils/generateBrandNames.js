import { generateWithAI } from './openai.js';
import { simulateDomainCheck } from './domainCheck.js';

const PREFIXES = [
  'Neo', 'Bright', 'Sky', 'Flux', 'Luna', 'Pulse', 'Nova', 'Spark',
  'Orbit', 'Vanta', 'Astra', 'Echo', 'Zen', 'Vox', 'Glyph', 'Apex',
];

const SUFFIXES = [
  'ly', 'io', 'HQ', 'Works', 'Lab', 'Nest', 'Forge', 'Wave',
  'Mint', 'Core', 'Pilot', 'Sphere', 'Dash', 'Hive', 'Lane', 'Mind',
];

const BRIDGE_WORDS = [
  'one', 'go', 'pro', 'flow', 'shift', 'spark', 'edge', 'lift',
  'sync', 'hub', 'nest', 'key',
];

const INDUSTRY_TONES = [
  { suffix: 'AI', weight: 1 },
  { suffix: 'OS', weight: 1 },
  { suffix: 'IX', weight: 1 },
  { suffix: 'lytics', weight: 0.7 },
  { suffix: 'ify', weight: 0.8 },
  { prefix: 'Meta', weight: 0.8 },
  { prefix: 'Up', weight: 0.7 },
  { prefix: 'Re', weight: 0.7 },
];

const MODIFIERS = ['Quick', 'Smart', 'Bold', 'Pure', 'True', 'Fresh', 'Peak', 'Prime'];

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const normalizeKeywords = (input) => {
  if (!input) return ['brand'];

  const rawValues = Array.isArray(input) ? input : String(input).split(',');
  const cleanedValues = rawValues
    .map((value) => String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, ' '))
    .flatMap((value) => value.split(/\s+/))
    .filter((word) => word.length >= 1 && word.length <= 20);

  const unique = [...new Set(cleanedValues)].slice(0, 4);
  return unique.length ? unique : ['brand'];
};

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const buildCandidateNames = (keywords) => {
  const [primary = 'brand', secondary = 'name', tertiary = 'hub', fourth = 'io'] = keywords;
  const capP = capitalize(primary);
  const capS = capitalize(secondary);
  const capT = capitalize(tertiary);
  const capF = capitalize(fourth);

  const shuffledPrefix = shuffleArray(PREFIXES);
  const shuffledSuffix = shuffleArray(SUFFIXES);
  const shuffledBridge = shuffleArray(BRIDGE_WORDS);
  const shuffledModifiers = shuffleArray(MODIFIERS);
  const shuffledTones = shuffleArray(INDUSTRY_TONES);

  const names = [];

  // Compound patterns
  names.push(`${capP}${capS}`, `${capP}${capT}`, `${capS}${capP}`, `${capS}${capT}`);
  names.push(`${capT}${capS}`, `${capP}${capF}`, `${capS}${capF}`, `${capT}${capF}`);

  // Prefix + keyword
  shuffledPrefix.slice(0, 4).forEach((p) => names.push(`${p}${capP}`));
  shuffledPrefix.slice(0, 3).forEach((p) => names.push(`${p}${capS}`));
  shuffledPrefix.slice(0, 2).forEach((p) => names.push(`${p}${capT}`));

  // Keyword + suffix
  shuffledSuffix.slice(0, 4).forEach((s) => names.push(`${capP}${s}`));
  shuffledSuffix.slice(0, 3).forEach((s) => names.push(`${capS}${s}`));
  shuffledSuffix.slice(0, 2).forEach((s) => names.push(`${capT}${s}`));

  // Prefix + keyword + suffix
  shuffledPrefix.slice(0, 3).forEach((p) =>
    shuffledSuffix.slice(0, 2).forEach((s) => names.push(`${p}${capP}${s}`))
  );

  // Keyword + bridge + keyword
  shuffledBridge.slice(0, 4).forEach((b) => names.push(`${capP}${capitalize(b)}`));
  shuffledBridge.slice(0, 3).forEach((b) => names.push(`${capS}${capitalize(b)}`));
  shuffledBridge.slice(0, 2).forEach((b) => names.push(`${capP}${capitalize(b)}${capS}`));

  // Modifier + keyword
  shuffledModifiers.slice(0, 4).forEach((m) => names.push(`${m}${capP}`));
  shuffledModifiers.slice(0, 2).forEach((m) => names.push(`${m}${capS}`));

  // Industry tone patterns
  shuffledTones.slice(0, 4).forEach((tone) => {
    if (tone.prefix) names.push(`${tone.prefix}${capP}`);
    if (tone.suffix) names.push(`${capP}${tone.suffix}`);
  });

  // Short-form: first syllable + suffix
  const firstSyllable = primary.slice(0, Math.min(4, primary.length));
  const secondSyllable = secondary.slice(0, Math.min(3, secondary.length));
  names.push(`${capitalize(firstSyllable)}${shuffledSuffix[0]}`);
  names.push(`${capitalize(secondSyllable)}${shuffledSuffix[1]}`);
  names.push(`${capitalize(firstSyllable)}${shuffledSuffix[2]}`);

  return names;
};

const scoreName = (name, keywords) => {
  const lowerName = name.toLowerCase();
  const keywordHits = keywords.reduce(
    (count, kw) => (lowerName.includes(kw) ? count + 1 : count),
    0
  );

  const primary = keywords[0] || '';
  const primaryPenalty = primary && lowerName.startsWith(primary) ? 0 : 3;

  const lengthScore = Math.max(0, 25 - Math.abs(name.length - 8)) * 1.5;

  const uniqueness = new Set(lowerName.split('')).size / lowerName.length;

  const hasPrefixSuffix =
    PREFIXES.some((p) => lowerName.startsWith(p.toLowerCase())) ||
    SUFFIXES.some((s) => lowerName.endsWith(s.toLowerCase()))
      ? 5
      : 0;

  return Math.round(
    keywordHits * 12 + lengthScore + uniqueness * 8 + hasPrefixSuffix - primaryPenalty
  );
};

const generateBrandNames = async (keywordsInput, count = 12) => {
  const keywords = normalizeKeywords(keywordsInput);

  // Try AI generation first if configured
  const aiResults = await generateWithAI(keywords, count);
  if (aiResults) {
    return { source: 'ai', names: aiResults.slice(0, count) };
  }

  // Fallback to rule-based generation
  const candidates = buildCandidateNames(keywords);
  const seen = new Set();
  const scored = [];

  for (const name of candidates) {
    const lower = name.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    const score = scoreName(name, keywords);
    const domainStatus = simulateDomainCheck(name);
    scored.push({
      name,
      nameLower: lower,
      score,
      domainAvailable: Object.values(domainStatus).some((v) => v),
      domains: domainStatus,
    });
  }

  scored.sort((a, b) => b.score - a.score);

  return { source: 'rule', names: scored.slice(0, count) };
};

export default generateBrandNames;
export { normalizeKeywords };
