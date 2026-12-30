import type { Metadata } from "next";

import { InvitationStudio } from "@/features/invitations/components/invitation-studio";

export const metadata: Metadata = {
  title: "Invitation studio",
  description:
    "Personalize one invitation template for every guest on your list. Export JPG, PNG, and PDF files as a ZIP, all in your browser.",
};

export default function InvitationsPage() {
  return <InvitationStudio />;
}
