import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { CodePanel } from "../components/CodeBlock";
import { Hero } from "../components/Hero";
import { Icon } from "../components/Icon";
import { BatchResults, SingleResult } from "../components/PlaygroundResults";
import { sampleCategories } from "../lib/samples";
import { loadSeimei, type Seimei } from "../lib/seimei";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { name?: string } =>
    typeof search.name === "string" ? { name: search.name } : {},
  component: PlaygroundPage,
});

const MODES = [
  { id: "split", icon: "search", label: "姓名を分ける" },
  { id: "analyze", icon: "list", label: "候補を調べる" },
  { id: "batch", icon: "mail", label: "一括分割" },
] as const;
type Mode = (typeof MODES)[number]["id"];

const DEFAULT_BATCH = `田中太郎
佐藤花子
綾瀬はるか
宝鐘マリン
ジャガー横田`;

function PlaygroundPage() {
  const { name = "" } = Route.useSearch();
  return <Playground key={name} initial={name} />;
}

function Playground({ initial }: { initial: string }) {
  const [mode, setMode] = useState<Mode>(initial.includes("\n") ? "batch" : "split");
  const [query, setQuery] = useState(initial.split("\n")[0] || "田中太郎");
  const [batch, setBatch] = useState(initial || DEFAULT_BATCH);
  const [allowLowConfidence, setAllowLowConfidence] = useState(false);
  const [seimei, setSeimei] = useState<Seimei | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const queryRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSeimei().then(setSeimei, () => setLoadFailed(true));
  }, []);

  const multiple = mode === "batch";
  const input = multiple ? batch : query;
  const lines = useMemo(
    () =>
      input
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [input],
  );
  const rows = useMemo(
    () =>
      seimei
        ? lines.map((name) => ({
            input: name,
            analysis: seimei.analyze(name, { allowLowConfidence }),
          }))
        : [],
    [seimei, lines, allowLowConfidence],
  );

  const fn = mode === "analyze" ? "analyze" : "split";
  const options = allowLowConfidence ? ", { allowLowConfidence: true }" : "";
  const snippet =
    `import { ${fn} } from "seimei-split";\n\n` +
    (multiple
      ? `const names = ${JSON.stringify(lines)};\nnames.map(name => split(name${options}));`
      : `${fn}(${JSON.stringify(lines[0] ?? "")}${options});`);
  const first = rows[0]?.analysis;
  const result = multiple ? rows.map((row) => row.analysis.best) : mode === "analyze" ? first : first?.best;

  return (
    <section id="play">
      <Hero />
      <div className="modes" role="group" aria-label="分割方法">
        {MODES.map(({ id, icon, label }) => (
          <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </div>
      <div className="workspace">
        <div className="panel lookup">
          <form
            id="form"
            onSubmit={(event) => {
              event.preventDefault();
              resultRef.current?.focus();
            }}
          >
            <div className="row">
              <label htmlFor={multiple ? "name" : "query"}>氏名</label>
              <label className="switch">
                <input
                  id="low"
                  type="checkbox"
                  checked={allowLowConfidence}
                  onChange={(event) => setAllowLowConfidence(event.target.checked)}
                />
                信頼度が低い候補も採用
              </label>
            </div>
            {multiple ? (
              <>
                <textarea
                  id="name"
                  className="field"
                  placeholder="1行に1名ずつ入力"
                  value={batch}
                  onChange={(event) => setBatch(event.target.value)}
                />
                <div className="examples" id="examples">
                  サンプル
                  {sampleCategories.map(({ id, label, samples }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBatch(samples.map((s) => s.input).join("\n"))}
                    >
                      {label}
                    </button>
                  ))}
                  <button type="button" onClick={() => setBatch("")}>
                    クリア
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="entry" id="single">
                  <div className="field">
                    <Icon name="search" />
                    <input
                      id="query"
                      ref={queryRef}
                      value={query}
                      placeholder="例　田中太郎"
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <button
                      type="button"
                      id="erase"
                      aria-label="入力を消す"
                      onClick={() => {
                        setQuery("");
                        queryRef.current?.focus();
                      }}
                    >
                      <Icon name="clear" />
                    </button>
                  </div>
                  <button className="submit">{mode === "split" ? "分割する" : "分析する"}</button>
                </div>
                <div className="examples" id="examples">
                  入力例
                  {["田中太郎", "綾瀬はるか", "髙橋大輔"].map((example) => (
                    <button type="button" key={example} onClick={() => setQuery(example)}>
                      {example}
                    </button>
                  ))}
                </div>
              </>
            )}
          </form>
          <div className="results" role="region" tabIndex={-1} ref={resultRef} aria-labelledby="title">
            {multiple && seimei ? (
              <BatchResults rows={rows} />
            ) : (
              <>
                <div className="row">
                  <h2 id="title">分割結果</h2>
                </div>
                <div id="output" aria-live="polite">
                  {loadFailed ? (
                    <p role="alert">辞書の読み込みに失敗しました。ページを再読み込みしてください。</p>
                  ) : !seimei ? (
                    "辞書を読み込んでいます…"
                  ) : first ? (
                    <SingleResult analysis={first} showCandidates={mode === "analyze"} />
                  ) : (
                    "氏名を入力すると結果が表示されます。"
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <CodePanel snippet={snippet} json={first ? JSON.stringify(result, (_, value) => value === -Infinity ? "-Infinity" : value, 2) : "—"} />
      </div>
      <p className="private">
        <Icon name="shield" />
        分割はブラウザ内で行います。入力した氏名は外部に送信されません。
      </p>
    </section>
  );
}
