import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import SEOHead, { softwareAppNode } from "@/lib/seo";
import MicroSaasSuite from "@/components/MicroSaasSuite";
import AuthorCard from "@/components/AuthorCard";

export default function Tools() {
  const [tools, setTools] = useState([]);
  useEffect(() => { api.get("/config").then((d) => setTools(d.tools)).catch(() => {}); }, []);
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Herramientas Micro-SaaS" description="4 herramientas interactivas para auditar métricas, planificar tu mix de medios, medir madurez digital y readiness de IA." path="/herramientas/" jsonld={softwareAppNode(tools)} />
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Laboratorio Interactivo</span>
        <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-2 tracking-tight">Suite de Diagnóstico & Medios</h1>
        <p className="text-[#818181] mt-4 text-lg">Herramientas ejecutivas gratuitas para tomar decisiones de inversión publicitaria basadas en datos. Recibe tu Reporte Ejecutivo por correo.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
        {tools.map((t) => (
          <div key={t.id} data-testid={`tool-card-${t.id}`} className="bg-[#F8F9FA] border border-[#E2E8F0] rounded-2xl p-5">
            <h3 className="font-heading font-semibold text-[#041411]">{t.name}</h3>
            <p className="text-sm text-[#818181] mt-2">{t.description}</p>
          </div>
        ))}
      </div>
      <div className="mt-10"><MicroSaasSuite /></div>
      <AuthorCard />
    </div>
  );
}
