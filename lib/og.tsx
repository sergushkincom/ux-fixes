import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { getFix } from "@/content/fixes";
import { homeDisclaimer, homeIntro, siteName } from "@/content/site";

// Inter, SIL Open Font License. https://github.com/rsms/inter
export const ogSize = { width: 1200, height: 630 };

async function readBase64(path: string) {
  "use cache";
  cacheLife("max");
  const bytes = await readFile(path);
  return bytes.toString("base64");
}

async function fontFiles() {
  const [regular, medium] = await Promise.all([
    readBase64(join(process.cwd(), "assets/fonts/Inter-Regular.ttf")),
    readBase64(join(process.cwd(), "assets/fonts/Inter-Medium.ttf")),
  ]);
  return [
    {
      name: "Inter",
      data: Buffer.from(regular, "base64"),
      weight: 400 as const,
      style: "normal" as const,
    },
    {
      name: "Inter",
      data: Buffer.from(medium, "base64"),
      weight: 500 as const,
      style: "normal" as const,
    },
  ];
}

export async function homeOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#fff",
          color: "#111",
          padding: "72px",
          fontFamily: "Inter",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.03em" }}>{siteName}</div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 500,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            marginTop: 56,
            maxWidth: 920,
          }}
        >
          {homeIntro}
        </div>
        <div style={{ marginTop: "auto", fontSize: 24, lineHeight: 1.4 }}>{homeDisclaimer}</div>
      </div>
    ),
    { ...ogSize, fonts: await fontFiles() },
  );
}

export async function fixOg(slug: string) {
  const fix = getFix(slug);
  const title = fix?.title ?? "Fix";
  const product = fix?.product ?? "";
  const problem = fix?.problem ?? "";
  const disclaimer = fix?.disclaimer ?? "";
  const image = fix
    ? await readBase64(join(process.cwd(), "public", fix.after.src.replace(/^\//, "")))
    : null;
  const shotWidth = 500;
  const shotHeight = fix ? Math.round((shotWidth * fix.after.height) / fix.after.width) : 400;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#fff",
          color: "#111",
          padding: "48px",
          gap: "40px",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "560px",
            height: "100%",
          }}
        >
          <div style={{ fontSize: 20, letterSpacing: "0.04em" }}>{product}</div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              marginTop: 16,
            }}
          >
            {title}
          </div>
          <div style={{ width: "100%", height: "1px", background: "#111", marginTop: 28 }} />
          <div style={{ fontSize: 22, lineHeight: 1.4, marginTop: 28 }}>{problem}</div>
          <div style={{ marginTop: "auto", fontSize: 18, lineHeight: 1.4 }}>{disclaimer}</div>
        </div>
        {image ? (
          // ImageResponse renders its own <img>. next/image cannot run here.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            width={shotWidth}
            height={shotHeight}
            src={`data:image/png;base64,${image}`}
            style={{ border: "1px solid #e6e6e6" }}
          />
        ) : null}
      </div>
    ),
    { ...ogSize, fonts: await fontFiles() },
  );
}
