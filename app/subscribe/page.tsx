import { redirect } from "next/navigation";
import { GuestCheckout } from "@/components/guest-checkout";
import { PageBack } from "@/components/page-back";
import { headers } from "next/headers";
import { authConfigured, billingConfigured } from "@/lib/server/config";
import { visitorPrices } from "@/lib/server/pricing";
import { currentUser } from "@/lib/server/auth";
import { privateMetadata } from "@/lib/seo";

// Renders only once its content is ready: no loading screen is ever shown in its place (no loading.tsx, no fallback).
export const instant = false;
export const metadata = { ...privateMetadata, title: "Subscribe" };

/** Membership checkout for visitors without an account, priced in their country's currency; members manage plans in the dashboard. */
export default async function Page({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  if (authConfigured() && await currentUser()) redirect("/learning/plans");
  const plan = (await searchParams).plan;
  return <><PageBack language /><GuestCheckout
    initialTier={plan === "yearly" ? "yearly" : "monthly"}
    enabled={authConfigured() && billingConfigured()}
    prices={await visitorPrices(await headers())} /></>;
}
