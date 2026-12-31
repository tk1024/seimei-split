<h1 align="center"><img src="./docs/logo.svg" alt="" width="48" height="48"><br>seimei-split</h1>

<p align="center">日本語の氏名を姓と名に分けます。「田中太郎」のように空白のない氏名にも対応しています。</p>

**日本語** · [English](./README.en.md) &nbsp; · &nbsp; [ドキュメント](https://tk1024.github.io/seimei-split/docs) · [Playground](https://tk1024.github.io/seimei-split/) · [npm](https://www.npmjs.com/package/seimei-split)

## 特徴

- **TypeScriptネイティブ** — 型推論とコード補完による型安全な開発
- **姓名の自動分割** — 空白の有無を問わず、漢字・ひらがな・カタカナの氏名に対応
- **旧字体・異体字** — 「髙」と「高」を同じ字として照合し、入力時の表記を保持
- **分割候補と信頼度** — `analyze` で候補ごとのスコアと分割の判定理由を確認
- **オフライン動作** — 姓18,364件・名37,084件の辞書を同梱し、外部通信なしで処理
- **同期API** — Node.jsとブラウザの両方で利用可能

## はじめに

```bash
npm install seimei-split
```

```ts
import { split, analyze } from "seimei-split";

split("田中太郎");   // { sei: "田中", mei: "太郎" }
split("綾瀬はるか"); // { sei: "綾瀬", mei: "はるか" }
split("髙橋大輔");   // { sei: "髙橋", mei: "大輔" }

const result = analyze("田中太郎");
result.confidence;        // 1
result.reason;            // "dictionary"
result.candidates.length; // 3
```

## Playground

<details open>
<summary>姓名を分ける（田中太郎・綾瀬はるか・髙橋大輔）</summary>

[![氏名を1文字ずつ入力し、姓と名が更新される様子を示す操作デモ](./docs/split-typing.gif)](https://tk1024.github.io/seimei-split/)

</details>

<details>
<summary>「候補を調べる」で分割候補とスコアを比べる</summary>

[![「田中太郎」を入力し、空白の有無で候補と判定理由が変わる様子を示す操作デモ](./docs/analyze-typing.gif)](https://tk1024.github.io/seimei-split/?name=田中太郎)

</details>

<details>
<summary>複数の氏名を一括で分ける（表・テキスト）</summary>

[![氏名を1行ずつ入力し、一括分割の結果を表からテキストに切り替える操作デモ](./docs/batch-typing.gif)](https://tk1024.github.io/seimei-split/?name=田中太郎%0A佐藤花子%0A綾瀬はるか)

</details>

## バンドルサイズ

| エントリポイント | 圧縮前 | gzip 9 | Brotli 6 | Brotli 11 |
|---|---:|---:|---:|---:|
| `seimei-split`（辞書同梱） | 283.4 KB | 110.5 KB | 107.5 KB | 96.7 KB |
| `seimei-split/core`（辞書なし） | 10.6 KB | 4.8 KB | 4.5 KB | 3.9 KB |
| `seimei-split/reading`（読みデータ） | 76.6 KB | 34.3 KB | 34.3 KB | 31.7 KB |

[サイズの計測方法](https://tk1024.github.io/seimei-split/how-it-works#sizes) · [独自の辞書](https://tk1024.github.io/seimei-split/docs#core) · [読みデータ](https://tk1024.github.io/seimei-split/docs#reading)

## ドキュメント

[APIリファレンス](https://tk1024.github.io/seimei-split/docs#api) · [分割の仕組み](https://tk1024.github.io/seimei-split/how-it-works) · [信頼度の見方](https://tk1024.github.io/seimei-split/how-it-works#confidence) · [信頼度が低い場合の設定](https://tk1024.github.io/seimei-split/docs#options)

## ライセンス

コードは[MIT](./LICENSE)、[UniDic](https://clrd.ninjal.ac.jp/unidic/)から抽出した辞書データは[BSD 3-Clause](./LICENSES/BSD-3-Clause-Unidic.txt)です。[辞書の出典と利用条件](./LICENSES/README.md)をご確認ください。
