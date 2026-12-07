import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Gauge, Activity, PieChart as PieIcon, BrainCircuit, Loader2, CheckCircle2, AlertTriangle, XCircle, Sparkles, Mail, FileDown } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { api, formatApiErrorDetail } from "@/lib/api";
import { generateReportPDF } from "@/lib/pdf";
import { toast } from "sonner";

const GREEN = "#339966";
const COLORS = ["#339966", "#2B8256", "#67C99A", "#A3D9BC", "#1A1A1A"];
const fmt = (n) => new Intl.NumberFormat("es-PE").format(Math.round(n));

function ReportCapture({ toolName, results, pdf }) {
  const [form, setForm] = useState({ name: "", email: "", company: "", cargo: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const downloadPdf = () => generateReportPDF({ toolName, ...pdf });
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error("Nombre y correo son obligatorios");
    setLoading(true);
    try {
      await api.post("/micro-saas-report", {
        ...form, tool_name: toolName, tool_inputs_and_results: results,
        event_type: "micro_saas_report", source_url: window.location.pathname,
      });
      setSent(true);
      toast.success("¡Reporte en camino! Te lo enviamos por correo.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };
  const PdfBtn = () => (
    <Button type="button" data-testid="report-download-pdf" onClick={downloadPdf} variant="outline" className="rounded-xl border-[#339966] text-[#339966] font-heading font-semibold">
      <FileDown className="w-4 h-4 mr-1.5" /> Descargar Diagnóstico Ejecutivo en PDF
    </Button>
  );
  if (sent)
    return (
      <div data-testid="report-sent" className="mt-6 bg-[#EBF7F1] border border-[#A3D9BC] rounded-xl p-5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#339966] flex-shrink-0" />
          <p className="text-sm text-[#2B8256] font-medium">¡Listo! Tu Reporte Ejecutivo fue registrado y enviado a {form.email}.</p>
        </div>
        <div className="mt-4"><PdfBtn /></div>
      </div>
    );
  return (
    <form onSubmit={submit} data-testid="report-capture-form" className="mt-6 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Mail className="w-5 h-5 text-[#339966]" />
        <h4 className="font-heading font-semibold text-[#041411]">Recibe tu Reporte Ejecutivo completo</h4>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Input data-testid="report-name" placeholder="Nombre" value={form.name} onChange={(e) => set("name", e.target.value)} />
        <Input data-testid="report-email" type="email" placeholder="Correo corporativo" value={form.email} onChange={(e) => set("email", e.target.value)} />
        <Input data-testid="report-company" placeholder="Empresa" value={form.company} onChange={(e) => set("company", e.target.value)} />
        <Input data-testid="report-cargo" placeholder="Cargo" value={form.cargo} onChange={(e) => set("cargo", e.target.value)} />
      </div>
      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <Button type="submit" data-testid="report-submit" disabled={loading} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar reporte por email"}
        </Button>
        <PdfBtn />
      </div>
    </form>
  );
}

/* ---------- Tool 1: Madurez Digital ---------- */
function MaturityTool() {
  const [revenue, setRevenue] = useState("medio");
  const [sector, setSector] = useState("ecommerce");
  const [q, setQ] = useState([2, 2, 2, 2]); // data, ads, analytics, ai
  const [show, setShow] = useState(false);
  const score = Math.round((q.reduce((a, b) => a + b, 0) / 16) * 100);
  const level = score < 30 ? "Inicial" : score < 55 ? "En Crecimiento" : score < 80 ? "Escalado" : "Líder Data-Driven";
  const invest = { micro: "S/ 2K – 8K", medio: "S/ 8K – 30K", grande: "S/ 30K – 120K+" }[revenue];
  const radar = [
    { k: "Datos", v: q[0] * 25 }, { k: "Pauta", v: q[1] * 25 }, { k: "Analítica", v: q[2] * 25 }, { k: "IA", v: q[3] * 25 },
  ];
  const results = { revenue, sector, scores: q, maturity_score: score, level, recommended_investment: invest };
  const labels = ["Estructura de datos & tracking", "Inversión y optimización en pauta", "Analítica & medición (GA4/BI)", "Uso de IA & automatización"];
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Facturación mensual</Label>
            <Select value={revenue} onValueChange={setRevenue}>
              <SelectTrigger data-testid="maturity-revenue"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="micro">Menos de S/ 50K</SelectItem>
                <SelectItem value="medio">S/ 50K – S/ 500K</SelectItem>
                <SelectItem value="grande">Más de S/ 500K</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Sector</Label>
            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger data-testid="maturity-sector"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ecommerce">Ecommerce / Retail</SelectItem>
                <SelectItem value="servicios">Servicios / B2B</SelectItem>
                <SelectItem value="educacion">Educación</SelectItem>
                <SelectItem value="finanzas">Finanzas / Seguros</SelectItem>
                <SelectItem value="industria">Industria / Otros</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {labels.map((lab, i) => (
          <div key={i}>
            <div className="flex justify-between text-sm mb-1"><span className="text-[#1A1A1A]">{lab}</span><span className="text-[#339966] font-semibold">{q[i]}/4</span></div>
            <Slider data-testid={`maturity-slider-${i}`} value={[q[i]]} min={0} max={4} step={1} onValueChange={(v) => setQ((p) => p.map((x, idx) => (idx === i ? v[0] : x)))} />
          </div>
        ))}
        <Button data-testid="maturity-calc" onClick={() => setShow(true)} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl">Evaluar madurez</Button>
      </div>
      <div>
        {show ? (
          <div data-testid="maturity-result" className="bg-[#F8F9FA] rounded-2xl p-6 border border-[#E2E8F0] rdc-fade-up">
            <div className="text-center mb-4">
              <div className="text-5xl font-heading font-bold text-[#339966]">{score}<span className="text-xl text-[#818181]">/100</span></div>
              <div className="inline-block mt-2 bg-[#339966] text-white text-sm font-semibold px-4 py-1 rounded-full">{level}</div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radar}>
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis dataKey="k" tick={{ fill: "#818181", fontSize: 12 }} />
                <Radar dataKey="v" stroke={GREEN} fill={GREEN} fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="bg-white rounded-xl p-4 border border-[#A3D9BC] mt-2">
              <span className="text-xs text-[#818181] uppercase tracking-wide">Inversión publicitaria recomendada</span>
              <div className="text-xl font-heading font-bold text-[#041411]">{invest} / mes</div>
            </div>
            <ReportCapture toolName="Calculadora de Madurez Digital & Inversión" results={results}
              pdf={{ headline: `Nivel de madurez: ${level} (${score}/100)`,
                rows: [["Facturación mensual", revenue], ["Sector", sector], ["Puntaje de madurez", `${score}/100`], ["Nivel", level], ["Inversión publicitaria recomendada", `${invest} / mes`]],
                recommendations: labels.map((lab, i) => q[i] < 3 ? `Refuerza: ${lab}.` : null).filter(Boolean).slice(0, 3).concat(["Define un roadmap trimestral de inversión alineado a objetivos de negocio."]).slice(0, 3) }} />
          </div>
        ) : (
          <Placeholder icon={Gauge} text="Ajusta los indicadores y evalúa el nivel de madurez digital de tu empresa." />
        )}
      </div>
    </div>
  );
}

/* ---------- Tool 2: Auditor de Métricas ---------- */
const METRIC_RULES = {
  ctr: { label: "CTR (%)", good: (v) => v >= 3, warn: (v) => v >= 1.5, unit: "%", tip: "Un CTR bajo indica un problema de creatividad o relevancia del anuncio." },
  cpc: { label: "CPC (S/)", good: (v) => v <= 1.5, warn: (v) => v <= 3.5, unit: "S/", tip: "Un CPC alto sugiere competencia o Quality Score bajo.", invert: true },
  cpa: { label: "CPA (S/)", good: (v) => v <= 40, warn: (v) => v <= 90, unit: "S/", tip: "Un CPA elevado apunta a conversión débil en la landing.", invert: true },
  roas: { label: "ROAS (x)", good: (v) => v >= 4, warn: (v) => v >= 2, unit: "x", tip: "Un ROAS bajo compromete la rentabilidad del canal." },
  cvr: { label: "Tasa de conversión (%)", good: (v) => v >= 3, warn: (v) => v >= 1.2, unit: "%", tip: "Una CVR baja revela fricción en la página de destino." },
};
function status(key, v) {
  const r = METRIC_RULES[key];
  if (r.good(v)) return "green";
  if (r.warn(v)) return "yellow";
  return "red";
}
function AuditorTool() {
  const [m, setM] = useState({ ctr: 2, cpc: 2, cpa: 60, roas: 3, cvr: 1.5 });
  const [show, setShow] = useState(false);
  const set = (k, v) => setM((p) => ({ ...p, [k]: parseFloat(v) || 0 }));
  const evals = Object.keys(METRIC_RULES).map((k) => ({ key: k, ...METRIC_RULES[k], value: m[k], state: status(k, m[k]) }));
  const bottleneck = evals.find((e) => e.state === "red") || evals.find((e) => e.state === "yellow");
  const results = { metrics: m, evaluation: evals.map((e) => ({ metric: e.key, value: e.value, state: e.state })), bottleneck: bottleneck?.key || "ninguno" };
  const sColor = { green: "#EBF7F1", yellow: "#FEF3C7", red: "#FEE2E2" };
  const tColor = { green: "#2B8256", yellow: "#D97706", red: "#DC2626" };
  const Icon = { green: CheckCircle2, yellow: AlertTriangle, red: XCircle };
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="grid sm:grid-cols-2 gap-4">
        {Object.entries(METRIC_RULES).map(([k, r]) => (
          <div key={k}>
            <Label>{r.label}</Label>
            <Input data-testid={`auditor-${k}`} type="number" step="0.1" value={m[k]} onChange={(e) => set(k, e.target.value)} />
          </div>
        ))}
        <div className="sm:col-span-2">
          <Button data-testid="auditor-calc" onClick={() => setShow(true)} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl w-full">Diagnosticar campañas</Button>
        </div>
      </div>
      <div>
        {show ? (
          <div data-testid="auditor-result" className="space-y-2 rdc-fade-up">
            {evals.map((e) => {
              const I = Icon[e.state];
              return (
                <div key={e.key} className="flex items-center justify-between p-3 rounded-xl border" style={{ background: sColor[e.state], borderColor: e.state === "green" ? "#A3D9BC" : "transparent" }}>
                  <span className="text-sm font-medium text-[#1A1A1A]">{e.label}</span>
                  <span className="flex items-center gap-2 font-semibold" style={{ color: tColor[e.state] }}>
                    {e.value}{e.unit} <I className="w-5 h-5" />
                  </span>
                </div>
              );
            })}
            {bottleneck && (
              <div className="bg-[#041411] text-white rounded-xl p-4 mt-3">
                <span className="text-xs uppercase tracking-wide text-[#67C99A]">Principal cuello de botella</span>
                <p className="text-sm mt-1">{bottleneck.tip}</p>
              </div>
            )}
            <ReportCapture toolName="Auditor Rápido de Métricas de Medios" results={results}
              pdf={{ headline: bottleneck ? `Cuello de botella: ${bottleneck.label}` : "Métricas dentro de rangos saludables",
                rows: evals.map((e) => [e.label, `${e.value}${e.unit} · ${e.state === "green" ? "Óptimo" : e.state === "yellow" ? "Alerta" : "Crítico"}`]),
                recommendations: evals.filter((e) => e.state !== "green").map((e) => e.tip).slice(0, 3).concat(["Mantén un monitoreo semanal de CPA y ROAS por canal."]).slice(0, 3) }} />
          </div>
        ) : (
          <Placeholder icon={Activity} text="Ingresa las métricas de tus campañas y descubre dónde pierdes presupuesto." />
        )}
      </div>
    </div>
  );
}

/* ---------- Tool 3: Mix de Medios & ROI ---------- */
const MIX = {
  awareness: { google: 15, meta: 25, video: 40, programatica: 15, retargeting: 5 },
  leads: { google: 40, meta: 30, video: 10, programatica: 5, retargeting: 15 },
  ecommerce: { google: 35, meta: 30, video: 10, programatica: 5, retargeting: 20 },
};
const CH_LABEL = { google: "Google Search", meta: "Meta Ads", video: "Video / YouTube", programatica: "Programática", retargeting: "Retargeting" };
function MixTool() {
  const [objective, setObjective] = useState("leads");
  const [industry, setIndustry] = useState("ecommerce");
  const [currency, setCurrency] = useState("PEN");
  const [budget, setBudget] = useState(10000);
  const [show, setShow] = useState(false);
  const dist = MIX[objective];
  const sym = currency === "PEN" ? "S/" : "$";
  const avgCpm = currency === "PEN" ? 18 : 5;
  const data = useMemo(() => Object.entries(dist).map(([k, pct]) => {
    const amount = (budget * pct) / 100;
    return { name: CH_LABEL[k], key: k, pct, amount };
  }), [dist, budget]);
  const impressions = (budget / avgCpm) * 1000;
  const clicks = impressions * 0.02;
  const conversions = clicks * 0.03;
  const results = { objective, industry, currency, budget, distribution: data.map((d) => ({ channel: d.key, pct: d.pct, amount: d.amount })), projections: { impressions, clicks, conversions } };
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-4">
        <div>
          <Label>Objetivo comercial</Label>
          <Select value={objective} onValueChange={setObjective}>
            <SelectTrigger data-testid="mix-objective"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="awareness">Awareness / Marca</SelectItem>
              <SelectItem value="leads">Generación de Leads</SelectItem>
              <SelectItem value="ecommerce">Ecommerce / Ventas</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Industria</Label>
          <Select value={industry} onValueChange={setIndustry}>
            <SelectTrigger data-testid="mix-industry"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ecommerce">Ecommerce / Retail</SelectItem>
              <SelectItem value="servicios">Servicios / B2B</SelectItem>
              <SelectItem value="educacion">Educación</SelectItem>
              <SelectItem value="finanzas">Finanzas</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Moneda</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger data-testid="mix-currency"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="PEN">PEN (S/)</SelectItem><SelectItem value="USD">USD ($)</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="col-span-2">
            <Label>Presupuesto mensual</Label>
            <Input data-testid="mix-budget" type="number" value={budget} onChange={(e) => setBudget(parseFloat(e.target.value) || 0)} />
          </div>
        </div>
        <Button data-testid="mix-calc" onClick={() => setShow(true)} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl w-full">Calcular mix óptimo</Button>
      </div>
      <div>
        {show ? (
          <div data-testid="mix-result" className="rdc-fade-up">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={data} dataKey="pct" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                  {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n, p) => [`${v}% · ${sym} ${fmt(p.payload.amount)}`, p.payload.name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {data.map((d, i) => (
                <div key={d.key} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{d.name}</span>
                  <span className="font-semibold text-[#041411]">{d.pct}% · {sym} {fmt(d.amount)}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              {[["Impresiones", impressions], ["Clics", clicks], ["Conversiones", conversions]].map(([l, v]) => (
                <div key={l} className="bg-[#EBF7F1] rounded-xl p-3 border border-[#A3D9BC]">
                  <div className="text-lg font-heading font-bold text-[#2B8256]">{fmt(v)}</div>
                  <div className="text-[11px] text-[#818181]">{l} est.</div>
                </div>
              ))}
            </div>
            <ReportCapture toolName="Simulador de Mix de Medios & ROI" results={results}
              pdf={{ headline: `Mix recomendado para ${objective} · ${sym} ${fmt(budget)}/mes`,
                rows: data.map((d) => [d.name, `${d.pct}% · ${sym} ${fmt(d.amount)}`]).concat([["Impresiones estimadas", fmt(impressions)], ["Clics estimados", fmt(clicks)], ["Conversiones estimadas", fmt(conversions)]]),
                recommendations: ["Prioriza los canales con mayor asignación según tu objetivo y valida con pruebas incrementales.", "Reserva presupuesto de retargeting para recuperar usuarios en consideración.", "Revisa mensualmente el ROAS por canal y reasigna hacia los de mejor desempeño."] }} />
          </div>
        ) : (
          <Placeholder icon={PieIcon} text="Define tu objetivo y presupuesto para proyectar el mix de medios ideal." />
        )}
      </div>
    </div>
  );
}

/* ---------- Tool 4: Readiness IA ---------- */
const AI_Q = [
  "¿Usas IA generativa para crear o iterar creatividades?",
  "¿Aplicas pujas automáticas (Advantage+ / Performance Max)?",
  "¿Tu analítica está en GA4 con eventos y conversiones bien configuradas?",
  "¿Automatizas flujos de CRM y nutrición de leads?",
  "¿Tienes datos propios (first-party) activables para audiencias?",
];
function ReadinessTool() {
  const [ans, setAns] = useState([1, 1, 1, 1, 1]);
  const [show, setShow] = useState(false);
  const score = Math.round((ans.reduce((a, b) => a + b, 0) / 20) * 100);
  const recs = [];
  if (ans[2] < 3) recs.push("Consolida tu medición en GA4 con eventos y conversiones basadas en objetivos de negocio.");
  if (ans[0] < 3) recs.push("Incorpora IA generativa en el testing creativo para combatir la fatiga de anuncios.");
  if (ans[1] < 3) recs.push("Migra hacia pujas automáticas (tCPA/tROAS, PMax, Advantage+) con señales de calidad.");
  if (ans[3] < 3) recs.push("Automatiza tu CRM y la nutrición de leads y conéctalos a tus campañas.");
  if (ans[4] < 3) recs.push("Construye y activa tu first-party data para audiencias resilientes al fin de cookies.");
  const top3 = recs.slice(0, 3);
  while (top3.length < 3) top3.push("Mantén un roadmap trimestral de adopción de IA alineado a negocio.");
  const results = { answers: ans, readiness_score: score, recommendations: top3 };
  const opts = ["Nada", "Básico", "Parcial", "Avanzado", "Experto"];
  const barData = AI_Q.map((_, i) => ({ name: `P${i + 1}`, v: ans[i] * 25 }));
  return (
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-4">
        {AI_Q.map((qq, i) => (
          <div key={i}>
            <Label className="text-sm">{qq}</Label>
            <div className="flex gap-1.5 mt-1.5" data-testid={`readiness-q-${i}`}>
              {opts.map((o, v) => (
                <button key={v} type="button" onClick={() => setAns((p) => p.map((x, idx) => (idx === i ? v : x)))}
                  className={`flex-1 text-[11px] py-2 rounded-lg border transition-all ${ans[i] === v ? "bg-[#339966] text-white border-[#339966]" : "bg-white text-[#818181] border-[#E2E8F0] hover:border-[#A3D9BC]"}`}>
                  {o}
                </button>
              ))}
            </div>
          </div>
        ))}
        <Button data-testid="readiness-calc" onClick={() => setShow(true)} className="bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold rounded-xl w-full">Medir readiness de IA</Button>
      </div>
      <div>
        {show ? (
          <div data-testid="readiness-result" className="rdc-fade-up">
            <div className="text-center bg-[#F8F9FA] rounded-2xl p-5 border border-[#E2E8F0]">
              <div className="text-5xl font-heading font-bold text-[#339966]">{score}<span className="text-lg text-[#818181]">/100</span></div>
              <div className="text-sm text-[#818181] mt-1">Nivel de preparación en IA & Automatización</div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fill: "#818181", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0, 100]} />
                <Bar dataKey="v" radius={[6, 6, 0, 0]} fill={GREEN} />
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {top3.map((r, i) => (
                <div key={i} className="flex gap-2 text-sm bg-[#EBF7F1] border border-[#A3D9BC] rounded-xl p-3">
                  <Sparkles className="w-4 h-4 text-[#339966] flex-shrink-0 mt-0.5" /><span className="text-[#2B8256]">{r}</span>
                </div>
              ))}
            </div>
            <ReportCapture toolName="Diagnóstico de Readiness de IA" results={results}
              pdf={{ headline: `Readiness de IA: ${score}/100`,
                rows: AI_Q.map((qq, i) => [qq, opts[ans[i]]]),
                recommendations: top3 }} />
          </div>
        ) : (
          <Placeholder icon={BrainCircuit} text="Responde 5 preguntas y obtén tu puntaje de madurez en IA con recomendaciones." />
        )}
      </div>
    </div>
  );
}

function Placeholder({ icon: Icon, text }) {
  return (
    <div className="h-full min-h-[300px] grid place-items-center text-center bg-[#F8F9FA] rounded-2xl border border-dashed border-[#E2E8F0] p-8">
      <div>
        <Icon className="w-12 h-12 text-[#A3D9BC] mx-auto mb-3" />
        <p className="text-sm text-[#818181] max-w-xs">{text}</p>
      </div>
    </div>
  );
}

const TABS = [
  { id: "madurez-digital", label: "Madurez Digital", icon: Gauge, Comp: MaturityTool },
  { id: "auditor-metricas", label: "Auditor de Métricas", icon: Activity, Comp: AuditorTool },
  { id: "simulador-roi", label: "Mix de Medios & ROI", icon: PieIcon, Comp: MixTool },
  { id: "readiness-ia", label: "Readiness de IA", icon: BrainCircuit, Comp: ReadinessTool },
];

export default function MicroSaasSuite() {
  return (
    <div data-testid="micro-saas-suite" className="bg-white border border-[#E2E8F0] rounded-3xl p-5 sm:p-8 shadow-[0_12px_24px_rgba(4,20,17,0.06)]">
      <Tabs defaultValue="madurez-digital">
        <TabsList className="flex flex-wrap h-auto gap-2 bg-[#F8F9FA] p-1.5 rounded-2xl">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} data-testid={`tool-tab-${t.id}`}
              className="flex-1 min-w-[140px] data-[state=active]:bg-[#339966] data-[state=active]:text-white rounded-xl font-heading font-medium text-sm py-2.5 gap-2">
              <t.icon className="w-4 h-4" /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.id} value={t.id} className="mt-7">
            <t.Comp />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
