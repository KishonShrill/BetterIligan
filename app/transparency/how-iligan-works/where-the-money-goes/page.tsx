import { Metadata } from "next";
import WhereTheMoneyGoesClient from "./WhereTheMoneyGoesClient";
import {
  getLesson,
  lessonHref,
  nextLesson,
} from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Where the Money Goes · How Iligan Works",
  description:
    "Where Iligan City's money comes from, how the council splits it, what the law sets aside, and the budget calendar.",
};

export default function WhereTheMoneyGoesPage() {
  const lesson = getLesson(2);
  const next = nextLesson(2)!;
  return (
    <WhereTheMoneyGoesClient
      sources={lesson.sources}
      next={{
        number: next.number,
        titleKey: next.titleKey,
        cardKey: next.cardKey,
        href: lessonHref(next.slug),
      }}
    />
  );
}
