# PK Mineral World Map（世界の鉱物産地マップ）

Instagram アカウント [`@pk_mineral_collection`](https://www.instagram.com/pk_mineral_collection/)（Phil&Kate Mineral Collection）に投稿された鉱物標本の説明文から鉱物名・産地・鉱山情報を読み取り、世界地図へマッピングする静的 Web アプリです。

## 主な機能

- **国別の産地プロット（●）**: 世界地図上に国単位で●をプロットし、所属する鉱物数に応じて円の大きさが変化します。
- **鉱物種の絞り込み／1クリック解除**: 共生鉱物も含め鉱物種で絞り込みでき、1クリックで解除できます。
- **最終取り込み日時の記憶・表示 & 1クリック同期**: 取り込み日時をブラウザに記憶してヘッダに表示し、「最新情報を取り込む」ボタンで Instagram Graph API から最新情報を取得できます。
- **エリア拡大と鉱山プロット（▲）**: 国別の●クリック（または「国を指定」ドロップダウン）でその国へ拡大表示し、国内の鉱山位置を▲で表示します。
- **鉱山別の全鉱物ギャラリー（重なりなし・横スクロール）**: 鉱山の▲クリック（または「鉱山を指定」ドロップダウン）でその鉱山から産出された全鉱物の画像と名称を重ならないカード形式で表示し、画面に収まらない場合は横スクロール（PC用左右ボタン・ホイール横移動・スマホスワイプ）で閲覧できます。
- **対象リールへのジャンプ**: 鉱物画像をクリックすると対象リールへ遷移します（Android / iOS では Instagram アプリ起動を優先、PC ではブラウザ新規タブで開きます）。
- **1クリックで世界地図に戻る**: 拡大表示状態から「世界地図に戻る」ボタンでいつでも世界地図に戻れます。

## ローカルでの起動方法

```bash
cd outputs/mineral-world-map
npm install
npm run dev
```

## テスト・ビルド

```bash
npm test
npm run build
```

## Instagram Graph API でのデータ取り込み

### 方法1: CLIで全件一括取り込み（推奨・公開前に最適）

`.env.example` を `.env` にコピーし、`INSTAGRAM_ACCESS_TOKEN`（Facebookログイン版の場合は `INSTAGRAM_USER_ID` も）を設定してから実行します。

```bash
cp .env.example .env
npm run sync -- --download-thumbnails
```

- `--download-thumbnails` を付けると、Instagram CDN の署名付き画像URLが期限切れになるのを防ぐため、`public/thumbnails/` に画像を保存します。
- 生成された `public/data/minerals.json` はそのまま静的ホスティング（GitHub Pages / Vercel）で公開できます。

### 方法2: 画面内の「最新情報を取り込む」ボタンから更新

1. 画面右上の歯車アイコンから「Instagram連携・データ管理」を開きます。
2. API方式とアクセストークンを入力し、「保存して今すぐ取り込む」をクリックします（トークンはこのブラウザの `localStorage` にのみ保存されます）。
3. 公開用JSONへ反映したい場合は、同画面の「JSONを書き出し」で `minerals.json` をダウンロードできます。

> **注意（セキュリティ）**: 一般公開サイトでトークンをサーバーに隠蔽したい場合は、Vercel の環境変数 `INSTAGRAM_ACCESS_TOKEN`（および必要に応じて `INSTAGRAM_USER_ID` / `INSTAGRAM_API_MODE`）を設定すると、同梱の `/api/sync` サーバーレス関数経由で安全に1クリック同期できます。

## クラウド公開手順

### Vercel の場合
1. `outputs/mineral-world-map` をリポジトリルートとして Vercel に接続します（`vercel.json` と `api/sync.ts` は設定済みです）。
2. 環境変数に `INSTAGRAM_ACCESS_TOKEN`（任意で `INSTAGRAM_USER_ID`, `INSTAGRAM_API_MODE`）を設定してデプロイします。

### GitHub Pages の場合
1. 同梱の `.github/workflows/deploy-pages.yml` が自動ビルド＆デプロイを行います（`vite.config.ts` で `base: './'` を設定済み）。
2. リポジトリの Secrets に `INSTAGRAM_ACCESS_TOKEN` を登録すると、デプロイ時および毎週の定期実行で自動的に最新投稿を取り込めます。
