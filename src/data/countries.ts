import type { CountryMaster } from '../types/mineral';

export const COUNTRIES: CountryMaster[] = [
  {
    code: 'JP',
    nameJa: '日本',
    nameEn: 'Japan',
    aliases: ['japan', '日本', '日本国'],
    center: [36.2, 138.2],
    bounds: [[24.0, 122.9], [45.6, 146.0]],
  },
  {
    code: 'US',
    nameJa: 'アメリカ合衆国',
    nameEn: 'USA',
    aliases: ['usa', 'u.s.a.', 'united states', 'united states of america', 'us', 'アメリカ合衆国', 'アメリカ', '米国'],
    center: [39.8, -98.5],
    bounds: [[24.5, -125.0], [49.4, -66.9]],
  },
  {
    code: 'GB',
    nameJa: 'イギリス',
    nameEn: 'UK',
    aliases: [
      'uk', 'u.k.', 'united kingdom', 'great britain', 'england', 'scotland', 'wales', 'cornwall',
      'イギリス', '英国', 'イングランド', 'スコットランド', 'ウェールズ',
    ],
    center: [54.0, -2.5],
    bounds: [[49.9, -8.6], [58.7, 1.8]],
  },
  {
    code: 'CN',
    nameJa: '中国',
    nameEn: 'China',
    aliases: ['china', 'p.r. china', 'pr china', 'prc', 'people\'s republic of china', 'tibet', '中華人民共和国', '中国', 'チベット'],
    center: [35.0, 104.2],
    bounds: [[18.1, 73.5], [53.6, 135.1]],
  },
  {
    code: 'CD',
    nameJa: 'コンゴ民主共和国',
    nameEn: 'DR Congo',
    aliases: [
      'dr congo', 'd.r. congo', 'drc', 'democratic republic of the congo', 'democratic republic of congo',
      'congo-kinshasa', 'zaire', 'コンゴ民主共和国', 'コンゴ',
    ],
    center: [-4.0, 21.8],
    bounds: [[-13.5, 12.2], [5.4, 31.3]],
  },
  {
    code: 'NA',
    nameJa: 'ナミビア',
    nameEn: 'Namibia',
    aliases: ['namibia', 'ナミビア共和国', 'ナミビア'],
    center: [-22.6, 17.1],
    bounds: [[-29.0, 11.7], [-16.9, 25.3]],
  },
  {
    code: 'ZW',
    nameJa: 'ジンバブエ',
    nameEn: 'Zimbabwe',
    aliases: ['zimbabwe', 'ジンバブエ共和国', 'ジンバブエ'],
    center: [-19.0, 29.2],
    bounds: [[-22.4, 25.2], [-15.6, 33.1]],
  },
  {
    code: 'TZ',
    nameJa: 'タンザニア',
    nameEn: 'Tanzania',
    aliases: ['tanzania', 'united republic of tanzania', 'タンザニア連合共和国', 'タンザニア'],
    center: [-6.4, 34.9],
    bounds: [[-11.8, 29.3], [-1.0, 40.5]],
  },
  {
    code: 'AR',
    nameJa: 'アルゼンチン',
    nameEn: 'Argentina',
    aliases: ['argentina', 'アルゼンチン共和国', 'アルゼンチン'],
    center: [-38.4, -63.6],
    bounds: [[-55.1, -73.6], [-21.8, -53.6]],
  },
  {
    code: 'CA',
    nameJa: 'カナダ',
    nameEn: 'Canada',
    aliases: ['canada', 'カナダ'],
    center: [56.1, -106.3],
    bounds: [[41.7, -141.0], [70.0, -52.6]],
  },
  {
    code: 'CO',
    nameJa: 'コロンビア',
    nameEn: 'Colombia',
    aliases: ['colombia', 'コロンビア共和国', 'コロンビア'],
    center: [4.6, -74.3],
    bounds: [[-4.2, -79.0], [12.5, -66.9]],
  },
  {
    code: 'LA',
    nameJa: 'ラオス',
    nameEn: 'Laos',
    aliases: ['laos', 'lao pdr', 'lao people\'s democratic republic', 'ラオス人民民主共和国', 'ラオス'],
    center: [19.9, 102.5],
    bounds: [[13.9, 100.1], [22.5, 107.7]],
  },
  {
    code: 'NG',
    nameJa: 'ナイジェリア',
    nameEn: 'Nigeria',
    aliases: ['nigeria', 'ナイジェリア連邦共和国', 'ナイジェリア'],
    center: [9.1, 8.7],
    bounds: [[4.2, 2.7], [13.9, 14.7]],
  },
  {
    code: 'NO',
    nameJa: 'ノルウェー',
    nameEn: 'Norway',
    aliases: ['norway', 'ノルウェー王国', 'ノルウェー'],
    center: [61.5, 9.5],
    bounds: [[57.9, 4.6], [71.2, 31.1]],
  },
  {
    code: 'PK',
    nameJa: 'パキスタン',
    nameEn: 'Pakistan',
    aliases: ['pakistan', 'パキスタン・イスラム共和国', 'パキスタン'],
    center: [30.4, 69.3],
    bounds: [[23.7, 60.9], [37.1, 77.8]],
  },
  {
    code: 'SK',
    nameJa: 'スロバキア',
    nameEn: 'Slovakia',
    aliases: ['slovakia', 'slovak republic', 'スロバキア共和国', 'スロバキア'],
    center: [48.7, 19.7],
    bounds: [[47.7, 16.8], [49.6, 22.6]],
  },
  {
    code: 'TR',
    nameJa: 'トルコ',
    nameEn: 'Turkey',
    aliases: ['turkey', 'türkiye', 'turkiye', 'トルコ共和国', 'トルコ'],
    center: [39.0, 35.2],
    bounds: [[35.8, 25.7], [42.1, 44.8]],
  },
  {
    code: 'BR',
    nameJa: 'ブラジル',
    nameEn: 'Brazil',
    aliases: ['brazil', 'brasil', 'ブラジル連邦共和国', 'ブラジル'],
    center: [-14.2, -51.9],
    bounds: [[-33.8, -74.0], [5.3, -34.8]],
  },
  {
    code: 'MX',
    nameJa: 'メキシコ',
    nameEn: 'Mexico',
    aliases: ['mexico', 'méxico', 'メキシコ合衆国', 'メキシコ'],
    center: [23.6, -102.6],
    bounds: [[14.5, -118.4], [32.7, -86.7]],
  },
  {
    code: 'PE',
    nameJa: 'ペルー',
    nameEn: 'Peru',
    aliases: ['peru', 'perú', 'ペルー共和国', 'ペルー'],
    center: [-9.2, -75.0],
    bounds: [[-18.4, -81.3], [-0.0, -68.7]],
  },
  {
    code: 'BO',
    nameJa: 'ボリビア',
    nameEn: 'Bolivia',
    aliases: ['bolivia', 'ボリビア多民族国', 'ボリビア'],
    center: [-16.3, -63.6],
    bounds: [[-22.9, -69.6], [-9.7, -57.5]],
  },
  {
    code: 'CL',
    nameJa: 'チリ',
    nameEn: 'Chile',
    aliases: ['chile', 'チリ共和国', 'チリ'],
    center: [-35.7, -71.5],
    bounds: [[-55.9, -75.6], [-17.5, -66.4]],
  },
  {
    code: 'UY',
    nameJa: 'ウルグアイ',
    nameEn: 'Uruguay',
    aliases: ['uruguay', 'ウルグアイ東方共和国', 'ウルグアイ'],
    center: [-32.5, -55.8],
    bounds: [[-35.0, -58.4], [-30.1, -53.1]],
  },
  {
    code: 'EC',
    nameJa: 'エクアドル',
    nameEn: 'Ecuador',
    aliases: ['ecuador', 'エクアドル共和国', 'エクアドル'],
    center: [-1.8, -78.2],
    bounds: [[-5.0, -81.0], [1.5, -75.2]],
  },
  {
    code: 'MA',
    nameJa: 'モロッコ',
    nameEn: 'Morocco',
    aliases: ['morocco', 'モロッコ王国', 'モロッコ'],
    center: [31.8, -7.1],
    bounds: [[27.6, -13.2], [35.9, -1.0]],
  },
  {
    code: 'MG',
    nameJa: 'マダガスカル',
    nameEn: 'Madagascar',
    aliases: ['madagascar', 'マダガスカル共和国', 'マダガスカル'],
    center: [-18.8, 46.9],
    bounds: [[-25.6, 43.2], [-11.9, 50.5]],
  },
  {
    code: 'ZA',
    nameJa: '南アフリカ',
    nameEn: 'South Africa',
    aliases: ['south africa', 'rsa', '南アフリカ共和国', '南アフリカ'],
    center: [-30.6, 22.9],
    bounds: [[-34.8, 16.5], [-22.1, 32.9]],
  },
  {
    code: 'ZM',
    nameJa: 'ザンビア',
    nameEn: 'Zambia',
    aliases: ['zambia', 'ザンビア共和国', 'ザンビア'],
    center: [-13.1, 27.8],
    bounds: [[-18.1, 22.0], [-8.2, 33.7]],
  },
  {
    code: 'MW',
    nameJa: 'マラウイ',
    nameEn: 'Malawi',
    aliases: ['malawi', 'マラウイ共和国', 'マラウイ'],
    center: [-13.3, 34.3],
    bounds: [[-17.1, 32.7], [-9.4, 35.9]],
  },
  {
    code: 'KE',
    nameJa: 'ケニア',
    nameEn: 'Kenya',
    aliases: ['kenya', 'ケニア共和国', 'ケニア'],
    center: [-0.0, 37.9],
    bounds: [[-4.7, 33.9], [4.6, 41.9]],
  },
  {
    code: 'ET',
    nameJa: 'エチオピア',
    nameEn: 'Ethiopia',
    aliases: ['ethiopia', 'エチオピア連邦民主共和国', 'エチオピア'],
    center: [9.1, 40.5],
    bounds: [[3.4, 33.0], [14.9, 48.0]],
  },
  {
    code: 'AF',
    nameJa: 'アフガニスタン',
    nameEn: 'Afghanistan',
    aliases: ['afghanistan', 'アフガニスタン'],
    center: [33.9, 67.7],
    bounds: [[29.4, 60.5], [38.5, 74.9]],
  },
  {
    code: 'IN',
    nameJa: 'インド',
    nameEn: 'India',
    aliases: ['india', 'インド'],
    center: [20.6, 79.0],
    bounds: [[8.1, 68.2], [35.5, 97.4]],
  },
  {
    code: 'MM',
    nameJa: 'ミャンマー',
    nameEn: 'Myanmar',
    aliases: ['myanmar', 'burma', 'ミャンマー連邦共和国', 'ミャンマー', 'ビルマ'],
    center: [21.9, 96.0],
    bounds: [[9.8, 92.2], [28.5, 101.2]],
  },
  {
    code: 'VN',
    nameJa: 'ベトナム',
    nameEn: 'Vietnam',
    aliases: ['vietnam', 'viet nam', 'ベトナム社会主義共和国', 'ベトナム'],
    center: [14.1, 108.3],
    bounds: [[8.4, 102.1], [23.4, 109.5]],
  },
  {
    code: 'TH',
    nameJa: 'タイ',
    nameEn: 'Thailand',
    aliases: ['thailand', 'タイ王国', 'タイ'],
    center: [15.9, 100.9],
    bounds: [[5.6, 97.3], [20.5, 105.6]],
  },
  {
    code: 'ID',
    nameJa: 'インドネシア',
    nameEn: 'Indonesia',
    aliases: ['indonesia', 'インドネシア共和国', 'インドネシア'],
    center: [-0.8, 113.9],
    bounds: [[-11.0, 95.0], [6.1, 141.0]],
  },
  {
    code: 'PH',
    nameJa: 'フィリピン',
    nameEn: 'Philippines',
    aliases: ['philippines', 'フィリピン共和国', 'フィリピン'],
    center: [12.9, 121.8],
    bounds: [[4.6, 116.9], [21.1, 126.6]],
  },
  {
    code: 'AU',
    nameJa: 'オーストラリア',
    nameEn: 'Australia',
    aliases: ['australia', 'オーストラリア連邦', 'オーストラリア', '豪州'],
    center: [-25.3, 133.8],
    bounds: [[-43.6, 113.3], [-10.7, 153.6]],
  },
  {
    code: 'NZ',
    nameJa: 'ニュージーランド',
    nameEn: 'New Zealand',
    aliases: ['new zealand', 'ニュージーランド'],
    center: [-40.9, 174.9],
    bounds: [[-47.3, 166.4], [-34.4, 178.6]],
  },
  {
    code: 'RU',
    nameJa: 'ロシア',
    nameEn: 'Russia',
    aliases: ['russia', 'russian federation', 'ussr', 'ロシア連邦', 'ロシア'],
    center: [61.5, 95.0],
    bounds: [[41.2, 27.3], [77.7, 179.0]],
  },
  {
    code: 'KZ',
    nameJa: 'カザフスタン',
    nameEn: 'Kazakhstan',
    aliases: ['kazakhstan', 'カザフスタン共和国', 'カザフスタン'],
    center: [48.0, 66.9],
    bounds: [[40.6, 46.5], [55.4, 87.3]],
  },
  {
    code: 'MN',
    nameJa: 'モンゴル',
    nameEn: 'Mongolia',
    aliases: ['mongolia', 'モンゴル国', 'モンゴル'],
    center: [46.9, 103.8],
    bounds: [[41.6, 87.7], [52.1, 119.9]],
  },
  {
    code: 'IR',
    nameJa: 'イラン',
    nameEn: 'Iran',
    aliases: ['iran', 'イラン・イスラム共和国', 'イラン'],
    center: [32.4, 53.7],
    bounds: [[25.1, 44.0], [39.8, 63.3]],
  },
  {
    code: 'LK',
    nameJa: 'スリランカ',
    nameEn: 'Sri Lanka',
    aliases: ['sri lanka', 'スリランカ民主社会主義共和国', 'スリランカ'],
    center: [7.9, 80.8],
    bounds: [[5.9, 79.6], [9.8, 81.9]],
  },
  {
    code: 'NP',
    nameJa: 'ネパール',
    nameEn: 'Nepal',
    aliases: ['nepal', 'ネパール'],
    center: [28.4, 84.1],
    bounds: [[26.3, 80.1], [30.4, 88.2]],
  },
  {
    code: 'KR',
    nameJa: '韓国',
    nameEn: 'South Korea',
    aliases: ['south korea', 'korea', 'republic of korea', '大韓民国', '韓国'],
    center: [35.9, 127.8],
    bounds: [[33.1, 124.6], [38.6, 130.9]],
  },
  {
    code: 'TW',
    nameJa: '台湾',
    nameEn: 'Taiwan',
    aliases: ['taiwan', '台湾'],
    center: [23.7, 121.0],
    bounds: [[21.9, 120.0], [25.3, 122.0]],
  },
  {
    code: 'DE',
    nameJa: 'ドイツ',
    nameEn: 'Germany',
    aliases: ['germany', 'deutschland', 'ドイツ連邦共和国', 'ドイツ'],
    center: [51.2, 10.5],
    bounds: [[47.3, 5.9], [55.1, 15.0]],
  },
  {
    code: 'FR',
    nameJa: 'フランス',
    nameEn: 'France',
    aliases: ['france', 'フランス共和国', 'フランス'],
    center: [46.2, 2.2],
    bounds: [[41.3, -5.1], [51.1, 9.6]],
  },
  {
    code: 'IT',
    nameJa: 'イタリア',
    nameEn: 'Italy',
    aliases: ['italy', 'italia', 'イタリア共和国', 'イタリア'],
    center: [41.9, 12.6],
    bounds: [[36.6, 6.6], [47.1, 18.5]],
  },
  {
    code: 'ES',
    nameJa: 'スペイン',
    nameEn: 'Spain',
    aliases: ['spain', 'españa', 'espana', 'スペイン王国', 'スペイン'],
    center: [40.5, -3.7],
    bounds: [[36.0, -9.3], [43.8, 3.3]],
  },
  {
    code: 'PT',
    nameJa: 'ポルトガル',
    nameEn: 'Portugal',
    aliases: ['portugal', 'ポルトガル共和国', 'ポルトガル'],
    center: [39.4, -8.2],
    bounds: [[37.0, -9.5], [42.2, -6.2]],
  },
  {
    code: 'CH',
    nameJa: 'スイス',
    nameEn: 'Switzerland',
    aliases: ['switzerland', 'swiss', 'スイス連邦', 'スイス'],
    center: [46.8, 8.2],
    bounds: [[45.8, 6.0], [47.8, 10.5]],
  },
  {
    code: 'AT',
    nameJa: 'オーストリア',
    nameEn: 'Austria',
    aliases: ['austria', 'österreich', 'オーストリア共和国', 'オーストリア'],
    center: [47.5, 14.6],
    bounds: [[46.4, 9.5], [49.0, 17.2]],
  },
  {
    code: 'CZ',
    nameJa: 'チェコ',
    nameEn: 'Czech Republic',
    aliases: ['czech republic', 'czechia', 'czechoslovakia', 'チェコ共和国', 'チェコ'],
    center: [49.8, 15.5],
    bounds: [[48.6, 12.1], [51.1, 18.9]],
  },
  {
    code: 'RO',
    nameJa: 'ルーマニア',
    nameEn: 'Romania',
    aliases: ['romania', 'ルーマニア'],
    center: [45.9, 24.9],
    bounds: [[43.6, 20.3], [48.3, 29.7]],
  },
  {
    code: 'BG',
    nameJa: 'ブルガリア',
    nameEn: 'Bulgaria',
    aliases: ['bulgaria', 'ブルガリア共和国', 'ブルガリア'],
    center: [42.7, 25.5],
    bounds: [[41.2, 22.4], [44.2, 28.6]],
  },
  {
    code: 'GR',
    nameJa: 'ギリシャ',
    nameEn: 'Greece',
    aliases: ['greece', 'ギリシャ共和国', 'ギリシャ'],
    center: [39.1, 21.8],
    bounds: [[34.8, 19.4], [41.7, 28.2]],
  },
  {
    code: 'PL',
    nameJa: 'ポーランド',
    nameEn: 'Poland',
    aliases: ['poland', 'ポーランド共和国', 'ポーランド'],
    center: [51.9, 19.1],
    bounds: [[49.0, 14.1], [54.8, 24.2]],
  },
  {
    code: 'HU',
    nameJa: 'ハンガリー',
    nameEn: 'Hungary',
    aliases: ['hungary', 'ハンガリー'],
    center: [47.2, 19.5],
    bounds: [[45.7, 16.1], [48.6, 22.9]],
  },
  {
    code: 'SE',
    nameJa: 'スウェーデン',
    nameEn: 'Sweden',
    aliases: ['sweden', 'スウェーデン王国', 'スウェーデン'],
    center: [60.1, 18.6],
    bounds: [[55.3, 11.1], [69.1, 24.2]],
  },
  {
    code: 'FI',
    nameJa: 'フィンランド',
    nameEn: 'Finland',
    aliases: ['finland', 'フィンランド共和国', 'フィンランド'],
    center: [61.9, 25.7],
    bounds: [[59.8, 20.6], [70.1, 31.6]],
  },
  {
    code: 'UA',
    nameJa: 'ウクライナ',
    nameEn: 'Ukraine',
    aliases: ['ukraine', 'ウクライナ'],
    center: [48.4, 31.2],
    bounds: [[44.4, 22.1], [52.4, 40.2]],
  },
  {
    code: 'RS',
    nameJa: 'セルビア',
    nameEn: 'Serbia',
    aliases: ['serbia', 'セルビア共和国', 'セルビア'],
    center: [44.0, 21.0],
    bounds: [[42.2, 18.8], [46.2, 23.0]],
  },
  {
    code: 'XK',
    nameJa: 'コソボ',
    nameEn: 'Kosovo',
    aliases: ['kosovo', 'コソボ'],
    center: [42.6, 20.9],
    bounds: [[41.9, 20.0], [43.3, 21.8]],
  },
  {
    code: 'BA',
    nameJa: 'ボスニア・ヘルツェゴビナ',
    nameEn: 'Bosnia and Herzegovina',
    aliases: ['bosnia and herzegovina', 'bosnia', 'ボスニア・ヘルツェゴビナ', 'ボスニア'],
    center: [43.9, 17.7],
    bounds: [[42.6, 15.7], [45.3, 19.6]],
  },
  {
    code: 'AM',
    nameJa: 'アルメニア',
    nameEn: 'Armenia',
    aliases: ['armenia', 'アルメニア共和国', 'アルメニア'],
    center: [40.1, 45.0],
    bounds: [[38.8, 43.4], [41.3, 46.6]],
  },
  {
    code: 'GE',
    nameJa: 'ジョージア',
    nameEn: 'Georgia',
    aliases: ['georgia', 'ジョージア'],
    center: [42.3, 43.4],
    bounds: [[41.0, 40.0], [43.6, 46.7]],
  },
  {
    code: 'OM',
    nameJa: 'オマーン',
    nameEn: 'Oman',
    aliases: ['oman', 'オマーン国', 'オマーン'],
    center: [21.5, 55.9],
    bounds: [[16.6, 52.0], [26.4, 59.8]],
  },
  {
    code: 'SA',
    nameJa: 'サウジアラビア',
    nameEn: 'Saudi Arabia',
    aliases: ['saudi arabia', 'サウジアラビア王国', 'サウジアラビア'],
    center: [23.9, 45.1],
    bounds: [[16.4, 34.5], [32.2, 55.7]],
  },
  {
    code: 'EG',
    nameJa: 'エジプト',
    nameEn: 'Egypt',
    aliases: ['egypt', 'エジプト・アラブ共和国', 'エジプト'],
    center: [26.8, 30.8],
    bounds: [[22.0, 24.7], [31.7, 36.9]],
  },
  {
    code: 'DZ',
    nameJa: 'アルジェリア',
    nameEn: 'Algeria',
    aliases: ['algeria', 'アルジェリア民主人民共和国', 'アルジェリア'],
    center: [28.0, 1.7],
    bounds: [[18.9, -8.7], [37.1, 12.0]],
  },
  {
    code: 'TN',
    nameJa: 'チュニジア',
    nameEn: 'Tunisia',
    aliases: ['tunisia', 'チュニジア共和国', 'チュニジア'],
    center: [33.9, 9.5],
    bounds: [[30.2, 7.5], [37.3, 11.6]],
  },
  {
    code: 'CG',
    nameJa: 'コンゴ共和国',
    nameEn: 'Republic of the Congo',
    aliases: ['republic of the congo', 'congo-brazzaville', 'コンゴ共和国'],
    center: [-0.2, 15.8],
    bounds: [[-5.0, 11.2], [3.7, 18.6]],
  },
  {
    code: 'MZ',
    nameJa: 'モザンビーク',
    nameEn: 'Mozambique',
    aliases: ['mozambique', 'モザンビーク共和国', 'モザンビーク'],
    center: [-18.7, 35.5],
    bounds: [[-26.9, 30.2], [-10.5, 40.8]],
  },
  {
    code: 'AO',
    nameJa: 'アンゴラ',
    nameEn: 'Angola',
    aliases: ['angola', 'アンゴラ共和国', 'アンゴラ'],
    center: [-11.2, 17.9],
    bounds: [[-18.0, 11.7], [-4.4, 24.1]],
  },
  {
    code: 'BW',
    nameJa: 'ボツワナ',
    nameEn: 'Botswana',
    aliases: ['botswana', 'ボツワナ共和国', 'ボツワナ'],
    center: [-22.3, 24.7],
    bounds: [[-26.9, 20.0], [-17.8, 29.4]],
  },
  {
    code: 'CM',
    nameJa: 'カメルーン',
    nameEn: 'Cameroon',
    aliases: ['cameroon', 'カメルーン共和国', 'カメルーン'],
    center: [7.4, 12.4],
    bounds: [[1.7, 8.5], [13.1, 16.2]],
  },
  {
    code: 'GA',
    nameJa: 'ガボン',
    nameEn: 'Gabon',
    aliases: ['gabon', 'ガボン共和国', 'ガボン'],
    center: [-0.8, 11.6],
    bounds: [[-3.9, 8.7], [2.3, 14.5]],
  },
  {
    code: 'GH',
    nameJa: 'ガーナ',
    nameEn: 'Ghana',
    aliases: ['ghana', 'ガーナ共和国', 'ガーナ'],
    center: [7.9, -1.0],
    bounds: [[4.7, -3.3], [11.2, 1.2]],
  },
  {
    code: 'ML',
    nameJa: 'マリ',
    nameEn: 'Mali',
    aliases: ['mali', 'マリ共和国', 'マリ'],
    center: [17.6, -4.0],
    bounds: [[10.1, -12.2], [25.0, 4.2]],
  },
  {
    code: 'NE',
    nameJa: 'ニジェール',
    nameEn: 'Niger',
    aliases: ['niger', 'ニジェール共和国', 'ニジェール'],
    center: [17.6, 8.1],
    bounds: [[11.7, 0.2], [23.5, 16.0]],
  },
  {
    code: 'SD',
    nameJa: 'スーダン',
    nameEn: 'Sudan',
    aliases: ['sudan', 'スーダン共和国', 'スーダン'],
    center: [12.9, 30.2],
    bounds: [[8.7, 21.8], [22.2, 38.6]],
  },
  {
    code: 'SO',
    nameJa: 'ソマリア',
    nameEn: 'Somalia',
    aliases: ['somalia', 'ソマリア'],
    center: [5.2, 46.2],
    bounds: [[-1.7, 41.0], [12.0, 51.4]],
  },
  {
    code: 'RW',
    nameJa: 'ルワンダ',
    nameEn: 'Rwanda',
    aliases: ['rwanda', 'ルワンダ共和国', 'ルワンダ'],
    center: [-1.9, 29.9],
    bounds: [[-2.8, 28.9], [-1.0, 30.9]],
  },
  {
    code: 'DO',
    nameJa: 'ドミニカ共和国',
    nameEn: 'Dominican Republic',
    aliases: ['dominican republic', 'ドミニカ共和国'],
    center: [18.7, -70.2],
    bounds: [[17.5, -72.0], [19.9, -68.3]],
  },
  {
    code: 'CU',
    nameJa: 'キューバ',
    nameEn: 'Cuba',
    aliases: ['cuba', 'キューバ共和国', 'キューバ'],
    center: [21.5, -77.8],
    bounds: [[19.8, -85.0], [23.3, -74.1]],
  },
  {
    code: 'GT',
    nameJa: 'グアテマラ',
    nameEn: 'Guatemala',
    aliases: ['guatemala', 'グアテマラ共和国', 'グアテマラ'],
    center: [15.8, -90.2],
    bounds: [[13.7, -92.2], [17.8, -88.2]],
  },
  {
    code: 'HN',
    nameJa: 'ホンジュラス',
    nameEn: 'Honduras',
    aliases: ['honduras', 'ホンジュラス共和国', 'ホンジュラス'],
    center: [15.2, -86.2],
    bounds: [[13.0, -89.4], [16.5, -83.1]],
  },
  {
    code: 'GL',
    nameJa: 'グリーンランド',
    nameEn: 'Greenland',
    aliases: ['greenland', 'グリーンランド'],
    center: [71.7, -42.6],
    bounds: [[59.8, -73.0], [83.6, -11.3]],
  },
  {
    code: 'IS',
    nameJa: 'アイスランド',
    nameEn: 'Iceland',
    aliases: ['iceland', 'アイスランド'],
    center: [65.0, -19.0],
    bounds: [[63.4, -24.5], [66.5, -13.5]],
  },
  {
    code: 'IE',
    nameJa: 'アイルランド',
    nameEn: 'Ireland',
    aliases: ['ireland', 'アイルランド'],
    center: [53.4, -8.2],
    bounds: [[51.4, -10.5], [55.4, -6.0]],
  },
  {
    code: 'NL',
    nameJa: 'オランダ',
    nameEn: 'Netherlands',
    aliases: ['netherlands', 'holland', 'オランダ'],
    center: [52.1, 5.3],
    bounds: [[50.8, 3.4], [53.5, 7.2]],
  },
  {
    code: 'BE',
    nameJa: 'ベルギー',
    nameEn: 'Belgium',
    aliases: ['belgium', 'ベルギー'],
    center: [50.5, 4.5],
    bounds: [[49.5, 2.5], [51.5, 6.4]],
  },
  {
    code: 'DK',
    nameJa: 'デンマーク',
    nameEn: 'Denmark',
    aliases: ['denmark', 'デンマーク'],
    center: [56.3, 9.5],
    bounds: [[54.6, 8.1], [57.8, 15.2]],
  },
  {
    code: 'HR',
    nameJa: 'クロアチア',
    nameEn: 'Croatia',
    aliases: ['croatia', 'クロアチア'],
    center: [45.1, 15.2],
    bounds: [[42.4, 13.5], [46.6, 19.4]],
  },
  {
    code: 'SI',
    nameJa: 'スロベニア',
    nameEn: 'Slovenia',
    aliases: ['slovenia', 'スロベニア'],
    center: [46.2, 15.0],
    bounds: [[45.4, 13.4], [46.9, 16.6]],
  },
  {
    code: 'MK',
    nameJa: '北マケドニア',
    nameEn: 'North Macedonia',
    aliases: ['north macedonia', 'macedonia', '北マケドニア', 'マケドニア'],
    center: [41.6, 21.7],
    bounds: [[40.9, 20.5], [42.4, 23.0]],
  },
  {
    code: 'TJ',
    nameJa: 'タジキスタン',
    nameEn: 'Tajikistan',
    aliases: ['tajikistan', 'タジキスタン'],
    center: [38.9, 71.3],
    bounds: [[36.7, 67.3], [41.0, 75.2]],
  },
  {
    code: 'UZ',
    nameJa: 'ウズベキスタン',
    nameEn: 'Uzbekistan',
    aliases: ['uzbekistan', 'ウズベキスタン'],
    center: [41.4, 64.6],
    bounds: [[37.2, 56.0], [45.6, 73.1]],
  },
  {
    code: 'KG',
    nameJa: 'キルギス',
    nameEn: 'Kyrgyzstan',
    aliases: ['kyrgyzstan', 'キルギス'],
    center: [41.2, 74.8],
    bounds: [[39.2, 69.3], [43.2, 80.3]],
  },
  {
    code: 'MY',
    nameJa: 'マレーシア',
    nameEn: 'Malaysia',
    aliases: ['malaysia', 'マレーシア'],
    center: [4.2, 102.0],
    bounds: [[0.9, 99.6], [7.4, 119.3]],
  },
  {
    code: 'KH',
    nameJa: 'カンボジア',
    nameEn: 'Cambodia',
    aliases: ['cambodia', 'カンボジア'],
    center: [12.6, 105.0],
    bounds: [[10.4, 102.3], [14.7, 107.6]],
  },
  {
    code: 'PG',
    nameJa: 'パプアニューギニア',
    nameEn: 'Papua New Guinea',
    aliases: ['papua new guinea', 'パプアニューギニア'],
    center: [-6.3, 143.9],
    bounds: [[-11.7, 140.8], [-1.3, 155.9]],
  },
];

