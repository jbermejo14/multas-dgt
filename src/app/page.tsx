import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { HomePageView } from "@/components/HomePageView";

export const metadata: Metadata = {
  title: {
    absolute: "Calculadora de multas de tráfico, puntos y radares DGT | Ododex",
  },
  description:
    "Calcula tu multa por exceso de velocidad con la regla del 3-5% (Orden ICT/155/2020), los puntos que pierdes según la Ley de Seguridad Vial y el mapa de radares.",
  alternates: {
    canonical: absoluteUrl("/"),
  },
};

export default function Page() {
  return <HomePageView />;
}
