import { homeOg, ogSize } from "@/lib/og";

export const alt = "UX fixes";
export const size = ogSize;
export const contentType = "image/png";
// Rendered once at build time into out/.
export const dynamic = "force-static";

export default function Image() {
  return homeOg();
}
