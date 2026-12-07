import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import SEOHead from "@/lib/seo";
import * as Icons from "lucide-react";
import { Award, Users, Layers, Download, ArrowRight, FileText } from "lucide-react";

export default function CertHub() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/certifications").then(setData).catch(() => {}); }, []);
  if (!data) return <div className="min-h-[50vh] grid place-items-center"><Icons.Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;
  const { certifications, stats, ebooks } = data;

  return (
    <div>
      <SEOHead title="Hub de Certificaciones de Google" description="Prepárate para las certificaciones de Google Ads y GA4 con bancos de preguntas reales, simulador de examen y Ebooks gratuitos." path="/certificado-de-google/" />

      <section className="bg-gradient-to-b from-[#EBF7F1] to-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 text-center">
          <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Hub Educativo · Recursos Gratis</span>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-2 tracking-tight max-w-3xl mx-auto">Certificaciones de Google & Recursos Gratis</h1>
          <p className="text-[#818181] mt-4 max-w-2xl mx-auto text-lg">Domina Google Ads y GA4 con guías interactivas, buscador de respuestas y el Modo Simulador de Examen cronometrado.</p>
          <div className="flex justify-center gap-6 sm:gap-10 mt-8">
            {[[Award, stats.certifications, "Certificados"], [Users, stats.students, "Alumnos"], [Layers, stats.modules, "Módulos"]].map(([I, n, l], i) => (
              <div key={i} data-testid={`hub-stat-${i}`} className="text-center">
                <I className="w-6 h-6 text-[#339966] mx-auto" />
                <div className="font-heading font-bold text-3xl text-[#041411] mt-1">{n}</div>
                <div className="text-sm text-[#818181]">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ebooks */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <h2 className="font-heading font-bold text-2xl text-[#041411] mb-5">Ebooks gratuitos</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {ebooks.map((e) => (
            <a key={e.title} href={e.file} target="_blank" rel="noreferrer" data-testid={`ebook-${e.title.includes("Google") ? "google" : "meta"}`}
              className="flex items-center gap-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 hover:shadow-md hover:border-[#339966]/40 transition-all group">
              <div className="w-14 h-14 rounded-xl grid place-items-center text-white flex-shrink-0" style={{ background: e.cover_color }}><FileText className="w-7 h-7" /></div>
              <div className="flex-1">
                <h3 className="font-heading font-semibold text-[#041411]">{e.title}</h3>
                <p className="text-sm text-[#818181]">PDF descargable · Gratis</p>
              </div>
              <Download className="w-5 h-5 text-[#339966] group-hover:translate-y-0.5 transition-transform" />
            </a>
          ))}
        </div>
      </section>

      {/* 8 certifications */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <h2 className="font-heading font-bold text-2xl text-[#041411] mb-5">Las 8 Certificaciones</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {certifications.map((c) => {
            const Icon = Icons[c.icon] || Icons.Award;
            return (
              <Link key={c.slug} to={`/recursos-gratis/${c.slug}`} data-testid={`cert-card-${c.slug}`}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-6 hover:shadow-md hover:-translate-y-1 hover:border-[#339966]/40 transition-all group flex flex-col">
                <div className="w-11 h-11 rounded-xl bg-[#EBF7F1] grid place-items-center group-hover:bg-[#339966] transition-colors"><Icon className="w-5 h-5 text-[#339966] group-hover:text-white transition-colors" /></div>
                <span className="text-[11px] font-semibold text-[#2B8256] mt-4">{c.category}</span>
                <h3 className="font-heading font-semibold text-[#041411] mt-1 leading-snug flex-1">{c.title}</h3>
                <span className="inline-flex items-center gap-1 text-sm text-[#339966] font-semibold mt-4">Ver guía <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
