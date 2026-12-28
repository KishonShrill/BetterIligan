import { Metadata } from "next";
import WhereIliganFitsClient from "./WhereIliganFitsClient";
import { getLesson, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Where Iligan Fits · How Iligan Works",
  description:
    "Iligan City is a highly urbanized city independent of Lanao del Norte, its own district in Congress, in Region X. What the city does and what the national government does, from the Local Government Code.",
};

export default function WhereIliganFitsPage() {
  return (
    <WhereIliganFitsClient
      sources={getLesson(7).sources}
      next={nextTeaser(7)}
    />
  );
}
