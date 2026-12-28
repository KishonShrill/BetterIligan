import { Metadata } from "next";
import RightsAtCityHallClient from "./RightsAtCityHallClient";
import { getLesson, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Your Rights at City Hall · How Iligan Works",
  description:
    "What every Iligan City office must post in its Citizen's Charter, how long it may take under RA 11032, how to ask for a document, and where to complain.",
};

export default function RightsAtCityHallPage() {
  return (
    <RightsAtCityHallClient
      sources={getLesson(8).sources}
      next={nextTeaser(8)}
    />
  );
}
