const PREFIXES = ['Neo', 'Bright', 'Sky', 'Flux', 'Luna', 'Pulse', 'Nova', 'Spark', 'Orbit', 'Vanta', 'Astra', 'Echo'];
const SUFFIXES = ['ly', 'io', 'HQ', 'Works', 'Lab', 'Nest', 'Forge', 'Wave', 'Mint', 'Core', 'Pilot', 'Sphere'];
const BRIDGE_WORDS = ['one', 'go', 'pro', 'flow', 'shift', 'spark', 'edge', 'lift'];

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const normalizeKeywords = (input) => {
  if (!input) {
    return ['brand'];
  }

  const rawValues = Array.isArray(input) ? input : String(input).split(',');
  const cleanedValues = rawValues
    .map((value) => String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, ' '))
    .flatMap((value) => value.split(/\s+/))
    .filter(Boolean);

  return [...new Set(cleanedValues)].slice(0, 4).length ? [...new Set(cleanedValues)].slice(0, 4) : ['brand'];
};

const buildCandidateNames = (keywords) => {
  const [primary = 'brand', secondary = 'name', tertiary = 'hub'] = keywords;
  const capitalPrimary = capitalize(primary);
  const capitalSecondary = capitalize(secondary);
  const capitalTertiary = capitalize(tertiary);

  return [
    `${capitalPrimary}${capitalSecondary}`,
    `${capitalPrimary}${capitalTertiary}`,
    `${capitalSecondary}${capitalPrimary}`,
    `${capitalize(PREFIXES[0])}${capitalPrimary}`,
    `${capitalize(PREFIXES[1])}${capitalSecondary}`,
    `${capitalPrimary}${capitalize(SUFFIXES[0])}`,
    `${capitalPrimary}${capitalize(SUFFIXES[1])}`,
    `${capitalize(PREFIXES[2])}${capitalPrimary}${capitalSecondary}`,
    `${capitalize(PREFIXES[3])}${capitalTertiary}`,
    `${capitalPrimary}${capitalize(BRIDGE_WORDS[0])}`,
    `${capitalPrimary}${capitalize(BRIDGE_WORDS[1])}`,
    `${capitalize(PREFIXES[4])}${capitalPrimary}${capitalize(SUFFIXES[2])}`,
    `${capitalPrimary}${capitalSecondary}${capitalize(SUFFIXES[3])}`,
    `${capitalize(PREFIXES[5])}${capitalPrimary}${capitalize(BRIDGE_WORDS[2])}`,
    `${capitalPrimary}${capitalize(BRIDGE_WORDS[3])}`,
  ];
};

const scoreName = (name, keywords) => {
  const lowerName = name.toLowerCase();
  const keywordHits = keywords.reduce((count, keyword) => (lowerName.includes(keyword) ? count + 1 : count), 0);
  const lengthBonus = Math.max(0, 30 - name.length);
  return keywordHits * 10 + lengthBonus;
};

const generateBrandNames = (keywordsInput, count = 12) => {
  const keywords = normalizeKeywords(keywordsInput);
  const candidates = buildCandidateNames(keywords);
  const scoredCandidates = candidates
    .map((name) => ({
      name,
      score: scoreName(name, keywords),
    }))
    .filter((candidate, index, array) => array.findIndex((entry) => entry.name.toLowerCase() === candidate.name.toLowerCase()) === index)
    .sort((left, right) => right.score - left.score);

  return scoredCandidates.slice(0, count);
};

export default generateBrandNames;
export { normalizeKeywords };
