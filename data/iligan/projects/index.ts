// SERVER-ONLY MODULE — parse happens at build/render time on the server.
// Do NOT import this from any 'use client' file (it would bundle the JSON and
// zod into the browser build). The page passes the parsed values as props.
import {
  BarangayCentresFileSchema,
  BarangayNamesSchema,
  DpwhProjectsFileSchema,
} from "@/validations/projectSchema";
import {
  barangayFromDescription,
  parseRecordDate,
  projectTypeFromWork,
  type Project,
} from "@/lib/projects";
import rawBarangays from "../barangay.json";
import rawDpwh from "./dpwh-flood-control.json";
import rawCentres from "./barangay-centres.json";

const dpwh = DpwhProjectsFileSchema.parse(rawDpwh);
const centresFile = BarangayCentresFileSchema.parse(rawCentres);

export const barangayNames: string[] = BarangayNamesSchema.parse(rawBarangays)
  .map((b) => b.name)
  .sort((a, b) => a.localeCompare(b));

export const projectsSource = dpwh.source;
export const barangayCentres = centresFile.centres;
export const barangayCentresSource = centresFile.source;

export const projects: Project[] = dpwh.entries.map((row) => ({
  contractId: row.ContractID,
  projectId: row.ProjectID,
  name: row.ProjectDescription,
  typeOfWork: row.TypeofWork,
  type: projectTypeFromWork(row.TypeofWork),
  year: row.InfraYear,
  barangay: barangayFromDescription(row.ProjectDescription, barangayNames),
  lat: row.Latitude,
  lon: row.Longitude,
  contractCost: row.ContractCost,
  contractor: row.Contractor,
  implementingOffice: row.ImplementingOffice,
  startDate: parseRecordDate(row.StartDate),
  completionDate: parseRecordDate(row.CompletionDateActual),
  // No official COA finding is linked to any of these projects yet.
  coaNote: null,
}));
