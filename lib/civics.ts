const OUR_HOST = "betteriligancity.org";

export const HOW_ILIGAN_WORKS_PATH = "/transparency/how-iligan-works";

/** True for a link that leaves BetterIligan (an official source). */
export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** The site a link goes to, shown under its label ("lawphil.net"). */
export function hostOf(href: string): string {
  if (!isExternal(href)) return OUR_HOST;
  const host = href.replace(/^https?:\/\//, "").split(/[/?#]/)[0];
  return host.replace(/^www\./, "");
}
