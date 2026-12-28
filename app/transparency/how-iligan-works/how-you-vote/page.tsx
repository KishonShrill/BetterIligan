import { Metadata } from "next";
import HowYouVoteClient from "./HowYouVoteClient";
import { getLesson, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "How You Vote · How Iligan Works",
  description:
    "Who can register to vote in Iligan City, where and until when, what is on the May 2028 and November 2028 ballots, and how the count is made public. From the Constitution, RA 8189 and RA 9369.",
};

export default function HowYouVotePage() {
  return (
    <HowYouVoteClient sources={getLesson(6).sources} next={nextTeaser(6)} />
  );
}
