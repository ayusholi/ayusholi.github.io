import type { ElementType, ReactNode } from "react";

// Emphasis inside JSON copy: *word* becomes <Tag>word</Tag>. Deliberately not HTML,
// so text from a backend can never inject markup.
export const rich = (text: string, Tag: ElementType = "em"): ReactNode[] =>
  text.split("*").map((part, i) => (i % 2 ? <Tag key={i}>{part}</Tag> : part));
