import { Metadata } from "next";
import {
  barangayCentres,
  barangayCentresSource,
  projects,
  projectsSource,
} from "@/data/iligan/projects";
import ProjectsClient from "./ProjectsClient";

export const metadata: Metadata = {
  title: "Projects in Iligan",
  description:
    "Map of public infrastructure projects in Iligan City from official DPWH records: where each project is, what it cost, who built it and the official record.",
};

export default function ProjectsPage() {
  // Only the barangays the records name go to the filter, sorted by name.
  const barangays = [
    ...new Set(projects.flatMap((p) => (p.barangay ? [p.barangay] : []))),
  ].sort((a, b) => a.localeCompare(b));

  return (
    <ProjectsClient
      projects={projects}
      barangays={barangays}
      barangayCentres={barangayCentres}
      source={projectsSource}
      centresSource={barangayCentresSource}
    />
  );
}
