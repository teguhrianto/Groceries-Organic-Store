import type { Metadata } from "next";
import { AccountShell } from "../../components/AccountShell";
import { SettingsView } from "../../components/SettingsView";

export const metadata: Metadata = {
  title: "Account settings",
  description: "Manage your Freshcery profile, delivery address and preferences.",
};

export default function SettingsPage() {
  return (
    <AccountShell
      active="settings"
      eyebrow="Your account"
      title="Settings"
      description="Keep your details and delivery preferences up to date."
    >
      <SettingsView />
    </AccountShell>
  );
}
