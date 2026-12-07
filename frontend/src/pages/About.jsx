import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, onImgError } from "@/lib/api";
import SEOHead from "@/lib/seo";
import AuthorCard from "@/components/AuthorCard";
import { CheckCircle2, Briefcase, GraduationCap, Mic, BookOpen, Building2 } from "lucide-react";

const INSTITUTIONS = ["Grupo P Latam", "Performance", "Index", "sPider", "ESAN Graduate School", "Universidad de Lima", "USMP", "University of Cambridge"];

export default function About() {
  const [site, setSite] = useState(null);
  useEffect(() => { api.get("/config").then((d) => setSite(d.site)).catch(() => {}); }, []);

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Sobre Mí" description="Trayectoria ejecutiva, académica y docente de Ronald De la Cruz, COO & VP de Medios en Grupo P Latam." path="/sobre-mi/" />

      <div className="grid md:grid-cols-[320px_1fr] gap-10 items-start">
        <div className="md:sticky md:top-24">
          <img src={site?.portrait || "https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp"} referrerPolicy="no-referrer" onError={onImgError} alt="Ronald De la Cruz" className="rounded-3xl w-full shadow-lg border border-[#E2E8F0] aspect-[4/5] object-cover" />
          <div className="mt-5 space-y-2 text-sm">
            <a href="mailto:HOLA@RONALD-DELACRUZ.PE" className="block text-[#339966] font-semibold">HOLA@RONALD-DELACRUZ.PE</a>
            <a href="tel:+51985195999" className="block text-[#818181]">+51 985 195 999</a>
          </div>
        </div>

        <div>
          <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Sobre Mí</span>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-2 leading-tight">Executive Media & AI Leader</h1>
          <p className="text-lg text-[#818181] mt-5 leading-relaxed">
            Soy Ronald De la Cruz, líder ejecutivo con más de 15 años liderando entornos digitales. Actualmente COO & VP de Medios en Grupo P Latam, y socio en Performance (central de medios digitales con sede en Lima y oficinas en Guayaquil), Index (central de medios offline) y sPider (consultora de Data Science y Hub Programático).
          </p>

          <div className="aspect-video rounded-2xl overflow-hidden mt-8 border border-[#E2E8F0] shadow-sm">
            <iframe data-testid="about-video" className="w-full h-full" src="https://www.youtube.com/embed/1MTkZPys7mU" title="Ronald De la Cruz" allowFullScreen />
          </div>

          <div className="mt-10 space-y-6">
            {[
              { icon: Briefcase, t: "Emprendedor & Ejecutivo", d: "COO & VP de Medios en Grupo P Latam. Socio en Performance, Index y sPider, liderando medios digitales, offline, data science y programática en Latinoamérica." },
              { icon: GraduationCap, t: "Académico", d: "Magíster (c) en Publicidad por la USMP, Licenciado en Publicidad y Especialización en Business Analytics por la University of Cambridge. Participante de mesas técnicas del perfil profesional de Marketing Digital." },
              { icon: BookOpen, t: "Catedrático", d: "Docente de Pregrado y Posgrado en ESAN Graduate School of Business y en la Universidad de Lima." },
              { icon: Mic, t: "Speaker", d: "Conferencista nacional e internacional. Cobertura del Meta Performance Marketing Summit (San José, California) y Affiliate World Europe (Barcelona)." },
            ].map((b) => (
              <div key={b.t} data-testid={`about-block-${b.t.split(" ")[0].toLowerCase()}`} className="flex gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#EBF7F1] grid place-items-center flex-shrink-0"><b.icon className="w-5 h-5 text-[#339966]" /></div>
                <div>
                  <h3 className="font-heading font-semibold text-lg text-[#041411]">{b.t}</h3>
                  <p className="text-[#818181] mt-1 leading-relaxed">{b.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h3 className="font-heading font-semibold text-lg text-[#041411] flex items-center gap-2"><Building2 className="w-5 h-5 text-[#339966]" /> Instituciones & Empresas</h3>
            <div className="flex flex-wrap gap-2 mt-4">
              {INSTITUTIONS.map((i) => (
                <span key={i} className="text-sm bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A] px-4 py-2 rounded-full flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#339966]" /> {i}</span>
              ))}
            </div>
          </div>

          <AuthorCard />
          <Link to="/contacto" className="inline-flex bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold px-6 py-3 rounded-full transition-all">Trabajemos juntos</Link>
        </div>
      </div>
    </div>
  );
}
