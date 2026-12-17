import { Metadata } from "next";
import { TierGarmentsClient } from "./TierGarmentsClient";

export const metadata: Metadata = {
  title: "Browse Garments by Tier | DRS Storefront",
  description: "Browse designer garments by tier: Casual, Occasion, and Luxury",
};

interface TierGarmentsPageProps {
  params: { tier: "casual" | "occasion" | "luxury" };
}

export default function TierGarmentsPage({ params }: TierGarmentsPageProps) {
  const tier = params.tier.toUpperCase() as "CASUAL" | "OCCASION" | "LUXURY";
  
  return <TierGarmentsClient tier={tier} />;
}