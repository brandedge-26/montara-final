import { HouseHero } from "@/components/home/HouseHero";
import { DiscoveryPaths } from "@/components/home/DiscoveryPaths";
import { CollectionHall } from "@/components/home/CollectionHall";
import { LivingScenes } from "@/components/home/LivingScenes";
import { ObjectEdit } from "@/components/home/ObjectEdit";
import { ShopHighlights } from "@/components/home/ShopHighlights";
import { HomeStacks } from "@/components/home/HomeStacks";
import { LabTeaser } from "@/components/home/LabTeaser";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { ProfessionalFeature } from "@/components/home/ProfessionalFeature";

export default function HomePage() {
  return (
    <>
      <HouseHero />
      <DiscoveryPaths />
      <CollectionHall />
      <LivingScenes />
      <ObjectEdit />
      <ShopHighlights />
      <HomeStacks />
      <LabTeaser />
      <JournalTeaser />
      <ProfessionalFeature />
    </>
  );
}
