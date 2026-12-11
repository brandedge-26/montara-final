import { HouseHero } from "@/components/home/HouseHero";
import { DiscoveryPaths } from "@/components/home/DiscoveryPaths";
import { CollectionHall } from "@/components/home/CollectionHall";
import { LivingScenes } from "@/components/home/LivingScenes";
import { ObjectEdit } from "@/components/home/ObjectEdit";
import { ShopHighlights } from "@/components/home/ShopHighlights";
import { PinkSaltCollection } from "@/components/home/PinkSaltCollection";
import { CottonCraftBags } from "@/components/home/CottonCraftBags";
import { BathSaltRituals } from "@/components/home/BathSaltRituals";
import { GiftingEdit } from "@/components/home/GiftingEdit";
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
      <PinkSaltCollection />
      <CottonCraftBags />
      <BathSaltRituals />
      <GiftingEdit />
      <HomeStacks />
      <LabTeaser />
      <JournalTeaser />
      <ProfessionalFeature />
    </>
  );
}
