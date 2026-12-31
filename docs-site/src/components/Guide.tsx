import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Hero } from "./Hero";

type SectionProps = {
  id: string;
  title: string;
  group?: string;
  children: ReactNode;
};

export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Guide({ title, description, children }: {
  title: string;
  description: string;
  children: ReactElement<SectionProps>[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const article = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");

  useLayoutEffect(() => {
    const toc = menu.current!;
    const sections = [...article.current!.querySelectorAll("section")].reverse();
    const mobile = matchMedia("(max-width: 800px)");
    const layout = () => {
      toc.open = !mobile.matches;
    };
    const update = () => {
      const last = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const current = last ? sections[0] : sections.find(s => s.getBoundingClientRect().top <= 110);
      setActive(current?.id ?? sections.at(-1)!.id);
    };
    layout();
    update();
    mobile.addEventListener("change", layout);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      mobile.removeEventListener("change", layout);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      <Hero title={title} description={description} />
      <div className="guide">
        <aside aria-label="目次">
          <details ref={menu}>
            <summary>目次</summary>
            {children.map(({ props: { id, title, group } }) => (
              <div key={id}>
                {group && <strong>{group}</strong>}
                <a href={`#${id}`} aria-current={active === id ? "location" : undefined}
                  onClick={() => {
                    if (matchMedia("(max-width: 800px)").matches) menu.current!.open = false;
                  }}>
                  {title}
                </a>
              </div>
            ))}
          </details>
        </aside>
        <article ref={article} className="doc">{children}</article>
      </div>
    </>
  );
}
