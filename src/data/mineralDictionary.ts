interface MineralDictEntry {
  canonical: string;
  patterns: RegExp[];
}

const MINERAL_DICTIONARY: MineralDictEntry[] = [
  { canonical: 'アメジスト（紫水晶）', patterns: [/\bamethyst\b/i, /アメジスト/, /紫水晶/] },
  { canonical: 'フローライト（蛍石）', patterns: [/\bfluorite\b/i, /フローライト/, /蛍石/] },
  { canonical: 'クォーツ（水晶）', patterns: [/\bquartz\b/i, /\bfaden\b/i, /\bphantom\b/i, /クォーツ/, /水晶/, /ファーデン/, /ファントム/] },
  { canonical: 'スモーキークォーツ（煙水晶）', patterns: [/\bsmoky\s*quartz\b/i, /スモーキー/, /煙水晶/] },
  { canonical: 'シトリン（黄水晶）', patterns: [/\bcitrine\b/i, /シトリン/, /黄水晶/] },
  { canonical: 'ローズクォーツ（紅水晶）', patterns: [/\brose\s*quartz\b/i, /ローズクォーツ/, /紅水晶/] },
  { canonical: 'カルセドニー（玉髄）', patterns: [/\bchalcedony\b/i, /カルセドニー/, /玉髄/] },
  { canonical: 'アゲート（瑪瑙）', patterns: [/\bagate\b/i, /アゲート/, /瑪瑙/, /メノウ/] },
  { canonical: 'ジャスパー（碧玉）', patterns: [/\bjasper\b/i, /ジャスパー/, /碧玉/] },
  { canonical: 'オパール（蛋白石）', patterns: [/\bopal\b/i, /オパール/, /蛋白石/] },
  { canonical: 'セレスタイト（天青石）', patterns: [/\bcelest(ine|ite)\b/i, /セレスタイト/, /天青石/] },
  { canonical: 'ドロマイト（苦灰石）', patterns: [/\bdolomite\b/i, /ドロマイト/, /苦灰石/, /苦灰岩/] },
  { canonical: 'カルサイト（方解石）', patterns: [/\bcalcite\b/i, /カルサイト/, /方解石/] },
  { canonical: 'アラゴナイト（霰石）', patterns: [/\baragonite\b/i, /アラゴナイト/, /霰石/] },
  { canonical: 'バライト（重晶石）', patterns: [/\bbar(y|i)te\b/i, /バライト/, /重晶石/] },
  { canonical: 'ジプサム（石膏・セレナイト）', patterns: [/\bgypsum\b/i, /\bselenite\b/i, /ジプサム/, /セレナイト/, /石膏/] },
  { canonical: 'ロードクロサイト（菱マンガン鉱）', patterns: [/\brhodochrosite\b/i, /ロードクロサイト/, /菱マンガン鉱/] },
  { canonical: 'ロードナイト（バラ輝石）', patterns: [/\brhodonite\b/i, /ロードナイト/, /バラ輝石/] },
  { canonical: 'セルサイト（白鉛鉱）', patterns: [/\bcerussite\b/i, /セルサイト/, /白鉛鉱/] },
  { canonical: 'ギブサイト（ギブス石）', patterns: [/\bgibbsite\b/i, /ギブサイト/, /ギブス石/] },
  { canonical: 'ヘマタイト（赤鉄鉱）', patterns: [/\bhematite\b/i, /ヘマタイト/, /赤鉄鉱/] },
  { canonical: 'ゲーサイト（針鉄鉱）', patterns: [/\bgoethite\b/i, /ゲーサイト/, /針鉄鉱/] },
  { canonical: 'サンストーン（日長石・灰曹長石）', patterns: [/\bsunstone\b/i, /\boligoclase\b/i, /サンストーン/, /灰曹長石/, /日長石/] },
  { canonical: 'ムーンストーン（月長石）', patterns: [/\bmoonstone\b/i, /ムーンストーン/, /月長石/] },
  { canonical: 'フェルドスパー（長石）', patterns: [/\bfeldspar\b/i, /\balbite\b/i, /\bmicrocline\b/i, /\borthoclase\b/i, /\blabradorite\b/i, /\bamazonite\b/i, /長石/, /アルバイト/, /マイクロクリン/, /アマゾナイト/, /ラブラドライト/] },
  { canonical: 'キュプライト（赤銅鉱）', patterns: [/\bcuprite\b/i, /キュプライト/, /赤銅鉱/] },
  { canonical: 'マラカイト（孔雀石）', patterns: [/\bmalachite\b/i, /マラカイト/, /孔雀石/] },
  { canonical: 'アズライト（藍銅鉱）', patterns: [/\bazurite\b/i, /アズライト/, /藍銅鉱/] },
  { canonical: 'ダイオプテーズ（翠銅鉱）', patterns: [/\bdioptase\b/i, /ダイオプテーズ/, /翠銅鉱/] },
  { canonical: 'クリソコラ（珪孔雀石）', patterns: [/\bchrysocolla\b/i, /クリソコラ/, /珪孔雀石/] },
  { canonical: 'シャッタカイト', patterns: [/\bshattuckite\b/i, /シャッタカイト/] },
  { canonical: 'ブロシャンタイト', patterns: [/\bbrochantite\b/i, /ブロシャンタイト/] },
  { canonical: 'エピドート（緑簾石）', patterns: [/\bepidote\b/i, /エピドート/, /緑簾石/] },
  { canonical: 'トルマリン（電気石）', patterns: [/\btourmaline\b/i, /\belbaite\b/i, /\bschorl\b/i, /\bindicolite\b/i, /\brubellite\b/i, /トルマリン/, /電気石/] },
  { canonical: 'ベリル（緑柱石・アクアマリン等）', patterns: [/\bberyl\b/i, /\baquamarine\b/i, /\bemerald\b/i, /\bmorganite\b/i, /\bheliodor\b/i, /\bgoshenite\b/i, /ベリル/, /アクアマリン/, /エメラルド/, /モルガナイト/, /緑柱石/] },
  { canonical: 'トパーズ（黄玉）', patterns: [/\btopaz\b/i, /トパーズ/, /黄玉/] },
  { canonical: 'ガーネット（柘榴石）', patterns: [/\bgarnet\b/i, /\balmandine\b/i, /\bspessartine\b/i, /\bgrossular\b/i, /\bandradite\b/i, /\bdemantoid\b/i, /\bpyrope\b/i, /\buvarovite\b/i, /ガーネット/, /柘榴石/, /スペサルティン/, /グロッシュラー/, /デマントイド/] },
  { canonical: 'パイライト（黄鉄鉱）', patterns: [/\bpyrite\b/i, /パイライト/, /黄鉄鉱/] },
  { canonical: 'マーカサイト（白鉄鉱）', patterns: [/\bmarcasite\b/i, /マーカサイト/, /白鉄鉱/] },
  { canonical: 'カルコパイライト（黄銅鉱）', patterns: [/\bchalcopyrite\b/i, /カルコパイライト/, /黄銅鉱/] },
  { canonical: 'ガレナ（方鉛鉱）', patterns: [/\bgalena\b/i, /ガレナ/, /方鉛鉱/] },
  { canonical: 'スファレライト（閃亜鉛鉱）', patterns: [/\bsphalerite\b/i, /スファレライト/, /閃亜鉛鉱/] },
  { canonical: 'スティビナイト（輝安鉱）', patterns: [/\bstibnite\b/i, /スティビナイト/, /輝安鉱/] },
  { canonical: 'モリブデナイト（輝水鉛鉱）', patterns: [/\bmolybdenite\b/i, /モリブデナイト/, /輝水鉛鉱/] },
  { canonical: 'ボーンアイト（斑銅鉱）', patterns: [/\bbornite\b/i, /斑銅鉱/] },
  { canonical: '自然銅（カッパー）', patterns: [/\bnative\s+copper\b/i, /自然銅/] },
  { canonical: '自然銀（シルバー）', patterns: [/\bnative\s+silver\b/i, /自然銀/] },
  { canonical: '自然金（ゴールド）', patterns: [/\bnative\s+gold\b/i, /自然金/] },
  { canonical: '自然硫黄（サルファー）', patterns: [/\bsulfur\b/i, /\bsulphur\b/i, /硫黄/] },
  { canonical: 'ビスマス（蒼鉛）', patterns: [/\bbismuth\b/i, /ビスマス/, /蒼鉛/] },
  { canonical: 'スミソナイト（菱亜鉛鉱）', patterns: [/\bsmithsonite\b/i, /スミソナイト/, /菱亜鉛鉱/] },
  { canonical: 'ヘミモルファイト（異極鉱）', patterns: [/\bhemimorphite\b/i, /ヘミモルファイト/, /異極鉱/] },
  { canonical: 'アダムマイト（アダム鉱）', patterns: [/\badamite\b/i, /アダムマイト/, /アダム鉱/] },
  { canonical: 'バナディナイト（褐鉛鉱）', patterns: [/\bvanadinite\b/i, /バナディナイト/, /褐鉛鉱/] },
  { canonical: 'ウルフェナイト（モリブデン鉛鉱）', patterns: [/\bwulfenite\b/i, /ウルフェナイト/, /モリブデン鉛鉱/] },
  { canonical: 'ミメタイト（ミメット鉱）', patterns: [/\bmimetite\b/i, /ミメタイト/, /ミメット鉱/] },
  { canonical: 'パイロモルファイト（緑鉛鉱）', patterns: [/\bpyromorphite\b/i, /パイロモルファイト/, /緑鉛鉱/] },
  { canonical: 'クロコイト（紅鉛鉱）', patterns: [/\bcrocoite\b/i, /クロコイト/, /紅鉛鉱/] },
  { canonical: 'アングレサイト（硫酸鉛鉱）', patterns: [/\banglesite\b/i, /アングレサイト/, /硫酸鉛鉱/] },
  { canonical: 'アパタイト（燐灰石）', patterns: [/\bapatite\b/i, /アパタイト/, /燐灰石/] },
  { canonical: 'タンザナイト（灰簾石）', patterns: [/\btanzanite\b/i, /\bzoisite\b/i, /タンザナイト/, /ゾイサイト/, /灰簾石/] },
  { canonical: 'カイヤナイト（藍晶石）', patterns: [/\bkyanite\b/i, /カイヤナイト/, /藍晶石/] },
  { canonical: 'ダンビュライト（ダンブリ石）', patterns: [/\bdanburite\b/i, /ダンビュライト/, /ダンブリ石/] },
  { canonical: 'ペリドット（橄欖石）', patterns: [/\bperidot\b/i, /\bolivine\b/i, /ペリドット/, /橄欖石/, /カンラン石/] },
  { canonical: 'ジルコン（風信子石）', patterns: [/\bzircon\b/i, /ジルコン/] },
  { canonical: 'スポジュメン（クンツァイト等）', patterns: [/\bspodumene\b/i, /\bkunzite\b/i, /\bhiddenite\b/i, /スポジュメン/, /クンツァイト/, /ヒデナイト/] },
  { canonical: 'プレナイト（葡萄石）', patterns: [/\bprehnite\b/i, /プレナイト/, /葡萄石/] },
  { canonical: 'ゼオライト（沸石・アポフィライト等）', patterns: [/\bzeolite\b/i, /\bapophyllite\b/i, /\bstilbite\b/i, /\bheulandite\b/i, /\bscolecite\b/i, /\bnatrolite\b/i, /\bcavand?site\b/i, /\bcavansite\b/i, /アポフィライト/, /スティルバイト/, /束沸石/, /魚眼石/, /沸石/, /カバンサイト/] },
  { canonical: 'マイカ（雲母・ムスコバイト等）', patterns: [/\bmica\b/i, /\bmuscovite\b/i, /\blepidolite\b/i, /\bbiotite\b/i, /白雲母/, /ムスコバイト/, /レピドライト/, /リチア雲母/, /黒雲母/, /雲母/] },
  { canonical: 'スピネル（尖晶石）', patterns: [/\bspinel\b/i, /スピネル/, /尖晶石/] },
  { canonical: 'コランダム（ルビー・サファイア）', patterns: [/\bcorundum\b/i, /\bruby\b/i, /\bsapphire\b/i, /コランダム/, /ルビー/, /サファイア/, /鋼玉/] },
  { canonical: 'シデライト（菱鉄鉱）', patterns: [/\bsiderite\b/i, /シデライト/, /菱鉄鉱/] },
  { canonical: 'マグネタイト（磁鉄鉱）', patterns: [/\bmagnetite\b/i, /マグネタイト/, /磁鉄鉱/] },
  { canonical: 'ルチル（金紅石）', patterns: [/\brutile\b/i, /ルチル/, /金紅石/] },
  { canonical: 'イルメナイト（チタン鉄鉱）', patterns: [/\bilmenite\b/i, /イルメナイト/, /チタン鉄鉱/] },
  { canonical: 'アナテース（鋭錐石）', patterns: [/\banatase\b/i, /アナテース/, /鋭錐石/] },
  { canonical: 'ブルッカイト（板チタン石）', patterns: [/\bbrookite\b/i, /ブルッカイト/, /板チタン石/] },
  { canonical: 'キャシテライト（錫石）', patterns: [/\bcassiterite\b/i, /キャシテライト/, /錫石/] },
  { canonical: 'ウルフラマイト（鉄マンガン重石）', patterns: [/\bwolframite\b/i, /\bhubnerite\b/i, /\bferberite\b/i, /ウルフラマイト/, /鉄マンガン重石/] },
  { canonical: 'シーライト（灰重石）', patterns: [/\bscheelite\b/i, /シーライト/, /灰重石/] },
  { canonical: 'エリスライト（コバルト華）', patterns: [/\berythrite\b/i, /エリスライト/, /コバルト華/] },
  { canonical: 'リアルガー（鶏冠石）', patterns: [/\brealgar\b/i, /リアルガー/, /鶏冠石/] },
  { canonical: 'オーピメント（雄黄）', patterns: [/\borpiment\b/i, /オーピメント/, /雄黄/] },
  { canonical: 'シナバー（辰砂）', patterns: [/\bcinnabar\b/i, /シナバー/, /辰砂/] },
  { canonical: 'ターコイズ（トルコ石）', patterns: [/\bturquoise\b/i, /ターコイズ/, /トルコ石/] },
  { canonical: 'ラピスラズリ（青金石）', patterns: [/\blapis\s+lazuli\b/i, /\blazurite\b/i, /ラピスラズリ/, /青金石/] },
  { canonical: 'クリソベリル（金緑石）', patterns: [/\bchrysoberyl\b/i, /\balexandrite\b/i, /クリソベリル/, /アレキサンドライト/] },
  { canonical: 'ベスビアナイト（ベスブ石）', patterns: [/\bvesuvianite\b/i, /\bidocrase\b/i, /ベスビアナイト/, /ベスブ石/] },
  { canonical: 'ダイオプサイド（透輝石）', patterns: [/\bdiopside\b/i, /ダイオプサイド/, /透輝石/] },
  { canonical: 'ヘデンベルガイト（灰鉄輝石）', patterns: [/\bhedenbergite\b/i, /ヘデンベルガイト/, /灰鉄輝石/] },
  { canonical: 'アクチノライト（緑閃石）', patterns: [/\bactinolite\b/i, /アクチノライト/, /緑閃石/] },
  { canonical: 'パイロキシン・エジリン', patterns: [/\baegirine\b/i, /エジリン/] },
  { canonical: 'ラリマー（ペクトライト）', patterns: [/\blarimar\b/i, /\bpectolite\b/i, /ラリマー/, /ペクトライト/] },
  { canonical: 'チャロアイト', patterns: [/\bcharoite\b/i, /チャロアイト/] },
  { canonical: 'スギライト（杉石）', patterns: [/\bsugilite\b/i, /スギライト/, /杉石/] },
  { canonical: 'ビビアナイト（藍鉄鉱）', patterns: [/\bvivianite\b/i, /ビビアナイト/, /藍鉄鉱/] },
  { canonical: 'バリサイト', patterns: [/\bvariscite\b/i, /バリサイト/] },
  { canonical: 'ウェーブライト（銀星石）', patterns: [/\bwavellite\b/i, /ウェーブライト/, /銀星石/] },
  { canonical: 'トールベルナイト（燐銅ウラン石）', patterns: [/\btorbernite\b/i, /燐銅ウラン石/] },
  { canonical: 'コバルトカルサイト', patterns: [/\bcobaltoan\s+calcite\b/i, /\bcobalt\s+calcite\b/i, /コバルトカルサイト/] },
];

export function extractMineralTypes(mineralNameEn: string, mineralNameJa: string): string[] {
  const combined = `${mineralNameEn} ${mineralNameJa}`.trim();
  if (!combined) return ['未分類'];

  const found = new Set<string>();
  for (const entry of MINERAL_DICTIONARY) {
    if (entry.patterns.some((regex) => regex.test(combined))) {
      found.add(entry.canonical);
    }
  }

  // アメジストやスモーキーが含まれていても「クォーツ」単体として重複追加しすぎないための調整
  // （ただし、明示的に別結晶のクォーツが併記されている場合は残す）
  if (found.size > 0) {
    return Array.from(found);
  }

  // 辞書未登録の鉱物名を日本語または英語からフォールバック抽出
  const fallbackSource = (mineralNameJa || mineralNameEn)
    .replace(/[（(][^）)]*[）)]/g, '')
    .split(/[、・＆&／/,]|(?:\s+(?:with|on|and)\s+)/i)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && token.length <= 28);

  if (fallbackSource.length > 0) {
    return Array.from(new Set(fallbackSource));
  }

  return ['その他鉱物'];
}
