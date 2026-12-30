"use client";

import { useEffect, useState } from "react";

interface TypingTextProps {
  text: string;
  animate: boolean;
  speed?: number;
  onComplete?: () => void;
}

export default function TypingText({ text, animate, speed = 35, onComplete }: TypingTextProps) {
  if (!animate) return <span className="whitespace-pre-wrap">{text}</span>;
  return <AnimatedText key={JSON.stringify([text, speed])} text={text} speed={speed} onComplete={onComplete} />;
}

function AnimatedText({ text, speed, onComplete }: { text: string; speed: number; onComplete?: () => void }) {
  const [displayed, setDisplayed] = useState("");
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const words = text.split(/(\s+)/);
    let index = 0;
    let timeout: ReturnType<typeof setTimeout>;
    function type() {
      if (index >= words.length) {
        setFinished(true);
        onComplete?.();
        return;
      }
      index++;
      setDisplayed(words.slice(0, index).join(""));
      const current = words[index - 1] ?? "";
      const delay = speed + (/[.!?]/.test(current) ? 180 : /[,;]/.test(current) ? 90 : 0);
      timeout = setTimeout(type, delay);
    }
    timeout = setTimeout(type, 0);
    return () => clearTimeout(timeout);
  }, [text, speed, onComplete]);

  return (
    <>
      <span className="whitespace-pre-wrap">{displayed}</span>
      {!finished && <span className="ml-0.5 inline-block animate-pulse font-bold text-emerald-600" aria-hidden="true">▌</span>}
    </>
  );
}
