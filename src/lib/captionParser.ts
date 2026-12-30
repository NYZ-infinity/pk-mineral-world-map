import { resolveCountry } from '../data/countries';
import { findKnownMine } from '../data/knownMines';
import { extractMineralTypes } from '../data/mineralDictionary';
import type { RawInstagramMedia, SpecimenRecord } from '../types/mineral';
import { normalizeInstagramUrl } from './instagramLink';

// 箇条書き（•, ・, -, *）や「Name」付きの揺れにも対応
const MINERAL_EN_RE = /^\s*(?:[•・\-*]\s*)?(?:Mineral(?:\s*Name)?|Specimen)\s*[:：]\s*(.+?)\s*$/gim;
const LOCALITY_EN_RE = /^\s*(?:[•・\-*]\s*)?(?:Locality|Location|Origin)\s*[:：]\s*(.+?)\s*$/gim;
const MINERAL_JA_RE = /^\s*(?:[•・\-*]\s*)?鉱物名\s*[:：]\s*(.+?)\s*$/gim;
const LOCALITY_JA_RE = /^\s*(?:[•・\-*]\s*)?産地\s*[:：]\s*(.+?)\s*$/gim;
const SIZE_RE = /^\s*(?:Size\s*&\s*Weight|サイズ・重量|サイズ)\s*[:：]\s*(.+?)\s*$/im;
const PRICE_RE = /^\s*(¥\s*[\d,.\s]+-?(?:\s*[（(][^）)]*[）)])?)\s*$/m;

