import type { Metadata } from "next";
import Lab from "@/components/intro/Lab";

// A private page for judging the opening's sounds. It is not linked from the site.
export const metadata: Metadata = { title: "Intro sounds", robots: { index: false, follow: false } };

export default function IntroLabPage() {
  return <Lab />;
}
