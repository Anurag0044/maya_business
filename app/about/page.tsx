import type { Metadata } from "next";
import AboutView from "@/components/AboutView";

export const metadata: Metadata = {
  title: "About Us — MAYA Business",
  description:
    "Learn how MAYA Business brings voice reception, scheduling, and operations into one calm platform.",
};

export default function AboutPage() {
  return <AboutView />;
}