function stripEmojiAndDecorations(value: string): string {
  return value
    .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
    .replace(/[\u{2600}-\u{27BF}\u{1F300}-\u{1FAFF}\u{FE0F}]/gu, '')
    .replace(/\u3000/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanText(value: string): string {
  return value.replace(/\u3000/g, ' ').replace(/\s+/g, ' ').trim();
}

function pickLastMatch(text: string, regex: RegExp): string {
  regex.lastIndex = 0;
  let last = '';
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const val = match[1].trim();
    if (val) last = val;
  }
  return last;
}

function extractFallbackHeader(caption: string): {
  mineralNameEn: string;
  localityEn: string;
  mineralNameJa: string;
  localityJa: string;
} {
  // 2024〜2025年頃の旧投稿書式（区切り線直後の英語ブロック＋日本語「〜産」行）から抽出
  const lines = caption
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[_\-－＿=*〜~]{4,}$/.test(l))
    .filter((l) => !/^#/.test(l))
    .filter((l) => !/^(?:❣️?\s*sold\s*❣️?|sold\s*out|soid|not\s*for\s*sale)$/i.test(stripEmojiAndDecorations(l)));

  const head = lines.slice(0, 12);
  if (head.length === 0) {
    return { mineralNameEn: '', localityEn: '', mineralNameJa: '', localityJa: '' };
  }

  let localityEn = '';
  let localityEnIdx = -1;
  let localityJa = '';
  let localityJaIdx = -1;

  // 「〇〇産」または「〇〇鉱山産」で終わる行を探索
  for (let i = 0; i < head.length; i++) {
    const cleaned = stripEmojiAndDecorations(head[i]);
    if (cleaned.length <= 60 && /産$/.test(cleaned) && !/[。、！!？?]$/.test(cleaned)) {
      const candidate = resolveCountry(cleaned, cleaned);
      if (candidate) {
        localityJa = cleaned;
        localityJaIdx = i;
        break;
      }
    }
  }

  // 先頭数行の中で「国名」または「カンマ＋国名」で終わる英語産地行を探索
  for (let i = 1; i < Math.min(head.length, 8); i++) {
    const rawLine = stripEmojiAndDecorations(head[i]);
    if (/[^\x00-\x7F\u00C0-\u024F]/.test(rawLine)) continue; // 日本語を含む行は除外
    if (rawLine.length < 4 || rawLine.length > 90) continue;
    const country = resolveCountry(rawLine, '');
    if (!country) continue;
    // 直前行が英語の産地続き（カンマ終わり or 地名キーワード）なら結合
    const locParts = [rawLine];
    let startIdx = i;
    for (let j = i - 1; j >= 1; j--) {
      const prev = stripEmojiAndDecorations(head[j]);
      if (/[^\x00-\x7F\u00C0-\u024F]/.test(prev)) break;
      if (
        prev.endsWith(',') ||
        rawLine.includes(',') && /\b(mine|quarry|district|province|state|region|valley|massif|mount|mts|glacier|county|co\.|prefecture)\b/i.test(prev)
      ) {
        locParts.unshift(prev);
        startIdx = j;
      } else {
        break;
      }
    }
    localityEn = locParts.join(' ').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
    localityEnIdx = startIdx;
    break;
  }

  // 1行目が英語鉱物名（または日英併記）で、その中に産地がない場合は採用
  let mineralNameEn = '';
  let mineralNameJa = '';

  const firstClean = stripEmojiAndDecorations(head[0]).replace(/sold/gi, '').trim();
  if (firstClean && !/産$/.test(firstClean)) {
    const hasJa = /[\u3040-\u30FF\u4E00-\u9FFF]/.test(firstClean);
    if (hasJa) {
      mineralNameJa = firstClean;
    } else if (localityEnIdx !== 0 && firstClean.length <= 70) {
      mineralNameEn = firstClean;
    }
  }

  // 日本語「〇〇産」行の直前行が日本語鉱物名候補なら取得
  if (!mineralNameJa && localityJaIdx > 0) {
    const prevJa = stripEmojiAndDecorations(head[localityJaIdx - 1]);
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(prevJa) && !/産$/.test(prevJa) && prevJa.length <= 60) {
      mineralNameJa = prevJa;
    }
  }

  // 英語産地行だけあり、1行目にも国名が含まれているシンプルな投稿（例: "セレスタイト マダガスカル産"）
  if (!localityJa && !localityEn && firstClean.length <= 60) {
    const hit = resolveCountry(firstClean, firstClean);
    if (hit && /[\u3040-\u30FF\u4E00-\u9FFF]/.test(firstClean)) {
      localityJa = firstClean;
      if (!mineralNameJa) mineralNameJa = firstClean;
    }
  }

  // 鉱物名と産地の両方が取れた場合のみ採用（本文のみの投稿を誤爆させない）
  if (!mineralNameEn && !mineralNameJa) {
    return { mineralNameEn: '', localityEn: '', mineralNameJa: '', localityJa: '' };
  }
  if (!localityEn && !localityJa) {
    return { mineralNameEn: '', localityEn: '', mineralNameJa: '', localityJa: '' };
  }

  return {
    mineralNameEn: cleanText(mineralNameEn),
    localityEn: cleanText(localityEn),
    mineralNameJa: cleanText(mineralNameJa),
    localityJa: cleanText(localityJa),
  };
}

const MINE_LEVEL_KEYWORDS =
  /\b(mine|quarry|deposit|ore field|orebody|pit|mountains?|mountain|hills?|ridge|range|valley|massif|glacier|crescent|cavern|district|plateau)\b/i;
const SUB_LEVEL_KEYWORDS = /\b(pocket|vein|zone|level|stope|shaft|adit|tunnel|gallery|claim|workings)\b/i;

export function extractMineNameEn(localityEn: string, countryNameEn: string): string {
  const cleanedLoc = stripEmojiAndDecorations(localityEn);
  const parts = cleanedLoc
    .split(',')
    .map((p) => cleanText(p))
    .filter(Boolean);
  if (parts.length === 0) return '';

  // ポケット/鉱脈より上位にある鉱山・採石場・山地名を優先採用（同一鉱山を1つの▲にまとめる）
  for (const part of parts) {
    if (SUB_LEVEL_KEYWORDS.test(part) && !MINE_LEVEL_KEYWORDS.test(part)) {
      continue;
    }
    if (MINE_LEVEL_KEYWORDS.test(part)) {
      return part;
    }
  }

  const nonSubParts = parts.filter((part) => !SUB_LEVEL_KEYWORDS.test(part));
  if (nonSubParts.length >= 2) {
    return nonSubParts[0];
  }

  if (parts.length >= 2) {
    return parts[0];
  }

  return countryNameEn ? `${parts[0]}` : parts[0];
}

