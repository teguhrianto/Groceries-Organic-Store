import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "../components/AuthShell";
import { RegisterForm } from "../components/RegisterForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a Freshcery account to track deliveries, save addresses and reorder favourites.",
};

type SearchParams = Promise<{ next?: string | string[] }>;

function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <AuthShell
      eyebrow="Join the harvest"
      title="A shorter path to dinner."
      description="Create an account to follow a crate from the field to your door, save your delivery details and reorder the things you loved."
      image="/editorial/farm-rows.jpg"
      imageAlt="Rows of crops on a hillside farm"
      quote="We wanted the people growing our food to have names, faces and a fair share of the money. So we built the store we wanted to shop in."
      quoteBy="The Freshcery growers' collective"
      footer={
        <p>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      }
    >
      <RegisterForm nextPath={safeNext(params.next)} />
    </AuthShell>
  );
}
