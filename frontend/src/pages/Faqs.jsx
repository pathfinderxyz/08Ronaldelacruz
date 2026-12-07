import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import SEOHead, { faqNode } from "@/lib/seo";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Search, Mail, Phone, Loader2, MessageCircleQuestion } from "lucide-react";

export default function Faqs() {
  const [faqs, setFaqs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState(null);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/faqs").then((d) => { setFaqs(d.faqs); setCategories(d.categories); setCat(d.categories[0]); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const visible = faqs.filter((f) => {
    const matchCat = cat ? f.category === cat : true;
    const matchQ = q ? (f.question.toLowerCase().includes(q.toLowerCase()) || f.answer.toLowerCase().includes(q.toLowerCase())) : true;
    return q ? matchQ : matchCat;
  });

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Preguntas Frecuentes" description="Respuestas a las preguntas más frecuentes sobre consultoría, certificaciones, herramientas y servicios de Ronald De la Cruz." path="/preguntas-frecuentes/" jsonld={[faqNode(faqs)]} />
      <div className="text-center max-w-2xl mx-auto">
        <MessageCircleQuestion className="w-10 h-10 text-[#339966] mx-auto" />
        <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-3 tracking-tight">Preguntas Frecuentes</h1>
        <p className="text-[#818181] mt-3">{faqs.length} respuestas organizadas por tema. Usa el buscador para encontrar lo que necesitas.</p>
      </div>

      <div className="relative mt-8 max-w-lg mx-auto">
        <Search className="w-4 h-4 text-[#818181] absolute left-3 top-1/2 -translate-y-1/2" />
        <Input data-testid="faq-search" placeholder="Buscar en las preguntas..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>

      {!q && (
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {categories.map((c) => (
            <button key={c} data-testid={`faq-tab-${c}`} onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === c ? "bg-[#339966] text-white" : "bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A] hover:border-[#339966]/40"}`}>{c}</button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="min-h-[20vh] grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#339966]" /></div>
      ) : (
        <Accordion type="single" collapsible className="mt-8 space-y-3" data-testid="faq-accordion">
          {visible.map((f) => (
            <AccordionItem key={f.id} value={f.id} className="bg-white border border-[#E2E8F0] rounded-2xl px-5 data-[state=open]:border-[#339966]/40 data-[state=open]:shadow-sm">
              <AccordionTrigger data-testid={`faq-q-${f.id}`} className="font-heading font-semibold text-[#041411] text-left hover:no-underline">{f.question}</AccordionTrigger>
              <AccordionContent className="text-[#818181] leading-relaxed">{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
          {visible.length === 0 && <p className="text-center text-[#818181] py-8">No encontramos resultados para "{q}".</p>}
        </Accordion>
      )}

      <div className="mt-12 bg-[#041411] text-white rounded-3xl p-8 text-center">
        <h2 className="font-heading font-bold text-2xl">¿No encontraste tu respuesta?</h2>
        <p className="text-white/70 mt-2">Escríbenos directamente y te responderemos a la brevedad.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-5">
          <a href="mailto:HOLA@RONALD-DELACRUZ.PE" className="inline-flex items-center gap-2 bg-[#339966] hover:bg-[#2B8256] px-6 py-3 rounded-full font-heading font-semibold"><Mail className="w-5 h-5" /> HOLA@RONALD-DELACRUZ.PE</a>
          <a href="tel:+51985195999" className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-6 py-3 rounded-full font-heading font-semibold"><Phone className="w-5 h-5" /> +51 985 195 999</a>
        </div>
      </div>
    </div>
  );
}
