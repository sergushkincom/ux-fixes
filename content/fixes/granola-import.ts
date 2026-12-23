import type { Fix } from "@/content/types";

// [DENYS: confirm product type and problem type]
// Import connects Zoom, an agent, and Granola, so the problem is an integration.
// The same screen is the setup for that path, so onboarding fits too.
// [DENYS: add a Figma link only if the file is public]
// [DENYS: add a code link if there is one]

const fix: Fix = {
  slug: "granola-import",
  product: "Granola",
  title: "Import transcripts",
  date: "2026-12-04",
  problem:
    "The current Settings › Import transcripts screen buries one path inside a platform chip row plus three equal accordions.",
  // [DENYS: rewrite this line if it isn't how you'd say it]
  annoyance:
    "I open Import transcripts and the one path is buried in a chip row and three equal accordions.",
  disclaimer: "Unofficial concept, not affiliated with Granola.",
  productTypes: ["ai-tools", "productivity"],
  problemTypes: ["integrations", "onboarding"],
  pins: [
    {
      n: 1,
      title: "Choice with no effect",
      line: "The platform choice (Zoom) isn’t visibly tied to anything below.",
      x: 84,
      y: 24.9,
    },
    {
      n: 2,
      title: "One choice, three accordions",
      line: "Three import methods look like three equal accordions, though it’s one choice.",
      x: 84,
      y: 76.8,
    },
    {
      n: 3,
      title: "Status mixed with instructions",
      line: "Connection status is mixed with instructions.",
      x: 81.8,
      y: 56.1,
    },
    {
      n: 4,
      title: "Three levels of nesting",
      line: "Agent tabs sit inside step 1, inside a card: three levels of nesting.",
      x: 81.8,
      y: 51.5,
    },
    {
      n: 5,
      title: "Action detached from the flow",
      line: "‘Copy instruction’ is detached from the flow and active before setup is done.",
      x: 82.5,
      y: 68.8,
    },
  ],
  fix: [
    "The current Settings › Import transcripts screen buries one path (pick a source, pick a method, connect, then act) inside a platform chip row plus three equal accordions, mixes connection status with instructions, nests agent tabs three levels deep, and leaves “Copy instruction” active before setup is finished.",
    "The concept turns that into one path: a “Your import path” status strip, source cards that drive the screen, one segmented control for the import method (with “With AI agent” marked Recommended), a setup panel that matches the method, and one primary action locked until that setup is done. For Zoom with an AI agent, the action is “Copy import prompt”, locked until Zoom is connected, with the hint “Available after Zoom is connected.” Upload and paste end with Import, locked until an export or a transcript is there.",
  ],
  principles: [
    {
      title: "Source drives the screen",
      line: "Zoom is a selected card, and its link to Claude and Granola is drawn in the path above.",
    },
    {
      title: "One choice, one control",
      line: "Three accordions become one segmented control, with the recommended method marked.",
    },
    {
      title: "Status has its own place",
      line: "Connections live in the path and a live checklist, separate from the instructions.",
    },
    {
      title: "Flat structure",
      line: "Agent tabs shrink to compact chips inside one panel: one level instead of three.",
    },
    {
      title: "One primary action",
      line: "The primary action ends the flow, disabled until setup is done, with a hint why.",
    },
  ],
  applied: [
    "One path instead of three separate decisions: source, method, connect.",
    "Status and instructions are separated, so what is missing is visible at a glance.",
    "One primary action, enabled only at the moment it can work.",
  ],
  productUrl: "https://www.granola.ai",
  before: {
    src: "/fixes/granola-import/before.png",
    width: 2048,
    height: 1430,
    alt: "Before. Granola Settings, Import transcripts. Zoom is selected among platform chips, three import methods are accordions, and connection status sits inside the steps.",
  },
  after: {
    src: "/fixes/granola-import/after.png",
    width: 2048,
    height: 2246,
    alt: "After, a concept. Granola Settings, Import transcripts. A path from Zoom to Claude to Granola, source cards, one method control, and Copy import prompt locked until Zoom is connected.",
  },
};

export default fix;
