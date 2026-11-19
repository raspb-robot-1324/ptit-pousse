import Hero from '@/components/sections/Hero';
import Context from '@/components/sections/Context';
import Anatomy from '@/components/sections/Anatomy';
import Architecture from '@/components/sections/Architecture';
import Features from '@/components/sections/Features';
import Companion from '@/components/sections/Companion';
import InContext from '@/components/sections/InContext';
import Benefits from '@/components/sections/Benefits';
import Shop from '@/components/sections/Shop';
import FinalCta from '@/components/sections/FinalCta';

/**
 * The page is an argument, in order: feel it, understand why it exists,
 * choose a module, watch the joint come apart, look at the details, meet the
 * companion, see it in a room, weigh the consequences, buy one, close.
 * Section order is a design decision, not a refactor.
 */
export default function Page() {
  return (
    <>
      <Hero />
      <Context />
      <Anatomy />
      <Architecture />
      <Features />
      <Companion />
      <InContext />
      <Benefits />
      <Shop />
      <FinalCta />
    </>
  );
}
