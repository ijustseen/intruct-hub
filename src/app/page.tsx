import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Philosophy } from "@/components/philosophy";
import { Technologies } from "@/components/technologies";
import { OpenSource } from "@/components/open-source";
import { About } from "@/components/about";
import { Vision } from "@/components/vision";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <Projects />
        <Philosophy />
        <Technologies />
        <OpenSource />
        <About />
        <Vision />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
