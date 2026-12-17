import type { Lesson } from "./types";
import { whatIsAnLlm } from "./00-what-is-an-llm";
import { tokens } from "./01-tokens";
import { nextToken } from "./02-next-token";
import { embeddings } from "./03-embeddings";
import { rag } from "./04-rag";
import { toolCalling } from "./05-tool-calling";

/** Add new lessons here, in order. */
export const lessons: Lesson[] = [whatIsAnLlm, tokens, nextToken, embeddings, rag, toolCalling];

export function getLesson(slug: string) {
  const i = lessons.findIndex((l) => l.slug === slug);
  if (i === -1) return null;
  const pick = (l?: Lesson) => (l ? { slug: l.slug, title: l.title } : undefined);
  return { lesson: lessons[i], prev: pick(lessons[i - 1]), next: pick(lessons[i + 1]) };
}
