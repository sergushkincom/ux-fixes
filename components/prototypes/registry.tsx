"use client";

import type { ComponentType } from "react";
import { GranolaImportPrototype } from "@/components/prototypes/granola-import";

const prototypes: Record<string, ComponentType> = {
  "granola-import": GranolaImportPrototype,
};

export function FixPrototype({ slug }: { slug: string }) {
  const Prototype = prototypes[slug];
  if (!Prototype) return null;
  return (
    <section className="section">
      <h2>Try the fix</h2>
      <Prototype />
    </section>
  );
}