export function extractMineNameJa(localityJa: string, countryNameJa: string): string {
  const cleaned = stripEmojiAndDecorations(localityJa).replace(/産$/, '').trim();
  if (!cleaned) return '';

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return '';

  const mineKeywords = /(鉱山|採石場|鉱床|銅山|銀山|炭鉱|洞窟|露天掘り|山地|渓谷|氷河|台地|クレセント|鉱区)$/;
  const subKeywords = /(ポケット|鉱脈|坑道|レベル|晶洞)$/;

  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i];
    if (subKeywords.test(token)) continue;
    if (mineKeywords.test(token)) {
      return token;
    }
  }

  const withoutCountry = tokens.filter((t, idx) => {
    if (idx === 0 && (t === countryNameJa || t.includes(countryNameJa))) return false;
    return !subKeywords.test(t);
  });

  if (withoutCountry.length > 0) {
    return withoutCountry[withoutCountry.length - 1];
  }

  return tokens[tokens.length - 1];
}

function extractRegionName(localityEn: string, localityJa: string, countryNameJa: string): string {
  if (localityJa) {
    const tokens = stripEmojiAndDecorations(localityJa).replace(/産$/, '').split(/\s+/).filter(Boolean);
    const filtered = tokens.filter((t, idx) => {
      if (idx === 0 && (t === countryNameJa || t.includes(countryNameJa))) return false;
      return !/(ポケット|鉱脈)$/.test(t);
    });
    if (filtered.length >= 2) {
      return filtered.slice(0, Math.min(2, filtered.length - 1)).join(' ');
    }
    if (filtered.length === 1) return filtered[0];
  }

  if (localityEn) {
    const parts = stripEmojiAndDecorations(localityEn).split(',').map(cleanText).filter(Boolean);
    if (parts.length >= 3) {
      return parts.slice(parts.length - 3, parts.length - 1).join(', ');
    }
    if (parts.length === 2) {
      return parts[0];
    }
  }

  return '';
}

export function buildMineSlug(countryCode: string, name: string): string {
  const normalized = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '');
  return `${countryCode.toLowerCase()}:${normalized || 'unspecified'}`;
}

export interface ParsedSpecimenDraft {
  id: string;
  shortcode: string;
  permalink: string;
  thumbnailUrl?: string;
  caption: string;
  timestamp: string;
  mineralNameJa: string;
  mineralNameEn: string;
  mineralTypes: string[];
  localityJa: string;
  localityEn: string;
  countryCode: string;
  countryNameJa: string;
  countryNameEn: string;
  regionName: string;
  mineKey: string;
  mineNameJa: string;
  mineNameEn: string;
  knownLat?: number;
  knownLng?: number;
  countryCenterLat: number;
  countryCenterLng: number;
  sizeText?: string;
  priceText?: string;
}

