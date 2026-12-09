import { Chrome } from "@/components/site/Chrome";
import { Hero } from "@/components/site/Hero";
import { Work } from "@/components/site/Work";
import { About } from "@/components/site/About";
import { Cta, Experience, Footer, Log, Tools } from "@/components/site/Sections";

export default function Home() {
  return (
    <main>
      <Chrome />
      <Hero />
      <Tools />
      <Work />
      <Experience />
      <About />
      <Log />
      <Cta />
      <Footer />
    </main>
  );
}
