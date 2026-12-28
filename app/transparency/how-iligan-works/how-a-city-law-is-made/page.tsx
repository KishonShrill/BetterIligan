import { Metadata } from "next";
import CityLawClient from "./CityLawClient";
import { getLesson, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How a City Law Is Made · How Iligan Works",
  description:
    "How an ordinance becomes law in Iligan City: filed with the city council, studied, voted, signed or vetoed by the mayor, posted, and in force. Each step from the Local Government Code.",
};

export default function CityLawPage() {
  return <CityLawClient sources={getLesson(4).sources} next={nextTeaser(4)} />;
}