export function parseInstagramCaption(post: RawInstagramMedia): ParsedSpecimenDraft | null {
  const caption = post.caption ?? '';
  if (!caption.trim()) return null;

  // 2行に折り返された英語 Locality: / Location: を結合（例: "Locality: Mina La Collada, Siero,\nAsturias, Spain"）
  const normalizedCaption = caption.replace(
    /^(\s*(?:[•・\-*]\s*)?(?:Locality|Location|Origin)\s*[:：][^\r\n]+,)\s*\r?\n\s*([^\r\n]+)/gim,
    '$1 $2'
  );

  let mineralNameEn = cleanText(stripEmojiAndDecorations(pickLastMatch(normalizedCaption, MINERAL_EN_RE)));
  let localityEn = cleanText(stripEmojiAndDecorations(pickLastMatch(normalizedCaption, LOCALITY_EN_RE)));
  let mineralNameJa = cleanText(stripEmojiAndDecorations(pickLastMatch(normalizedCaption, MINERAL_JA_RE)));
  let localityJa = cleanText(stripEmojiAndDecorations(pickLastMatch(normalizedCaption, LOCALITY_JA_RE)));

  // ラベル付きで不足している場合は、旧投稿のブロック書式からフォールバック抽出
  if ((!localityEn && !localityJa) || (!mineralNameEn && !mineralNameJa)) {
    const fb = extractFallbackHeader(normalizedCaption);
    if (!mineralNameEn) mineralNameEn = fb.mineralNameEn;
    if (!localityEn) localityEn = fb.localityEn;
    if (!mineralNameJa) mineralNameJa = fb.mineralNameJa;
    if (!localityJa) localityJa = fb.localityJa;
  }

  if (!localityEn && !localityJa) {
    return null;
  }

  if (!mineralNameEn && !mineralNameJa) {
    return null;
  }

  const country = resolveCountry(localityEn, localityJa);
  if (!country) {
    return null;
  }

  const rawMineEn = extractMineNameEn(localityEn, country.nameEn);
  const rawMineJa = extractMineNameJa(localityJa, country.nameJa);
  const knownMine = findKnownMine(country.code, localityEn, localityJa, rawMineEn, rawMineJa);

  const mineKey = knownMine
    ? knownMine.key
    : buildMineSlug(country.code, rawMineEn || rawMineJa || country.nameEn);
  const mineNameJa = knownMine ? knownMine.mineNameJa : rawMineJa || rawMineEn || `${country.nameJa}の産地`;
  const mineNameEn = knownMine ? knownMine.mineNameEn : rawMineEn || rawMineJa || country.nameEn;
  const regionName = knownMine
    ? knownMine.regionName
    : extractRegionName(localityEn, localityJa, country.nameJa);

  const sizeMatch = caption.match(SIZE_RE);
  const priceMatch = caption.match(PRICE_RE);

  const linkInfo = normalizeInstagramUrl(post.permalink);
  const thumbnailUrl =
    post.media_type === 'VIDEO'
      ? post.thumbnail_url || post.media_url
      : post.media_url || post.thumbnail_url;

  return {
    id: post.id,
    shortcode: linkInfo.shortcode,
    permalink: linkInfo.canonicalUrl,
    thumbnailUrl,
    caption,
    timestamp: post.timestamp || new Date().toISOString(),
    mineralNameJa: mineralNameJa || mineralNameEn,
    mineralNameEn: mineralNameEn || mineralNameJa,
    mineralTypes: extractMineralTypes(mineralNameEn, mineralNameJa),
    localityJa,
    localityEn,
    countryCode: country.code,
    countryNameJa: country.nameJa,
    countryNameEn: country.nameEn,
    regionName,
    mineKey,
    mineNameJa,
    mineNameEn,
    knownLat: knownMine?.lat,
    knownLng: knownMine?.lng,
    countryCenterLat: country.center[0],
    countryCenterLng: country.center[1],
    sizeText: sizeMatch ? cleanText(sizeMatch[1]) : undefined,
    priceText: priceMatch ? cleanText(priceMatch[1]) : undefined,
  };
}

export function draftToSpecimenRecord(
  draft: ParsedSpecimenDraft,
  coords: {
    lat: number;
    lng: number;
    source: SpecimenRecord['geocodeSource'];
  }
): SpecimenRecord {
  return {
    id: draft.id,
    shortcode: draft.shortcode,
    permalink: draft.permalink,
    thumbnailUrl: draft.thumbnailUrl,
    caption: draft.caption,
    timestamp: draft.timestamp,
    mineralNameJa: draft.mineralNameJa,
    mineralNameEn: draft.mineralNameEn,
    mineralTypes: draft.mineralTypes,
    localityJa: draft.localityJa,
    localityEn: draft.localityEn,
    countryCode: draft.countryCode,
    countryNameJa: draft.countryNameJa,
    countryNameEn: draft.countryNameEn,
    regionName: draft.regionName,
    mineKey: draft.mineKey,
    mineNameJa: draft.mineNameJa,
    mineNameEn: draft.mineNameEn,
    lat: coords.lat,
    lng: coords.lng,
    geocodeSource: coords.source,
    sizeText: draft.sizeText,
    priceText: draft.priceText,
  };
}
