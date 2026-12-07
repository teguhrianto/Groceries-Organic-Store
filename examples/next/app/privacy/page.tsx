import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { privacy } from "../../lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How the Freshcery demo stores and uses your information.",
};

export default function PrivacyPage() {
  return <LegalPage document={privacy} />;
}
