import { Metadata } from "next";
import { freeMedicines, medicinePlaces } from "@/data/medicines";
import { safeJsonLd } from "@/lib/utils";
import FreeMedicinesClient from "./FreeMedicinesClient";

const title = "Is Your Medicine Free? PhilHealth GAMOT in Iligan";
const description =
  "Check if your medicine is on PhilHealth's free list, and find the clinics and pharmacies in Iligan City where you can get it.";

export const metadata: Metadata = { title, description };

export default function FreeMedicinesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: "https://betteriligancity.org/services/free-medicines",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FreeMedicinesClient medicines={freeMedicines} places={medicinePlaces} />
    </>
  );
}
