import { homeOg, ogSize } from "@/lib/og";

// The log page sets its own openGraph object, which drops the image inherited
// from the root segment. Reuse the home card here so shared links keep a preview.
export const alt = "UX fixes";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return homeOg();
}
