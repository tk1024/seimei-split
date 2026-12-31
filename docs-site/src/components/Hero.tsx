export function Hero({
  title = "Playground",
  description = "日本語の氏名を姓と名に分けてみましょう。",
}: { title?: string; description?: string }) {
  return (
    <div className="hero">
      <div>
        <h1>
          {title}<span>.</span>
        </h1>
        <p>{description}</p>
      </div>
      <svg className="art" fill="none" viewBox="0 0 520 180" aria-hidden="true">
        <circle cx="345" cy="83" r="64" fill="#ffdddd" />
        <path
          fill="#dbe7f3"
          d="M33 153q52-74 121-26 91-91 188-5 85-65 163 31Z"
        />
        <path d="M21 154H507" stroke="#bfd1e3" strokeWidth="2" />
        <g transform="translate(172 41) rotate(-7 100 52)">
          <rect x="-10" y="4" width="208" height="104" rx="10" fill="#96b1d0" />
          <rect
            width="208"
            height="104"
            rx="10"
            fill="white"
            stroke="#698bad"
            strokeWidth="2"
          />
          <g
            fontFamily="Hiragino Sans,sans-serif"
            textAnchor="middle"
            fontWeight="bold"
          >
            <g fill="#7388a0" fontSize="13">
              <text x="51" y="29">
                姓
              </text>
              <text x="157" y="29">
                名
              </text>
            </g>
            <g fill="#22334a" fontSize="30">
              <text x="51" y="70">
                田 中
              </text>
              <text x="157" y="70">
                太 郎
              </text>
            </g>
          </g>
          <path
            stroke="#e6343e"
            strokeWidth="2.5"
            strokeDasharray="5 5"
            d="M104-12V116"
          />
          <path d="M97-12h14l-7 9Z" fill="#e6343e" />
        </g>
        <g transform="translate(413 40) rotate(28)">
          <rect width="39" height="78" rx="13" fill="#ad2439" />
          <rect width="31" height="78" rx="12" fill="#ef4143" />
          <rect x="6" y="10" width="5" height="38" rx="2.5" fill="#ff9191" />
          <rect y="63" width="39" height="8" fill="#263952" />
        </g>
        <ellipse cx="411" cy="151" rx="49" ry="10" fill="#8ba5c1" />
        <ellipse cx="411" cy="146" rx="49" ry="10" fill="#fff" />
        <ellipse cx="411" cy="146" rx="42" ry="7" fill="#df303b" />
        <path
          d="M25 88Q83 25 120 61C153 93 105 95 120 60Q140 27 205 26"
          stroke="#ed646b"
          strokeWidth="2.3"
          strokeDasharray="5 6"
        />
        <g transform="translate(67 104) rotate(-12)">
          <rect
            width="88"
            height="48"
            rx="5"
            fill="#fff"
            stroke="#93b2d1"
            strokeWidth="2"
          />
          <circle cx="19" cy="18" r="7" fill="#aac4dd" />
          <path d="M8 36Q18 12 30 36" fill="#aac4dd" />
          <path
            d="M39 17H77M39 25H63M39 33H72"
            stroke="#aac4dd"
            strokeWidth="3"
          />
        </g>
        <path
          d="M452 71h16m-8-8v16M144 24h10m-5-5v10"
          stroke="#93b2d1"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
