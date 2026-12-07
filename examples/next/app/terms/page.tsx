import type { Metadata } from "next";
import { LegalPage } from "../components/LegalPage";
import { terms } from "../../lib/legal";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description: "The terms that apply to the Freshcery demo storefront.",
};

export default function TermsPage() {
  return <LegalPage document={terms} />;
}
