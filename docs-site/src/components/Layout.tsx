import { useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useTheme } from "../lib/theme";
import { Icon } from "./Icon";

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggle } = useTheme();
  const route = useRouterState({ select: (state) => state.matches.at(-1)?.routeId });
  useEffect(() => {
    const title =
      route === "/docs" ? "ドキュメント" : route === "/how-it-works" ? "分割の仕組み" : "Playground";
    document.title = title + " | seimei-split";
  }, [route]);
  return (
    <>
      <svg xmlns="http://www.w3.org/2000/svg" className="symbols" aria-hidden="true">
        <symbol id="book" viewBox="0 0 24 24">
          <path d="M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4Q17 2 12 5v15" />
        </symbol>
        <symbol id="mail" viewBox="0 0 24 24">
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 6 9 7 9-7" />
        </symbol>
        <symbol id="list" viewBox="0 0 24 24">
          <path d="M3 5h.1M8 5h13M3 12h.1M8 12h13M3 19h.1M8 19h13" />
        </symbol>
        <symbol id="search" viewBox="0 0 24 24">
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" />
        </symbol>
        <symbol id="clear" viewBox="0 0 24 24">
          <path d="m6 6 12 12M6 18 18 6" />
        </symbol>
        <symbol id="copy" viewBox="0 0 24 24">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M15 4V3H5a2 2 0 0 0-2 2v10h1" />
        </symbol>
        <symbol id="shield" viewBox="0 0 24 24">
          <path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z" />
          <path d="m8 12 3 3 5-6" />
        </symbol>
        <symbol id="code" viewBox="0 0 24 24">
          <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />
        </symbol>
        <symbol id="check" viewBox="0 0 24 24">
          <path d="m4 12 5 5L20 6" />
        </symbol>
      </svg>
      <header>
        <div className="wrap top">
          <Link className="brand" to="/">
            <svg fill="none" viewBox="0 0 36 36">
              <rect width="36" height="36" rx="9" fill="#e6343e" />
              <path
                stroke="white"
                strokeLinecap="round"
                strokeWidth="2.4"
                d="M7 12h7m-7 6h7m-7 6h7m8-12h7m-7 6h7m-7 6h7M20 8l-4 20"
              />
            </svg>
            seimei-split
          </Link>
          <nav aria-label="メインメニュー">
            <Link to="/docs" aria-label="ドキュメント">
              <Icon name="book" />
              <span>ドキュメント</span>
            </Link>
            <Link to="/how-it-works" aria-label="分割の仕組み">
              <Icon name="list" />
              <span>分割の仕組み</span>
            </Link>
            <a
              href="https://github.com/tk1024/seimei-split"
              aria-label="GitHub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.57.1.78-.25.78-.55v-2.14c-3.2.69-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.58.24 2.75.12 3.04a4.42 4.42 0 0 1 1.17 3.09c0 4.41-2.68 5.38-5.24 5.67.42.36.78 1.06.78 2.14v3.16c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .8Z" />
              </svg>
              <span>GitHub</span>
            </a>

            <button aria-label="配色を切り替える" onClick={toggle} aria-pressed={theme === "dark"}>
              <svg viewBox="0 0 24 24">
                <path d="M21 14A9.4 9.4 0 1 1 10 3A9 9 0 0 0 21 14Z" />
              </svg>
            </button>
          </nav>
        </div>
      </header>

      <main className="wrap">{children}</main>
      <footer className="wrap">
        <span>seimei-split · MIT / BSD-3-Clause</span>
        <div>
          <a href="https://www.npmjs.com/package/seimei-split">npm</a>
          <a href="https://github.com/tk1024/seimei-split/tree/main/LICENSES">辞書のライセンス</a>
        </div>
      </footer>
    </>
  );
}
