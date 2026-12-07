import Intro from "@/components/intro/Intro";
import PageMotion from "@/components/PageMotion";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Inventory from "@/components/Inventory";
import Projects from "@/components/Projects";
import OffClock from "@/components/OffClock";
import History from "@/components/History";
import Contact from "@/components/Contact";

export default function Home() {
  return <><Intro /><main id="top"><PageMotion /><Hero /><About /><Inventory /><Projects /><History /><OffClock /><Contact /></main></>;
}
