import { Metadata } from "next";
import HowIliganWorksClient from "./HowIliganWorksClient";
import { lessons, lessonHref } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How Iligan Works",
  description:
    "Who runs Iligan City, where the city's money comes from and goes, and how to check. Three short lessons, each from the law.",
};

export default function HowIliganWorksPage() {
  return (
    <HowIliganWorksClient
      lessons={lessons.map((l) => ({
        number: l.number,
        titleKey: l.titleKey,
        cardKey: l.cardKey,
        href: lessonHref(l.slug),
      }))}
    />
  );
}
