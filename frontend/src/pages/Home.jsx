import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api, onImgError } from "@/lib/api";
import SEOHead, { softwareAppNode } from "@/lib/seo";
import MicroSaasSuite from "@/components/MicroSaasSuite";
import * as Icons from "lucide-react";
import { ArrowRight, ArrowUpRight, Briefcase, GraduationCap, Mic, BookOpen, CheckCircle2, Award, Users, Layers, Mail, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PILLAR_ICON = { Briefcase, GraduationCap, Mic, BookOpen };

export default function Home() {
  const [cfg, setCfg] = useState(null);
  const [articles, setArticles] = useState([]);
  const [email, setEmail] = useState("");
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    api.get("/config").then(setCfg).catch(() => {});
    api.get("/articles").then((d) => setArticles(d.articles.slice(0, 3))).catch(() => {});
  }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubLoading(true);
    try {
      await api.post("/newsletter", { email, source_url: "/" });
      toast.success("¡Suscrito! Gracias por unirte.");
      setEmail("");
    } catch { toast.error("No se pudo suscribir, intenta de nuevo."); }
    finally { setSubLoading(false); }
  };

  if (!cfg) return <div className="min-h-[60vh] grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;
  const { site, stats, pillars, specializations, tools } = cfg;

  return (
    <div>
      <SEOHead
        title="Executive Media & AI Leader"
        description="Ronald De la Cruz — Consultoría estratégica de medios, analítica e IA para empresas y Hub de Certificaciones de Google para profesionales."
        path="/"
        jsonld={softwareAppNode(tools)}
      />

      {/* HERO */}
      <section className="bg-gradient-to-b from-white via-[#F8F9FA] to-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 bg-[#EBF7F1] text-[#2B8256] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#A3D9BC]">
              <span className="w-2 h-2 rounded-full bg-[#339966] animate-pulse" /> COO & VP de Medios · Grupo P Latam
            </span>
            <h1 className="mt-5 font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-[#041411] leading-[1.05] tracking-tight">
              Líder Ejecutivo en Medios, Analítica & <span className="text-[#339966]">Inteligencia Artificial</span>
            </h1>
            <p className="mt-5 text-lg text-[#818181] max-w-xl leading-relaxed">
              +15 años escalando entornos digitales. Ayudo a empresas a auditar y optimizar su inversión publicitaria, y formo a profesionales con el Hub de Certificaciones de Google.
            </p>
            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              <Link to="/contacto" data-testid="hero-b2b-cta" className="group bg-[#339966] hover:bg-[#2B8256] text-white rounded-2xl p-5 transition-all hover:shadow-[0_12px_24px_rgba(51,153,102,0.25)]">
                <span className="text-xs uppercase tracking-wide text-white/70">Empresas & Directorios</span>
                <span className="block font-heading font-semibold text-lg mt-1 flex items-center justify-between">Consultoría & Medios + IA <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
              </Link>
              <Link to="/certificado-de-google" data-testid="hero-edu-cta" className="group bg-white border border-[#E2E8F0] hover:border-[#339966] rounded-2xl p-5 transition-all hover:shadow-md">
                <span className="text-xs uppercase tracking-wide text-[#818181]">Profesionales & Alumnos</span>
                <span className="block font-heading font-semibold text-lg mt-1 text-[#041411] flex items-center justify-between">Certificaciones & Recursos Gratis <ArrowRight className="w-5 h-5 text-[#339966] group-hover:translate-x-1 transition-transform" /></span>
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-[#EBF7F1] to-transparent rounded-[2rem] -z-10" />
            <img src={site.portrait} referrerPolicy="no-referrer" onError={onImgError} alt="Ronald De la Cruz" className="rounded-[2rem] w-full max-w-md mx-auto shadow-[0_20px_50px_rgba(4,20,17,0.15)] object-cover aspect-[4/5]" />
            <div className="absolute -bottom-5 -left-2 sm:left-6 bg-white rounded-2xl shadow-lg border border-[#E2E8F0] px-5 py-3 flex gap-5">
              {[["+150", "Certificados"], ["+400", "Alumnos"], ["8", "Módulos"]].map(([n, l]) => (
                <div key={l} className="text-center"><div className="font-heading font-bold text-xl text-[#339966]">{n}</div><div className="text-[11px] text-[#818181]">{l}</div></div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <SectionTitle eyebrow="Autoridad comprobada" title="Los 4 Pilares" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
          {pillars.map((p, i) => {
            const Icon = PILLAR_ICON[p.icon] || Briefcase;
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                data-testid={`pillar-${p.id}`} className="bg-white border border-[#E2E8F0] rounded-2xl p-6 hover:shadow-md hover:-translate-y-1 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#EBF7F1] grid place-items-center group-hover:bg-[#339966] transition-colors">
                  <Icon className="w-6 h-6 text-[#339966] group-hover:text-white transition-colors" />
                </div>
                <span className="inline-block mt-4 text-[11px] font-semibold text-[#2B8256] bg-[#EBF7F1] px-2.5 py-1 rounded-full">{p.badge}</span>
                <h3 className="font-heading font-semibold text-lg text-[#041411] mt-3">{p.title}</h3>
                <p className="text-sm text-[#818181] mt-2 leading-relaxed">{p.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* SPECIALIZATIONS */}
      <section className="bg-[#F8F9FA] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionTitle eyebrow="Expertise" title="6 Especializaciones Principales" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {specializations.map((s, i) => {
              const Icon = Icons[s.icon] || Icons.Target;
              return (
                <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                  data-testid={`spec-${s.id}`} className="cuadroesp bg-white border border-[#E2E8F0] rounded-2xl p-7 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-[#339966]/40 group relative overflow-hidden">
                  <span className="h-1 w-0 group-hover:w-full bg-[#339966] transition-all duration-500 absolute top-0 left-0" />
                  <Icon className="w-8 h-8 text-[#339966]" />
                  <h3 className="font-heading font-semibold text-xl text-[#041411] mt-4">{s.title}</h3>
                  <p className="text-sm text-[#818181] mt-2 leading-relaxed">{s.description}</p>
                  <div className="mt-4 text-xs font-semibold text-[#2B8256] flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> {s.metrics}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MICRO-SAAS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <SectionTitle eyebrow="Laboratorio Interactivo" title="Suite de Diagnóstico & Medios" subtitle="4 herramientas Micro-SaaS para auditar y planificar tu inversión en segundos." />
        <div className="mt-10"><MicroSaasSuite /></div>
        <div className="text-center mt-6">
          <Link to="/herramientas" className="inline-flex items-center gap-1.5 text-[#339966] font-heading font-semibold hover:gap-2.5 transition-all">Ver todas las herramientas <ArrowUpRight className="w-4 h-4" /></Link>
        </div>
      </section>

      {/* CERT HUB HIGHLIGHT */}
      <section className="bg-[#041411] text-white py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-[#67C99A] text-sm font-semibold uppercase tracking-wide">Hub Educativo</span>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-3">Certificaciones de Google & Recursos Gratis</h2>
            <p className="text-white/70 mt-4 max-w-lg">Prepárate con bancos de preguntas reales, simulador de examen cronometrado y Ebooks gratuitos de Google Ads y Meta Ads.</p>
            <div className="flex gap-6 mt-7">
              {[[Award, stats.certifications, "Certificados"], [Users, stats.students, "Alumnos"], [Layers, stats.modules, "Módulos"]].map(([I, n, l], idx) => (
                <div key={idx} className="flex items-center gap-2"><I className="w-5 h-5 text-[#67C99A]" /><span className="font-heading font-bold text-2xl">{n}</span><span className="text-white/60 text-sm">{l}</span></div>
              ))}
            </div>
            <Link to="/certificado-de-google" data-testid="cert-hub-cta" className="inline-flex items-center gap-2 mt-8 bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold px-6 py-3 rounded-full transition-all">
              Explorar certificaciones <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {["Búsqueda", "Display", "Video", "Shopping", "Apps", "Medición", "Creatividades", "GA4"].map((m) => (
              <div key={m} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#67C99A]" /><span className="text-sm">{m}</span></div>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST BLOG */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="flex items-end justify-between">
          <SectionTitle eyebrow="Blog" title="Últimas publicaciones" align="left" />
          <Link to="/blog" className="hidden sm:inline-flex items-center gap-1.5 text-[#339966] font-heading font-semibold hover:gap-2.5 transition-all">Ver todo <ArrowUpRight className="w-4 h-4" /></Link>
        </div>
        <div className="grid sm:grid-cols-3 gap-6 mt-10">
          {articles.map((a) => (
            <Link key={a.slug} to={`/${a.slug}`} data-testid={`home-article-${a.slug}`} className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-md transition-all">
              <div className="aspect-[16/10] overflow-hidden"><img src={a.hero_image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div>
              <div className="p-5">
                <span className="text-[11px] font-semibold text-[#2B8256] bg-[#EBF7F1] px-2.5 py-1 rounded-full">{a.category}</span>
                <h3 className="font-heading font-semibold text-lg text-[#041411] mt-3 line-clamp-2 group-hover:text-[#339966] transition-colors">{a.title}</h3>
                <p className="text-sm text-[#818181] mt-2 line-clamp-2">{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pb-20">
        <div className="bg-gradient-to-br from-[#EBF7F1] to-white border border-[#A3D9BC] rounded-3xl p-8 sm:p-12 text-center">
          <Mail className="w-10 h-10 text-[#339966] mx-auto" />
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#041411] mt-4">Suscríbete al Newsletter</h2>
          <p className="text-[#818181] mt-2">Recursos, artículos y novedades de medios, analítica e IA.</p>
          <form onSubmit={subscribe} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input data-testid="newsletter-email" type="email" placeholder="tucorreo@empresa.com" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white" />
            <Button data-testid="newsletter-submit" type="submit" disabled={subLoading} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl px-6">
              {subLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Suscribirme"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ eyebrow, title, subtitle, align = "center" }) {
  return (
    <div className={align === "center" ? "text-center max-w-2xl mx-auto" : ""}>
      <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">{eyebrow}</span>
      <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#041411] mt-2 tracking-tight">{title}</h2>
      {subtitle && <p className="text-[#818181] mt-3">{subtitle}</p>}
    </div>
  );
}
