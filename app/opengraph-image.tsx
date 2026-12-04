import { homeOg, ogSize } from "@/lib/og";

export const alt = "UX fixes";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return homeOg();
}
