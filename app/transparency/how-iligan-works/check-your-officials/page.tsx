import { Metadata } from "next";
import CheckYourOfficialsClient from "./CheckYourOfficialsClient";
import { checkPlaces, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How to Check Your Officials · How Iligan Works",
  description:
    "Four places where the law makes Iligan City show its work: the budget, the COA audit, national projects, and the city council.",
};

export default function CheckYourOfficialsPage() {
  return (
    <CheckYourOfficialsClient places={checkPlaces} next={nextTeaser(3)!} />
  );
}
