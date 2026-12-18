import type { Metadata } from "next";
import ContactView from "@/components/ContactView";

export const metadata: Metadata = {
  title: "Contact — MAYA Business",
  description:
    "Reach MAYA Business directly via phone, WhatsApp, email, or Instagram.",
};

export default function ContactPage() {
  return <ContactView />;
}
