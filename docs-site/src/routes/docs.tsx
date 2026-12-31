import { Guide, Section } from "../components/Guide";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CodeBlock } from "../components/CodeBlock";

export const Route = createFileRoute("/docs")({
  component: DocsPage,
});

function DocsPage() {
  return (
    <Guide title="ドキュメント" description="Node.js とブラウザで日本語の氏名を姓と名に分けます。">
      <Section id="features" title="特徴">
        <ul>
          <li><strong>TypeScriptネイティブ</strong> — 型推論とコード補完による型安全な開発</li>
          <li><strong>オフライン動作</strong> — 外部通信・APIキー不要</li>
          <li><strong>軽量な圧縮辞書</strong> — 5万件以上の姓名を収録</li>
          <li><strong>同期API</strong> — Node.js・ブラウザの両方に対応</li>
          <li><strong>姓名の自動分割</strong> — 空白のない氏名や漢字・かなの混在に対応</li>
          <li><strong>旧字体・異体字</strong> — 入力時の表記を保持した辞書照合</li>
          <li><strong>分割候補の取得</strong> — スコア・信頼度・判定理由の取得</li>
        </ul>
        <p><Link to="/">Playground で試す →</Link></p>
      </Section>

      <Section id="install" title="インストール" group="はじめに">
        <CodeBlock language="bash">npm install seimei-split</CodeBlock>
      </Section>

      <Section id="usage" title="氏名を分ける">
        <CodeBlock>{`import { split, type SeimeiResult } from "seimei-split";

const result: SeimeiResult = split("田中太郎");
// { sei: "田中", mei: "太郎" }

split("田中 太郎");   // { sei: "田中", mei: "太郎" }
split("さとうはなこ"); // { sei: "さとう", mei: "はなこ" }`}</CodeBlock>
        <p>
          <code>split</code> は姓を <code>sei</code>、名を <code>mei</code> に入れて返します。
          氏名の途中に空白があれば、最初の空白で分けます。
          分割を見送った場合は、前後の空白を取り除いた入力全体が <code>sei</code> に入り、
          <code>mei</code> は空文字列になります。
        </p>
      </Section>

      <Section id="analyze" title="分割の理由と候補を調べる" group="応用">
        <CodeBlock>{`import { analyze, type AnalyzeResult } from "seimei-split";

const result: AnalyzeResult = analyze("田中太郎");
const { best, confidence, reason, candidates } = result;

// best       → { sei: "田中", mei: "太郎" }
// confidence → 1
// reason     → "dictionary"
// candidates.length → 3
// candidates[0] → {
//   sei: "田中", mei: "太郎", score: 10.3,
//   seiMatch: "surface", meiMatch: "surface"
// }`}</CodeBlock>
        <p>
          <code>best</code> は採用した結果、<code>confidence</code> は信頼度、
          <code>reason</code> は判定理由です。<code>candidates</code> には候補がスコアの高い順に並びます。
          カタカナ姓の規則が適用された場合など、先頭の候補と採用した結果が異なることがあります。
        </p>
        <p><Link to="/how-it-works">分割の仕組みと信頼度の見方を読む →</Link></p>
      </Section>

      <Section id="options" title="信頼度が低い場合の設定">
        <CodeBlock>{`import { split } from "seimei-split";

split("宝鐘マリン"); // { sei: "宝鐘マリン", mei: "" }
split("宝鐘マリン", { allowLowConfidence: true });
// { sei: "宝鐘", mei: "マリン" }`}</CodeBlock>
        <p>
          <code>allowLowConfidence</code> の既定値は <code>false</code> です。
          <code>true</code> にすると、根拠が弱い場合にも推定結果を返します。
          推定結果を人が確認できる場面で使ってください。採用できる候補がなければ分割を見送ります。
        </p>
      </Section>

      <Section id="reading" title="かなの氏名を読みで照合する">
        <CodeBlock>{`import { setReading, split } from "seimei-split";
import { reading } from "seimei-split/reading";

setReading(reading);
split("はいだしょうこ"); // { sei: "はいだ", mei: "しょうこ" }`}</CodeBlock>
        <p>
          <code>setReading</code> で読みデータを設定すると、ひらがなだけ、またはカタカナだけの入力を読みでも照合します。
          「アメリカ」などの一般語も分割することがあるため、入力が氏名と分かっているときに使ってください。
        </p>
      </Section>

      <Section id="core" title="独自の辞書を使う">
        <p>
          <code>seimei-split/core</code> は辞書を同梱しない軽量版（約 10.7 KB）です。
          最初に <code>setLexicon</code> で辞書を設定します。
        </p>
        <CodeBlock>{`import { setLexicon, split, type PackedLexicon } from "seimei-split/core";

const lexicon: PackedLexicon = {
  sei: ["田中", "佐藤", "齋藤"],
  mei: ["太郎", "花子"],
  folded: { "斎藤": ["齋藤"] }, // 異体字をまとめた表記と元の表記
  maxSeiLen: 2,
  maxMeiLen: 2,
};

setLexicon(lexicon);
split("田中太郎"); // { sei: "田中", mei: "太郎" }`}</CodeBlock>
      </Section>

      <Section id="api" title="API リファレンス" group="リファレンス">
        <p>
          <code>split(name, options?)</code> と <code>analyze(name, options?)</code> の第1引数は氏名の文字列です。
          第2引数で辞書や読みデータを指定すると、その呼び出しでは設定済みのデータより優先されます。
        </p>
        <CodeBlock>{`interface SplitOptions {
  allowLowConfidence?: boolean;
  lexicon?: PackedLexicon;
  readingData?: ReadingData;
}`}</CodeBlock>
        <h3>split の戻り値</h3>
        <CodeBlock>{`interface SeimeiResult {
  sei: string; // 姓、または分割しなかった入力全体
  mei: string; // 名、または未分割を示す空文字列
}`}</CodeBlock>
        <h3>analyze の戻り値</h3>
        <CodeBlock>{`interface AnalyzeResult {
  best: SeimeiResult;
  confidence: number; // 0〜1
  reason: AnalyzeReason;
  candidates: SeimeiCandidate[];
}

type AnalyzeReason =
  | "space" | "dictionary" | "sei-match" | "reading"
  | "boundary" | "katakana-sei" | "low-confidence"
  | "not-full-name" | "insufficient"
  | "no-candidate" | "no-dictionary";

interface SeimeiCandidate {
  sei: string;
  mei: string;
  score: number;
  seiMatch: MatchType;
  meiMatch: MatchType;
}

type MatchType = "surface" | "folded" | "reading" | "none";`}</CodeBlock>
        <p><Link to="/how-it-works">分割の仕組みを読む →</Link></p>
      </Section>
    </Guide>
  );
}
