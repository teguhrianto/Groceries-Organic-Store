import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "../components/AuthShell";
import { LoginForm } from "../components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Freshcery account to track deliveries and manage your details.",
};

type SearchParams = Promise<{ next?: string | string[] }>;

function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good to see you."
      description="Your deliveries, saved addresses and order history are waiting. Sign in with the demo account or your own browser-local account."
      image="/editorial/market-stall.jpg"
      imageAlt="A market stall filled with colourful produce"
      quote="The tomatoes arrived still warm from the glasshouse. I have never had a supermarket delivery feel like a treat before."
      quoteBy="Maya C. · customer since 2024"
      footer={
        <p>
          New to Freshcery? <Link href="/register">Create an account</Link>
        </p>
      }
    >
      <LoginForm nextPath={safeNext(params.next)} />
    </AuthShell>
  );
}
