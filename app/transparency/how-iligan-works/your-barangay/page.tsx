import { Metadata } from "next";
import YourBarangayClient from "./YourBarangayClient";
import { getLesson, nextTeaser } from "@/data/civics/how-iligan-works";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Your Barangay · How Iligan Works",
  description:
    "Who serves you at the barangay hall, the barangay assembly, and how the Katarungang Pambarangay settles a dispute in Iligan City, step by step from the Local Government Code.",
};

export default function YourBarangayPage() {
  return (
    <YourBarangayClient sources={getLesson(5).sources} next={nextTeaser(5)} />
  );
}
