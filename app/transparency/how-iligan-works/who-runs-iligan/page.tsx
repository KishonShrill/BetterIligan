import { Metadata } from "next";
import WhoRunsIliganClient from "./WhoRunsIliganClient";
import {
  getLesson,
  lessonHref,
  nextLesson,
} from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Who Runs Iligan · How Iligan Works",
  description:
    "The mayor, vice mayor, city council and your barangay: who is elected in Iligan City, for how long, and what each one does under the law.",
};

export default function WhoRunsIliganPage() {
  const lesson = getLesson(1);
  const next = nextLesson(1)!;
  return (
    <WhoRunsIliganClient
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
