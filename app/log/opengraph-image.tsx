import { homeOg, ogSize } from "@/lib/og";

// The log page sets its own openGraph object, which drops the image inherited
// from the root segment. Reuse the home card here so shared links keep a preview.
export const alt = "UX fixes";
export const size = ogSize;
export const contentType = "image/png";
// Rendered once at build time into out/.
export const dynamic = "force-static";

export default function Image() {
  return homeOg();
}
