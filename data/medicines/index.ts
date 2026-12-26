// SERVER-ONLY MODULE: importing this from a "use client" file would bundle zod
// into the browser build. Pages pass the parsed data down as props.
import {
  MedicinePlacesSchema,
  MedicinesArraySchema,
} from "@/validations/medicineSchema";
import rawMedicines from "./medicines.json";
import rawPlaces from "./places.json";

export const freeMedicines = MedicinesArraySchema.parse(rawMedicines);
export const medicinePlaces = MedicinePlacesSchema.parse(rawPlaces);
