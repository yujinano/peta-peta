# peta-peta

Webサイトのフォーム入力（住所・氏名等）を効率化するChrome拡張機能です。

プロファイルに登録した情報をワンクリックでフォームに一括入力できます。

## 機能

- **プロファイル管理** — 複数の入力データセットを作成・編集・削除
- **ワンクリック一括入力** — ポップアップからプロファイルを選んでフォームに一括入力
- **フィールド候補表示** — フォーカス時に登録済みデータの候補をドロップダウン表示
- **サイト別マッピング** — フォーム要素とプロファイルのフィールドを対応付けて保存
- **エクスポート / インポート** — JSONファイルでプロファイルやルールをチーム共有

## 技術スタック

| レイヤー | 技術 |
|----------|------|
| 拡張仕様 | Chrome Extension Manifest V3 |
| 言語 | TypeScript |
| ビルド | WXT + Vite |
| UI | React |
| ストレージ | chrome.storage.local |
| テスト | Vitest + React Testing Library |

## 必要環境

- Node.js 18 以上
- npm

## セットアップ

```bash
npm install
```

## 開発

開発サーバーを起動し、Chromeに拡張機能をホットリロード付きで読み込みます。

```bash
npm run dev
```

起動後、Chromeで `chrome://extensions` を開き「デベロッパーモード」をONにして、`.output/chrome-mv3` フォルダを読み込んでください。

> **macOSの場合**: `.output` はドット始まりの隠しフォルダのため、フォルダ選択ダイアログにそのままでは表示されません。ダイアログ内で `Cmd + Shift + .` を押すと隠しフォルダが表示されます。または `Cmd + Shift + G` でパスを直接入力してください。

## ビルド

本番用ビルドを生成します。

```bash
npm run build
```

出力先: `.output/chrome-mv3/`

### ZIP配布用パッケージ

```bash
npm run zip
```

## テスト

```bash
# テスト実行
npm test

# ウォッチモード
npm run test:watch
```

## 配布方法

1. `npm run zip` でZIPファイルを生成
2. チームメンバーにZIPを共有
3. Chromeで `chrome://extensions` を開く
4. 「デベロッパーモード」をONにする
5. ZIPを展開し「パッケージ化されていない拡張機能を読み込む」から読み込む

## ディレクトリ構成

```
src/
├── entrypoints/
│   ├── popup/        # ポップアップUI
│   ├── options/      # オプション（設定）ページ
│   ├── background.ts # Background Service Worker
│   └── content.ts    # Content Script
├── components/       # 共通Reactコンポーネント
├── lib/              # ビジネスロジック・ユーティリティ
│   └── storage/      # chrome.storageラッパー層
└── types/            # 型定義
```
