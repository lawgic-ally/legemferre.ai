import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ProcessBoard from "./ProcessBoard";

export const metadata: Metadata = {
  title: "Proposal process — Legem Ferre",
  description: "Follow proposal stages, review gates, and decision records.",
};

export default function ProcessPage() {
  return <><SiteHeader /><ProcessBoard /><SiteFooter /></>;
}
