import {
  disasterFacilities,
  disasterGuides,
  disasterHotlines,
} from "@/data/disaster";
import { formatDate } from "@/lib/utils";
import type { DisasterGuide, Hotline } from "@/validations/disasterSchema";

// The page public/sw.js keeps on the device. It is plain HTML with no scripts,
// fonts or images, because nothing else is there to load when it is needed.
export const dynamic = "force-static";

const ORDER: Hotline["category"][] = [
  "government",
  "rescue",
  "medical",
  "fire",
  "police",
  "utility",
];
const HAZARDS: Record<DisasterGuide["hazard"], string> = {
  typhoon: "Typhoon",
  flood: "Flood",
  earthquake: "Earthquake",
};
const PHASES = { before: "Before", during: "During", after: "After" } as const;

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const rich = (text: string) =>
  escape(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

function call(display: string) {
  const digits = display.replace(/[^+\d]/g, "");
  // 7-digit landlines need the Iligan area code to work from a mobile phone
  const number = digits.length === 7 ? `063${digits}` : digits;
  return `<a class="call" href="tel:${number}">${escape(display)}</a>`;
}

// 911 has its own button above the list, and Iligan's own responders come first
const isLocal = ({ name }: Hotline) => name.includes("Iligan");
const hotlines = ORDER.flatMap((category) =>
  disasterHotlines
    .filter(
      (hotline) =>
        hotline.category === category && hotline.numbers.join() !== "911",
    )
    .sort((a, b) => Number(isLocal(b)) - Number(isLocal(a))),
)
  .map(
    ({ name, numbers }) =>
      `<li><h3>${escape(name)}</h3><div>${numbers.map(call).join("")}</div></li>`,
  )
  .join("");

const guides = disasterGuides
  .map(
    ({ hazard, phases }) =>
      `<details><summary>${HAZARDS[hazard]}</summary>${(
        Object.keys(PHASES) as (keyof typeof PHASES)[]
      )
        .map(
          (phase) =>
            `<h3>${PHASES[phase]}</h3><ul>${phases[phase]
              .map((step) => `<li>${rich(step)}</li>`)
              .join("")}</ul>`,
        )
        .join("")}</details>`,
  )
  .join("");

const places = (category: "evacuation" | "barangay") =>
  disasterFacilities
    .filter((facility) => facility.category === category)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(
      ({ name, address, tel }) =>
        `<li><strong>${escape(name)}</strong>${
          address ? `<span>${escape(address)}</span>` : ""
        }${tel ? call(tel) : ""}</li>`,
    )
    .join("");
const evacuation = places("evacuation");
const barangays = places("barangay");

const oldestCheck = disasterHotlines
  .map((hotline) => hotline.verifiedAt)
  .sort()[0];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Emergency numbers | BetterIliganCity.org</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f8fafc;color:#0f172a;font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:680px;margin:auto;padding:24px 16px 48px}
h1{font-size:30px;line-height:1.15;margin:0 0 8px}
h2{font-size:22px;margin:32px 0 12px}
h3{font-size:17px;margin:0 0 8px}
p{margin:0 0 12px;color:#334155}
a{color:#0052bc}
ul{margin:0;padding:0;list-style:none}
.big{display:block;margin:20px 0 8px;padding:18px;border-radius:12px;background:#b91c1c;color:#fff;font-size:24px;font-weight:700;text-align:center;text-decoration:none}
.list>li{padding:16px 0;border-top:1px solid #cbd5e1}
.list span{display:block;color:#475569}
.call{display:inline-block;margin:0 8px 8px 0;padding:11px 16px;border-radius:10px;background:#0052bc;color:#fff;font-weight:700;text-decoration:none}
.list>li>.call{margin-top:8px}
details{margin-bottom:10px;padding:0 16px;border:1px solid #cbd5e1;border-radius:12px;background:#fff}
summary{padding:15px 0;font-size:18px;font-weight:700;cursor:pointer}
details ul:not(.list){margin-bottom:18px;padding-left:20px;list-style:disc}
details li{margin-bottom:8px}
a:focus-visible,summary:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
</style>
</head>
<body><main>
<h1>Iligan emergency numbers</h1>
<p>This page works without internet. Calls still need a phone signal. <a href="">Try loading the page again</a></p>
<a class="big" href="tel:911">Call 911</a>
<ul class="list">${hotlines}</ul>
<p>Short numbers like 811 and 160 work inside Iligan only.</p>
<h2>What to do</h2>
${guides}
${evacuation || barangays ? "<h2>Places</h2>" : ""}
${evacuation ? `<details><summary>Evacuation centers</summary><p>Ask your barangay which one is open.</p><ul class="list">${evacuation}</ul></details>` : ""}
${barangays ? `<details><summary>Barangay halls</summary><ul class="list">${barangays}</ul></details>` : ""}
<p>Kept by volunteers, not an official city page. Follow the CDRRMO and your barangay officials. Numbers last checked on ${formatDate(new Date(`${oldestCheck}T12:00:00Z`))}.</p>
</main></body>
</html>`;

export function GET() {
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
