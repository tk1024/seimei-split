import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

// Only the TypeScript and JSON syntax used by these examples. React escapes
// text nodes, including arbitrary names entered in the playground.
function highlight(text: string) {
  // Avoid creating thousands of spans for large batches. Copy still uses the full text.
  if (text.length > 12_000) return text;
  const pattern =
    /"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|\b(?:import|from|const|type|if|return|declare|interface|string|boolean|number|true|false|null|[A-Z]\w*)\b|-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b\w+(?=\(|\??:)/g;
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const token = match[0];
    const start = match.index;
    const end = start + token.length;
    parts.push(
      text.slice(cursor, start),
      <span key={start} className={tokenStyle(token, text[end])}>
        {token}
      </span>,
    );
    cursor = end;
  }
  parts.push(text.slice(cursor));
  return parts;
}

function tokenStyle(token: string, next?: string) {
  if (token.startsWith("//")) return "comment";
  if (token.startsWith('"')) return next === ":" ? "key" : "str";
  if (/^(import|from|const|type|if|return|declare|interface)$/.test(token))
    return "kw";
  if (/^(string$|boolean$|number$|[A-Z])/.test(token)) return "ts-type";
  if (next === "(") return "fn";
  if (next === ":" || next === "?") return "key";
  return "num";
}

export function CodeBlock({
  children,
  language = "ts",
}: {
  children: string;
  language?: string;
}) {
  return (
    <div className="example editor">
      <div className="row">
        {language === "bash" ? "Terminal" : "TypeScript"}
        <CopyButton text={children} />
      </div>
      <pre>
        <code>{language === "bash" ? children : highlight(children)}</code>
      </pre>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 2200);
    return () => window.clearTimeout(timeout);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("コピーしました");
    } catch {
      setMessage("範囲を選択してコピーしてください");
    }
  }
  return (
    <button type="button" onClick={copy}>
      <Icon name="copy" />
      <span role="status">{message || "コピー"}</span>
    </button>
  );
}

export function CodePanel({
  snippet,
  json,
}: {
  snippet: string;
  json: string;
}) {
  return (
    <div className="panel editor">
      <div className="row bar">
        <h2>
          <Icon name="code" />
          コード例 <span className="tag">TypeScript</span>
        </h2>
        <CopyButton text={snippet} />
      </div>
      <pre>
        <code id="snippet">{highlight(snippet)}</code>
      </pre>
      <div className="row bar">
        <h2>
          <span className="braces" aria-hidden="true">
            {"{ }"}
          </span>
          実行結果 <span className="tag">JSON</span>
        </h2>
        <CopyButton text={json} />
      </div>
      <pre id="response">
        <code id="json">{highlight(json)}</code>
      </pre>
    </div>
  );
}
