/** Думите изплуват една след друга. `scroll` ги връзва със скрола, иначе тръгват при отваряне на страницата. */
export function Split({ children, scroll = false }: { children: string; scroll?: boolean }) {
  return children.split(" ").map((word, i) => (
    <span key={i}>{i > 0 && " "}<span className="split-word"><span className={scroll ? "split-scroll" : "split-load"} style={{ "--i": i } as React.CSSProperties}>{word}</span></span></span>
  ));
}
