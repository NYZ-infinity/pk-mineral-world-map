import { describe, expect, it } from 'vitest';
import { parseInstagramCaption } from '../captionParser';

describe('parseInstagramCaption', () => {
  it('英語・日本語ラベル付き投稿（アメリカ・オハイオ州クレイセンター）を正確に解析できる', () => {
    const draft = parseInstagramCaption({
      id: '1',
      permalink: 'https://www.instagram.com/pk_mineral_collection/reel/Dhh_3WMigVR/',
      media_type: 'VIDEO',
      thumbnail_url: 'https://example.com/1.jpg',
      timestamp: '2026-12-28T10:00:00.000Z',
      caption: `______________________________
Mineral: Fluorite with Celestine on Dolomite
Locality: Clay Center, Allen Township, Ottawa County, Ohio, USA

鉱物名：フローライト、セレスタイト（ドロマイト母岩）
産地：アメリカ合衆国 オハイオ州 オタワ郡 アレン郡区 クレイセンター

Size & Weight: 32.6 × 25.7 × 19.7 mm / 20.4 g
¥5,000-(送料別)`,
    });

    expect(draft).not.toBeNull();
    expect(draft!.countryCode).toBe('US');
    expect(draft!.mineKey).toBe('us:clay_center');
    expect(draft!.shortcode).toBe('Dhh_3WMigVR');
    expect(draft!.permalink).toBe('https://www.instagram.com/reel/Dhh_3WMigVR/');
    expect(draft!.mineralTypes).toContain('フローライト（蛍石）');
    expect(draft!.mineralTypes).toContain('セレスタイト（天青石）');
  });

  it('冒頭ラベル省略・末尾再掲パターン（ジンバブエ・チブク鉱山）を解析できる', () => {
    const draft = parseInstagramCaption({
      id: '2',
      permalink: 'https://www.instagram.com/pk_mineral_collection/reel/DheiCxPiPKf/',
      caption: `______________________________
Amethyst (var. Quartz) with Smoky Quartz & Hematite inclusions
Chibuku Mine, Chiredzi District, Masvingo Province, Zimbabwe

鉱物名： アメジスト（紫水晶／スモーキー・赤鉄鉱内包）
産地： ジンバブエ共和国 マスビンゴ州 チレジ地区 チブク鉱山

本文テキスト...

Mineral: Amethyst (var. Quartz) with Smoky Quartz & Hematite inclusions
Locality: Chibuku Mine, Chiredzi District, Masvingo Province, Zimbabwe
Size & Weight: 45.1 × 83.0 × 25.3 mm / 115.9 g`,
    });

    expect(draft).not.toBeNull();
    expect(draft!.countryCode).toBe('ZW');
    expect(draft!.mineKey).toBe('zw:chibuku_mine');
    expect(draft!.mineralTypes).toContain('アメジスト（紫水晶）');
    expect(draft!.mineralTypes).toContain('ヘマタイト（赤鉄鉱）');
  });

  it('日本語先行・日本国名省略パターン（尾去沢鉱山）を解析できる', () => {
    const draft = parseInstagramCaption({
      id: '3',
      permalink: 'https://www.instagram.com/pk_mineral_collection/reel/DhMySTlCP5Q/',
      caption: `____________________________________
鉱物名： 菱マンガン鉱（ロードクロサイト）
産地:秋田県鹿角市 尾去沢鉱山

Mineral: Rhodochrosite
Locality: Osarizawa Mine, Kazuno City, Akita Prefecture, Japan`,
    });

    expect(draft).not.toBeNull();
    expect(draft!.countryCode).toBe('JP');
    expect(draft!.mineKey).toBe('jp:osarizawa_mine');
    expect(draft!.mineralTypes).toContain('ロードクロサイト（菱マンガン鉱）');
  });

  it('英語Localityがなく日本語に都道府県名のみある国産投稿でも日本に分類できる', () => {
    const draft = parseInstagramCaption({
      id: '3b',
      permalink: 'https://www.instagram.com/reel/TESTJP123/',
      caption: `鉱物名： 蛍石
産地： 岐阜県中津川市 苗木地区`,
    });

    expect(draft).not.toBeNull();
    expect(draft!.countryCode).toBe('JP');
    expect(draft!.mineKey).toBe('jp:naegi_district');
  });

  it('ポケット・鉱脈表記があっても親鉱山（レディ・アナベラ鉱山）に集約する', () => {
    const draft = parseInstagramCaption({
      id: '4',
      permalink: 'https://www.instagram.com/pk_mineral_collection/reel/DhFsqeviZEh/',
      caption: `Mineral: Fluorite
Locality: Purple Rain Pocket, Fairy Hole Vein, Lady Annabella Mine, Eastgate Quarry, Eastgate, Stanhope, County Durham, England, UK
鉱物名： フローライト（蛍石）
産地:イギリス イングランド ダラム州 スタンホープ イーストゲート イーストゲート採石場 レディ・アナベラ鉱山 フェアリー・ホール鉱脈 パープル・レイン・ポケット`,
    });

    expect(draft).not.toBeNull();
    expect(draft!.countryCode).toBe('GB');
    expect(draft!.mineKey).toBe('gb:lady_annabella_mine');
    expect(draft!.mineNameJa).toBe('レディ・アナベラ鉱山');
  });

  it('残り4件の実投稿（タンザニア・中国・ナミビア・コンゴ）を正確に解決できる', () => {
    const samples = [
      {
        id: 'tz',
        caption: 'Mineral: Oligoclase (var. Sunstone)\nLocality: Uluguru Mountains, Morogoro Region, Tanzania\n鉱物名：灰曹長石（サンストーン）\n産地：タンザニア連合共和国 モロゴロ州 ウルグル山地',
        country: 'TZ',
        mineKey: 'tz:uluguru_mountains',
      },
      {
        id: 'cn',
        caption: 'Mineral: Gibbsite\nLocality: Qinglong Mine (Dachang Mine), Dachang Sb ore field, Qinglong County, Qianxinan, Guizhou, China\n鉱物名：ギブサイト\n産地:中華人民共和国 貴州省 晴隆県 晴隆鉱山',
        country: 'CN',
        mineKey: 'cn:qinglong_mine',
      },
      {
        id: 'na',
        caption: 'Mineral: Cerussite\nLocality: Tsumeb Mine, Tsumeb, Oshikoto Region, Namibia\n鉱物名：白鉛鉱\n産地:ナミビア共和国 オシコト州 ツメブ ツメブ鉱山',
        country: 'NA',
        mineKey: 'na:tsumeb_mine',
      },
      {
        id: 'cd',
        caption: 'Mineral: Cuprite & Malachite\nLocality: Katanga Copper Crescent, Haut-Katanga, DR Congo\n鉱物名：赤銅鉱・孔雀石\n産地：コンゴ民主共和国 上カタンガ州 カタンガ・カッパー・クレセント',
        country: 'CD',
        mineKey: 'cd:katanga_copper_crescent',
      },
    ];

    for (const s of samples) {
      const parsed = parseInstagramCaption({ id: s.id, caption: s.caption });
      expect(parsed).not.toBeNull();
      expect(parsed!.countryCode).toBe(s.country);
      expect(parsed!.mineKey).toBe(s.mineKey);
    }
  });

  it('産地・鉱物情報のない告知投稿は null としてスキップする', () => {
    const draft = parseInstagramCaption({
      id: 'notice',
      caption: '今週末のライブ配信のお知らせです！土曜21時から開催します。',
    });
    expect(draft).toBeNull();
  });

  it('旧投稿の揺れ表記（Location: / • Mineral Name: / Specimen: / 国旗付き / ブロック書式）を解析できる', () => {
    const locLabel = parseInstagramCaption({
      id: 'old1',
      caption: '______________________________\nMineral: Fluorite\nLocation: Yaogangxian Mine, Chenzhou, Hunan, China\nフローライト\n中国湖南省ヤオガンシャン鉱山産',
    });
    expect(locLabel?.countryCode).toBe('CN');
    expect(locLabel?.mineKey).toBe('cn:yaogangxian_mine');

    const bullet = parseInstagramCaption({
      id: 'old2',
      caption: '______________________\n• Mineral Name: Himalayan Quartz with Albite\n• Locality: Manihar, Kullu District, Himachal Pradesh, India',
    });
    expect(bullet?.countryCode).toBe('IN');
    expect(bullet?.mineKey).toBe('in:manihar_kullu');

    const specimen = parseInstagramCaption({
      id: 'old3',
      caption: '_________________________________\nSpecimen: Himalayan Faden Quartz (Matrix)\nLocality: Zhob District, Balochistan, Pakistan🇵🇰',
    });
    expect(specimen?.countryCode).toBe('PK');
    expect(specimen?.mineKey).toBe('pk:zhob_balochistan');

    const block = parseInstagramCaption({
      id: 'old4',
      caption: '______________________\nWulfenite\nRed Cloud Mine, Silver District,\nTrigo Mts, La Paz Co., Arizona, USA🇺🇸\nウルフェナイト（彩水鉛鉱）\n米国 アリゾナ州',
    });
    expect(block?.countryCode).toBe('US');
    expect(block?.mineKey).toBe('us:red_cloud_mine');
    expect(block?.mineralTypes).toContain('ウルフェナイト（モリブデン鉛鉱）');

    const jaOnly = parseInstagramCaption({
      id: 'old5',
      caption: 'シャンファーリン フローライト\n湖南省 中国産\n\nガラスのような透明感です',
    });
    expect(jaOnly?.countryCode).toBe('CN');
    expect(jaOnly?.mineralTypes).toContain('フローライト（蛍石）');
  });
});
