import { Hero } from "@/components/dashboard/hero";
import { HowItFlows } from "@/components/dashboard/how-it-flows";
import { PrivacyBand } from "@/components/dashboard/privacy-band";
import { ToolsShowcase } from "@/components/dashboard/tools-showcase";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItFlows />
      <ToolsShowcase />
      <PrivacyBand />
    </>
  );
}
