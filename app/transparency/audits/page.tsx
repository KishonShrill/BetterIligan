import { Metadata } from "next";
import AuditsClient from "./AuditsClient";
import { AUDIT_REASONS, AuditsSchema } from "@/validations/auditSchema";
import rawAudits from "@/data/iligan/audits.json";

export const dynamic = "force-static";

const audits = AuditsSchema.parse(rawAudits);

export const metadata: Metadata = {
  title: "Audit Opinions",
  description:
    "What state auditors said about Iligan City's accounts each year since 2008, with links to the audit reports.",
};

export default function AuditsPage() {
  return <AuditsClient data={audits} reasons={[...AUDIT_REASONS]} />;
}
