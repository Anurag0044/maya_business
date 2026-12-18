import type { Metadata } from "next";
import AboutView from "@/components/AboutView";

export const metadata: Metadata = {
  title: "About Us — MAYA | IT, Consulting & AI Software Company",
  description:
    "MAYA is an IT, consulting, and AI software engineering company delivering MAYA Consultancy & Services for SaaS products, apps, and custom software.",
};

export default function AboutPage() {
  return <AboutView />;
}
