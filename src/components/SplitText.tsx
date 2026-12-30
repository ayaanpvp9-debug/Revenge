import { createElement } from "react";

interface SplitTextProps {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p" | "div" | "blockquote";
  className?: string;
  italicWords?: string[];
}

/** Character-split typography for blur-to-focus + masked line reveals. */
export default function SplitText({
  lines,
  as = "h2",
  className = "",
  italicWords = [],
}: SplitTextProps) {
  return createElement(
    as,
    { className, "data-split-text": "" },
    lines.map((line, lineIdx) => {
      const words = line.split(" ");
      return (
        <span className="split-mask" style={{ display: "block" }} key={lineIdx}>
          {words.map((word, wordIdx) => {
            const isItalic = italicWords
              .map((w) => w.replace(/[.,!?]/g, "").toLowerCase())
              .includes(word.replace(/[.,!?]/g, "").toLowerCase());
            const content = Array.from(word).map((char, charIdx) => (
              <span className="split-char" data-char="" key={charIdx}>
                {char}
              </span>
            ));
            return (
              <span className="split-word" key={wordIdx}>
                {isItalic ? <em>{content}</em> : content}
                {wordIdx < words.length - 1 ? (
                  <span className="split-char" data-char="">
                    {"\u00A0"}
                  </span>
                ) : null}
              </span>
            );
          })}
        </span>
      );
    })
  );
}