export const JAPAN_PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
];

const COUNTRY_BY_CODE = new Map<string, CountryMaster>(
  COUNTRIES.map((country) => [country.code, country])
);

const ALIAS_ENTRIES: Array<{ alias: string; country: CountryMaster }> = [];
for (const country of COUNTRIES) {
  for (const alias of country.aliases) {
    ALIAS_ENTRIES.push({ alias: alias.toLowerCase(), country });
  }
}
ALIAS_ENTRIES.sort((a, b) => b.alias.length - a.alias.length);

export function getCountryByCode(code: string): CountryMaster | undefined {
  return COUNTRY_BY_CODE.get(code.toUpperCase());
}

export function resolveCountry(localityEn: string, localityJa: string): CountryMaster | null {
  // 国旗絵文字などの地域指標文字や余分な記号を除去してから判定
  const stripDecorations = (s: string) =>
    s
      .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
      .replace(/[\u{2600}-\u{27BF}\u{1F300}-\u{1FAFF}\u{FE0F}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();

  const enTrim = stripDecorations(localityEn);
  if (enTrim) {
    const parts = enTrim
      .split(',')
      .map((p) => p.trim().toLowerCase().replace(/[.。]+$/g, '').replace(/産$/, '').trim())
      .filter(Boolean);

    // 英語のLocalityは末尾から国名を確認（例: "England, UK" -> "uk" を先に評価）
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      for (const entry of ALIAS_ENTRIES) {
        if (part === entry.alias) {
          return entry.country;
        }
      }
      // 末尾に "USA" / "Pakistan" などがスペース区切りで続く場合
      for (const entry of ALIAS_ENTRIES) {
        if (entry.alias.length >= 2 && (part.endsWith(` ${entry.alias}`) || part.startsWith(`${entry.alias} `))) {
          return entry.country;
        }
      }
    }
  }

  const jaTrim = stripDecorations(localityJa).replace(/産$/, '').trim();
  if (jaTrim) {
    const jaLower = jaTrim.toLowerCase();
    // 日本語の産地は先頭から国名を確認
    for (const entry of ALIAS_ENTRIES) {
      if (jaLower.startsWith(entry.alias)) {
        return entry.country;
      }
    }
    // 国産標本で「日本」が省略され都道府県名から始まるケース
    for (const pref of JAPAN_PREFECTURES) {
      if (jaTrim.startsWith(pref)) {
        return COUNTRY_BY_CODE.get('JP') ?? null;
      }
    }
    // 文中の国名フォールバック（日本語の長い別名優先）
    for (const entry of ALIAS_ENTRIES) {
      if (/[^\x00-\x7F]/.test(entry.alias) && jaTrim.includes(entry.alias)) {
        return entry.country;
      }
    }
  }

  return null;
}
