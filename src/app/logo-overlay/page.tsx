import type { Metadata } from "next";

import { LogoOverlayStudio } from "@/features/logo-overlay/components/logo-overlay-studio";

export const metadata: Metadata = {
  title: "Bulk logo overlay",
  description:
    "Stamp one logo onto a whole batch of photos with consistent size, margins, opacity, and rotation. Export JPG or PNG files as a ZIP, all in your browser.",
};

export default function LogoOverlayPage() {
  return <LogoOverlayStudio />;
}
