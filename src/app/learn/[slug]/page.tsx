import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Player from "@/components/Player";
import { getLesson, lessons } from "@/lessons";

export function generateStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = getLesson(slug);
  if (!found) return {};
  return { title: found.lesson.title, description: `${found.lesson.question} ${found.lesson.summary}` };
}

export default async function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const found = getLesson(slug);
  if (!found) notFound();
  return <Player lesson={found.lesson} prev={found.prev} next={found.next} />;
}
