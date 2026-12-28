import { Metadata } from "next";
import HowIliganWorksClient from "./HowIliganWorksClient";
import { lessons, lessonHref } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How Iligan Works",
  description:
    "Who runs Iligan City, where its money goes, how a city law is made, your barangay, how you vote, where Iligan fits, and your rights at city hall. Eight short lessons, each from the law.",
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
