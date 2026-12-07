import { ImageResponse } from "next/og";
import { OG_SIZE, OgCardImage } from "@/lib/og/card";
import { loadPrimaryHubCard } from "@/lib/og/load";

export const alt = "WHERE 2 RUN primary hub";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  const card = await loadPrimaryHubCard(decodeURIComponent(state));
  return new ImageResponse(<OgCardImage card={card} />, size);
}
