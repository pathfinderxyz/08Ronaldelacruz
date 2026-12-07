import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import SEOHead, { faqNode } from "@/lib/seo";
import SmartLeadModal from "@/components/SmartLeadModal";
import AuthorCard from "@/components/AuthorCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import * as Icons from "lucide-react";
import { CheckCircle2, Lock, Search, Timer, Sparkles, Trophy, ArrowRight, Loader2, CalendarCheck } from "lucide-react";
import { toast } from "sonner";

function QuestionCard({ q, index, revealed }) {
  return (
    <div data-testid={`question-card-${index}`} className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
      <div className="flex gap-2"><span className="font-heading font-bold text-[#339966]">{index + 1}.</span><p className="font-heading font-semibold text-[#041411]">{q.question}</p></div>
      <div className="mt-3 space-y-2">
        {q.options.map((opt, i) => {
          const correct = i === q.correct_index;
          return (
            <div key={i} data-testid={correct ? `correct-answer-${index}` : undefined}
              className={`flex items-center justify-between p-3 rounded-xl text-sm transition-all ${correct ? "bg-[#EBF7F1] border border-[#A3D9BC] text-[#2B8256] font-semibold" : "bg-[#F8F9FA] border border-transparent text-[#818181]"}`}>
              <span>{opt}</span>
              {correct && <CheckCircle2 className="w-5 h-5 text-[#339966] flex-shrink-0" />}
            </div>
          );
        })}
      </div>
      {!revealed && index === 3 && null}
    </div>
  );
}

