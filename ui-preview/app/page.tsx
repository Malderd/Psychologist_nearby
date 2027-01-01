import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/landing/hero";
import { About } from "@/components/landing/about";
import { Approach } from "@/components/landing/approach";
import { Requests } from "@/components/landing/requests";
import { Reviews } from "@/components/landing/reviews";
import { Pricing } from "@/components/landing/pricing";
import { Contact } from "@/components/landing/contact";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Approach />
        <Requests />
        <Reviews />
        <Pricing />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
