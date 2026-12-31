import { Fragment, useState } from "react";
import { reasons, type LineResult } from "../lib/seimei";
import { Icon } from "./Icon";

type Analysis = LineResult["analysis"];

function Confidence({ value }: { value: number }) {
  return <span className={value < 0.75 ? "conf uncertain" : "conf"}>{value.toFixed(2)}</span>;
}

function Candidates({ analysis }: { analysis: Analysis }) {
  if (!analysis.candidates.length) return <p className="hint">分割候補はありません。</p>;
  return (
    <div className="out">
      <table aria-label="分割候補">
        <thead>
          <tr>
            <th>姓</th>
            <th>名</th>
            <th>スコア</th>
            <th>姓の一致</th>
            <th>名の一致</th>
          </tr>
        </thead>
        <tbody>
          {analysis.candidates.map((candidate, index) => {
            const selected = candidate.sei === analysis.best.sei && candidate.mei === analysis.best.mei;
            return (
              <tr key={index} aria-current={selected}>
                <td>{candidate.sei}</td>
                <td>{candidate.mei}</td>
                <td>{candidate.score === -Infinity ? "−∞" : candidate.score.toFixed(2)}</td>
                <td>{candidate.seiMatch}</td>
                <td>{candidate.meiMatch}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function SingleResult({ analysis, showCandidates }: { analysis: Analysis; showCandidates: boolean }) {
  const { best, confidence, reason } = analysis;
  return (
    <>
      <div className="summary">
        <span className="marker">
          <Icon name={best.mei ? "check" : "list"} />
        </span>
        <div>
          <strong>
            {best.sei} {best.mei}
          </strong>
          <p>{reasons[reason]}</p>
        </div>
      </div>
      {showCandidates ? (
        <Candidates analysis={analysis} />
      ) : (
        <dl>
          <div>
            <dt>姓　sei</dt>
            <dd>{best.sei}</dd>
          </div>
          <div>
            <dt>名　mei</dt>
            <dd>{best.mei || "—"}</dd>
          </div>
          <div>
            <dt>信頼度</dt>
            <dd>
              <Confidence value={confidence} />
            </dd>
          </div>
        </dl>
      )}
    </>
  );
}

function serialize(rows: LineResult[], confidence: boolean, delimiter: string, spreadsheet = false) {
  const header = ["input", "sei", "mei"];
  if (confidence) header.push("confidence");
  const lines = rows.map(({ input, analysis }) => {
    const fields = [input, analysis.best.sei, analysis.best.mei];
    if (confidence) fields.push(analysis.confidence.toFixed(2));
    return fields
      .map((field) => {
        // Keep pasted text from being interpreted as a spreadsheet formula.
        const value = spreadsheet && /^\s*[=+@-]/.test(field) ? "'" + field : field;
        return value.includes(delimiter) || /["\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
      })
      .join(delimiter);
  });
  return [header.join(delimiter), ...lines].join("\n");
}

export function BatchResults({ rows }: { rows: LineResult[] }) {
  const [raw, setRaw] = useState(false);
  const [confidence, setConfidence] = useState(true);
  const [expanded, setExpanded] = useState<{ index: number; input: string } | null>(null);

  function download(format: "tsv" | "csv") {
    const content = serialize(rows, confidence, format === "tsv" ? "\t" : ",", true);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" }));
    link.download = `seimei-split-results.${format}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <>
      <div className="row">
        <h2 id="title">分割結果（{rows.length}件）</h2>
        <div className="mini" id="tools">
          <button onClick={() => setRaw(!raw)}>{raw ? "表に戻る" : "テキスト"}</button>
          <label>
            <input type="checkbox" checked={confidence} onChange={(e) => setConfidence(e.target.checked)} />
            信頼度
          </label>
          <button disabled={!rows.length} onClick={() => download("tsv")}>TSV</button>
          <button disabled={!rows.length} onClick={() => download("csv")}>CSV</button>
        </div>
      </div>
      <div id="output" aria-live="polite">
        <div className="out">
          {!rows.length ? (
            <p>氏名を入力すると結果が表示されます。</p>
          ) : raw ? (
            <pre>{serialize(rows, confidence, "\t")}</pre>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>入力</th>
                  <th>姓</th>
                  <th>名</th>
                  {confidence && <th>信頼度</th>}
                  <th aria-label="詳細" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const { input, analysis } = row;
                  const open = expanded?.index === index && expanded.input === input;
                  return (
                    <Fragment key={index}>
                      <tr>
                        <td>{input}</td>
                        <td>{analysis.best.sei}</td>
                        <td>{analysis.best.mei || "—"}</td>
                        {confidence && (
                          <td>
                            <Confidence value={analysis.confidence} />
                          </td>
                        )}
                        <td>
                          <button aria-expanded={open} onClick={() => setExpanded(open ? null : { index, input })}>
                            {open ? "閉じる" : "詳細"}
                          </button>
                        </td>
                      </tr>
                      {open && (
                        <tr>
                          <td colSpan={confidence ? 5 : 4}>
                            <strong>{input}</strong>　{reasons[analysis.reason]}
                            <Candidates analysis={analysis} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