/* Timed exam simulator */
function Simulator({ questions, onClose }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [time, setTime] = useState(questions.length * 60);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef();

  useEffect(() => {
    timerRef.current = setInterval(() => setTime((t) => { if (t <= 1) { clearInterval(timerRef.current); setFinished(true); return 0; } return t - 1; }), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const q = questions[idx];
  const mm = String(Math.floor(time / 60)).padStart(2, "0");
  const ss = String(time % 60).padStart(2, "0");
  const score = answers.filter((a) => a.correct).length;

  const next = () => {
    const correct = selected === q.correct_index;
    const newAns = [...answers, { idx, selected, correct }];
    setAnswers(newAns);
    setSelected(null);
    if (idx + 1 >= questions.length) { clearInterval(timerRef.current); setFinished(true); }
    else setIdx(idx + 1);
  };

  if (finished) {
    const total = answers.length || questions.length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div data-testid="simulator-result" className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center">
        <Trophy className="w-14 h-14 text-[#339966] mx-auto" />
        <h3 className="font-heading font-bold text-2xl text-[#041411] mt-4">Simulacro completado</h3>
        <div className="text-5xl font-heading font-bold text-[#339966] mt-4">{pct}%</div>
        <p className="text-[#818181] mt-1">{score} de {questions.length} respuestas correctas</p>
        <div className={`inline-block mt-4 px-4 py-1.5 rounded-full text-sm font-semibold ${pct >= 80 ? "bg-[#EBF7F1] text-[#2B8256]" : "bg-[#FEF3C7] text-[#D97706]"}`}>
          {pct >= 80 ? "¡Aprobado! Listo para certificar" : "Sigue practicando para aprobar"}
        </div>
        <div className="flex gap-3 justify-center mt-6">
          <Button data-testid="simulator-restart" onClick={() => { setIdx(0); setAnswers([]); setTime(questions.length * 60); setFinished(false); }} variant="outline" className="rounded-xl">Reintentar</Button>
          <Button data-testid="simulator-close" onClick={onClose} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl">Volver al banco</Button>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="simulator-active" className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-[#818181]">Pregunta {idx + 1} de {questions.length}</span>
        <span className={`flex items-center gap-1.5 font-heading font-bold ${time < 60 ? "text-red-500" : "text-[#339966]"}`} data-testid="simulator-timer"><Timer className="w-5 h-5" /> {mm}:{ss}</span>
      </div>
      <div className="h-1.5 bg-[#F8F9FA] rounded-full mb-5"><div className="h-full bg-[#339966] rounded-full transition-all" style={{ width: `${((idx) / questions.length) * 100}%` }} /></div>
      <p className="font-heading font-semibold text-lg text-[#041411]">{q.question}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, i) => (
          <button key={i} data-testid={`sim-option-${i}`} onClick={() => setSelected(i)}
            className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all ${selected === i ? "border-[#339966] bg-[#EBF7F1] text-[#2B8256] font-semibold" : "border-[#E2E8F0] hover:border-[#A3D9BC] text-[#1A1A1A]"}`}>
            {opt}
          </button>
        ))}
      </div>
      <Button data-testid="sim-next" onClick={next} disabled={selected === null} className="mt-5 w-full bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl py-6">
        {idx + 1 >= questions.length ? "Finalizar simulacro" : "Siguiente"}
      </Button>
    </div>
  );
}

export default function CertificationGuide() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(null); // {questions, assigned_bonus, profile_tier, show_strategy_cta}
  const [search, setSearch] = useState("");
  const [simMode, setSimMode] = useState(false);

  useEffect(() => {
    setData(null); setUnlocked(null); setSimMode(false); setNotFound(false);
    api.get(`/certifications/${slug}`).then(setData).catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <div className="max-w-xl mx-auto px-5 py-24 text-center"><h1 className="font-heading font-bold text-2xl text-[#041411]">Certificación no encontrada</h1><Link to="/certificado-de-google" className="text-[#339966] mt-3 inline-block">Ver el Hub de Certificaciones</Link></div>;
  if (!data) return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;

  const questions = unlocked ? unlocked.questions : data.preview_questions;
  const filtered = search ? questions.filter((q) => q.question.toLowerCase().includes(search.toLowerCase()) || q.options.some((o) => o.toLowerCase().includes(search.toLowerCase()))) : questions;

  return (
    <div>
      <SEOHead title={data.title} description={data.tldr} path={`/recursos-gratis/${slug}/`}
        jsonld={[faqNode(data.preview_questions.map((q) => ({ question: q.question, answer: q.options[q.correct_index] })))]} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid lg:grid-cols-[260px_1fr] gap-10 items-start">
        {/* Sticky side nav */}
        <aside className="lg:sticky lg:top-24">
          <h3 className="font-heading font-semibold text-sm text-[#818181] uppercase tracking-wide mb-3">8 Certificaciones</h3>
          <nav className="space-y-1" data-testid="cert-side-nav">
            {data.nav.map((n) => {
              const Icon = Icons[n.icon] || Icons.Award;
              const active = n.slug === slug;
              return (
                <Link key={n.slug} to={`/recursos-gratis/${n.slug}`} data-testid={`sidenav-${n.slug}`}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${active ? "bg-[#339966] text-white font-semibold" : "text-[#1A1A1A] hover:bg-[#F8F9FA]"}`}>
                  <Icon className="w-4 h-4 flex-shrink-0" /><span className="line-clamp-1">{n.category}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div>
          <Link to="/certificado-de-google" className="text-sm text-[#339966] font-medium">← Hub de Certificaciones</Link>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#041411] mt-3 tracking-tight">{data.title}</h1>

          {/* TL;DR */}
          <div className="bg-[#EBF7F1] border-l-4 border-[#339966] p-5 rounded-r-xl my-6 shadow-sm">
            <span className="text-xs font-semibold text-[#2B8256] uppercase tracking-wide">Resumen Clave · TL;DR</span>
            <p className="text-[#1A1A1A] mt-1 leading-relaxed">{data.tldr}</p>
          </div>

          {/* Unlocked banner */}
          {unlocked && (
            <div data-testid="unlock-banner" className="bg-[#041411] text-white rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <Sparkles className="w-7 h-7 text-[#67C99A] flex-shrink-0" />
              <div className="flex-1">
                <p className="font-heading font-semibold">¡Banco completo desbloqueado!</p>
                <p className="text-white/70 text-sm mt-0.5">Bonus asignado: {unlocked.assigned_bonus}</p>
              </div>
              {unlocked.show_strategy_cta && (
                <Link to="/contacto" data-testid="strategy-session-cta" className="inline-flex items-center gap-2 bg-[#339966] hover:bg-[#2B8256] px-5 py-2.5 rounded-full text-sm font-semibold">
                  <CalendarCheck className="w-4 h-4" /> Agenda tu Sesión de Diagnóstico 15 min
                </Link>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#818181] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input data-testid="answer-search" disabled={!unlocked} placeholder={unlocked ? "Buscar respuesta al instante..." : "Desbloquea para buscar respuestas"} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            {unlocked && (
              <Button data-testid="start-simulator" onClick={() => setSimMode(true)} variant="outline" className="rounded-xl border-[#339966] text-[#339966] font-heading font-semibold">
                <Timer className="w-4 h-4 mr-1.5" /> Modo Simulador
              </Button>
            )}
          </div>

          {simMode ? (
            <Simulator questions={unlocked.questions} onClose={() => setSimMode(false)} />
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading font-semibold text-xl text-[#041411]">{unlocked ? `Banco completo (${data.total_questions} preguntas)` : "Vista previa (4 preguntas)"}</h2>
              </div>
              <div className="space-y-4">
                {filtered.map((q, i) => <QuestionCard key={i} q={q} index={questions.indexOf(q)} revealed={!!unlocked} />)}
                {filtered.length === 0 && <p className="text-[#818181] text-sm">Sin resultados para "{search}".</p>}
              </div>

              {!unlocked && (
                <div data-testid="unlock-cta-block" className="mt-6 bg-gradient-to-br from-[#EBF7F1] to-white border border-[#A3D9BC] rounded-2xl p-7 text-center">
                  <Lock className="w-10 h-10 text-[#339966] mx-auto" />
                  <h3 className="font-heading font-bold text-xl text-[#041411] mt-3">Desbloquea las {data.total_questions} preguntas + Simulador</h3>
                  <p className="text-[#818181] mt-2 max-w-md mx-auto">Accede al banco completo, el buscador instantáneo y el Modo Simulador cronometrado. Según tu perfil recibes un bonus exclusivo.</p>
                  <Button data-testid="open-unlock-modal" onClick={() => setModalOpen(true)} className="mt-5 bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold px-7 py-6 rounded-xl">
                    Desbloquear gratis <ArrowRight className="w-5 h-5 ml-1.5" />
                  </Button>
                </div>
              )}
            </>
          )}

          <AuthorCard />
        </div>
      </div>

      <SmartLeadModal open={modalOpen} onOpenChange={setModalOpen} certificationSlug={slug}
        onUnlocked={(res) => { setUnlocked(res); toast.success("Banco desbloqueado"); }} />
    </div>
  );
}
