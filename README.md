# 文字ルーペ

入力した文字を大きく表示して、漢字の細部を確かめるための Web アプリです。はね、はらい、線の交わりを、書体と太さを替えながら見られます。

## 起動

```bash
npm install
npm run dev
```

ブラウザで [http://127.0.0.1:43123](http://127.0.0.1:43123) を開きます。

Node.js 20.9 以上が必要です。

## 使い方

- 文字を入力すると、選んだ一字が大きく表示されます。
- 「一覧」では入力した文字を並べます。一字を押すと、その字を拡大します。
- 書体（明朝、古典明朝、ゴシック、丸ゴシック）、太さ、大きさ、下地、ガイド（枠・十字・田・米）を切り替えられます。
- 左右の矢印キーで前後の字に移動します。
- 前回の入力と表示設定は、ブラウザに保存されます。

字形は Noto Serif JP、Shippori Mincho、Noto Sans JP、Zen Maru Gothic です。

## GitHub Pages

`main` へ push すると、GitHub Actions が静的ファイルを書き出して GitHub Pages に載せます。公開先は次の形です。

`https://<GitHubのユーザー名>.github.io/jumbo-text/`

初回だけ、GitHub のリポジトリで **Settings** → **Pages** → **Build and deployment** → **Source** を **GitHub Actions** にします。GitHub Pro では、リポジトリが非公開のままでも Pages を使えます。無料プランのときだけ、リポジトリを Public にする必要があります。
