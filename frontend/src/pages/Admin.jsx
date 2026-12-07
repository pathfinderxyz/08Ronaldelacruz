import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api, formatApiErrorDetail } from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Users, Mail, Settings, LayoutDashboard, FileText, Download, RefreshCw, Send, LogOut, Loader2, CheckCircle2, XCircle, Clock, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

const TIER_LABEL = { estudiante: "Estudiante", especialista: "Especialista", gerente_cmo: "Gerente/CMO" };

export default function Admin() {
  const { user, ready, logout } = useAuth();
  const nav = useNavigate();

  useEffect(() => { if (ready && !user) nav("/login"); }, [ready, user, nav]);
  if (!ready || !user) return <div className="min-h-screen grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <header className="bg-[#041411] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="font-heading font-bold text-lg">Panel Admin · Ronald De la Cruz</div>
          <button data-testid="admin-logout" onClick={() => { logout(); nav("/login"); }} className="flex items-center gap-2 text-sm text-white/80 hover:text-white"><LogOut className="w-4 h-4" /> Salir</button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <Tabs defaultValue="dashboard">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-white p-1.5 rounded-2xl border border-[#E2E8F0]">
            {[["dashboard", "Dashboard", LayoutDashboard], ["leads", "Leads", Users], ["webhooks", "Avisos", Mail], ["content", "Contenido", FileText], ["settings", "Configuración", Settings]].map(([v, l, I]) => (
              <TabsTrigger key={v} value={v} data-testid={`admin-tab-${v}`} className="data-[state=active]:bg-[#339966] data-[state=active]:text-white rounded-xl font-heading font-medium gap-2 px-4"><I className="w-4 h-4" /> {l}</TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="dashboard" className="mt-6"><Dashboard /></TabsContent>
          <TabsContent value="leads" className="mt-6"><Leads /></TabsContent>
          <TabsContent value="webhooks" className="mt-6"><Webhooks /></TabsContent>
          <TabsContent value="content" className="mt-6"><Content /></TabsContent>
          <TabsContent value="settings" className="mt-6"><SettingsPanel /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function Card({ children, className = "" }) {
  return <div className={`bg-white border border-[#E2E8F0] rounded-2xl p-5 ${className}`}>{children}</div>;
}

function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/admin/stats").then(setS).catch(() => {}); }, []);
  if (!s) return <Loader2 className="w-6 h-6 animate-spin text-[#339966]" />;
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[["Total Leads", s.total_leads], ["Newsletter", s.newsletter], ["Avisos enviados", s.automation.delivered], ["Avisos fallidos", s.automation.failed]].map(([l, v]) => (
          <Card key={l} data-testid={`stat-${l}`}><div className="text-sm text-[#818181]">{l}</div><div className="font-heading font-bold text-3xl text-[#041411] mt-1">{v}</div></Card>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-heading font-semibold text-[#041411] mb-3">Leads por Perfil</h3>
          {Object.entries(s.by_profile).map(([k, v]) => (
            <div key={k} className="flex justify-between py-1.5 border-b border-[#F1F5F9] last:border-0"><span className="text-sm text-[#1A1A1A]">{TIER_LABEL[k]}</span><span className="font-semibold text-[#339966]">{v}</span></div>
          ))}
        </Card>
        <Card>
          <h3 className="font-heading font-semibold text-[#041411] mb-3">Conversiones por Herramienta</h3>
          {Object.entries(s.tool_conversions).map(([k, v]) => (
            <div key={k} className="flex justify-between py-1.5 border-b border-[#F1F5F9] last:border-0"><span className="text-sm text-[#1A1A1A] line-clamp-1">{k}</span><span className="font-semibold text-[#339966]">{v}</span></div>
          ))}
        </Card>
      </div>
      <Card>
        <h3 className="font-heading font-semibold text-[#041411] mb-3">Leads por Tipo de Evento</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(s.by_event).map(([k, v]) => (
            <div key={k} className="bg-[#F8F9FA] rounded-xl p-3 text-center"><div className="font-heading font-bold text-2xl text-[#041411]">{v}</div><div className="text-[11px] text-[#818181]">{k}</div></div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Leads() {
  const [leads, setLeads] = useState([]);
  const [profile, setProfile] = useState("all");
  const [eventType, setEventType] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const params = {};
    if (profile !== "all") params.profile = profile;
    if (eventType !== "all") params.event_type = eventType;
    api.get("/admin/leads", { params }).then((d) => setLeads(d.leads)).catch(() => {}).finally(() => setLoading(false));
  }, [profile, eventType]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
    try {
      const res = await api.raw.get("/admin/leads/export", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a"); a.href = url; a.download = "leads.csv"; a.click(); URL.revokeObjectURL(url);
    } catch { toast.error("No se pudo exportar"); }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Select value={profile} onValueChange={setProfile}>
          <SelectTrigger data-testid="leads-filter-profile" className="w-48"><SelectValue placeholder="Perfil" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos los perfiles</SelectItem><SelectItem value="estudiante">Estudiante</SelectItem><SelectItem value="especialista">Especialista</SelectItem><SelectItem value="gerente_cmo">Gerente/CMO</SelectItem></SelectContent>
        </Select>
        <Select value={eventType} onValueChange={setEventType}>
          <SelectTrigger data-testid="leads-filter-event" className="w-52"><SelectValue placeholder="Evento" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos los eventos</SelectItem><SelectItem value="b2b_contact">Contacto B2B</SelectItem><SelectItem value="certification_unlock">Certificación</SelectItem><SelectItem value="micro_saas_report">Herramienta</SelectItem></SelectContent>
        </Select>
        <Button data-testid="leads-export" onClick={exportCsv} variant="outline" className="rounded-xl ml-auto"><Download className="w-4 h-4 mr-1.5" /> Exportar CSV</Button>
      </div>
      {loading ? <Loader2 className="w-6 h-6 animate-spin text-[#339966]" /> : (
        <div className="overflow-x-auto">
          <Table data-testid="leads-table">
            <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Nombre</TableHead><TableHead>Email</TableHead><TableHead>Perfil</TableHead><TableHead>Evento</TableHead><TableHead>Origen</TableHead></TableRow></TableHeader>
            <TableBody>
              {leads.map((l) => (
                <TableRow key={l.id} data-testid={`lead-row-${l.id}`}>
                  <TableCell className="text-xs text-[#818181]">{(l.created_at || "").slice(0, 10)}</TableCell>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell className="text-sm">{l.email}</TableCell>
                  <TableCell>{l.profile_tier ? <span className="text-xs bg-[#EBF7F1] text-[#2B8256] px-2 py-1 rounded-full">{TIER_LABEL[l.profile_tier] || l.profile_tier}</span> : "—"}</TableCell>
                  <TableCell className="text-xs">{l.event_type}</TableCell>
                  <TableCell className="text-xs text-[#818181]">{l.certification_slug || l.tool_name || l.source_url || "—"}</TableCell>
                </TableRow>
              ))}
              {leads.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-[#818181] py-8">Sin leads todavía.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}

function Webhooks() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => { setLoading(true); api.get("/admin/automation-logs").then((d) => setLogs(d.logs)).catch(() => {}).finally(() => setLoading(false)); }, []);
  useEffect(() => { load(); }, [load]);

  const test = async () => { try { await api.post("/admin/test-mail"); toast.success("Correo de prueba enviado"); load(); } catch { toast.error("No se pudo enviar el correo"); } };
  const retry = async (id) => { try { await api.post(`/admin/automation-logs/${id}/retry`); toast.success("Reintentado"); load(); } catch { toast.error("Error al reintentar"); } };

  const StatusIcon = { delivered: CheckCircle2, failed: XCircle, pending: Clock };
  const statusColor = { delivered: "text-[#339966]", failed: "text-red-500", pending: "text-amber-500" };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-[#041411]">Avisos por correo</h3>
        <div className="flex gap-2">
          <Button data-testid="webhook-refresh" onClick={load} variant="outline" className="rounded-xl"><RefreshCw className="w-4 h-4" /></Button>
          <Button data-testid="webhook-test" onClick={test} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl"><Send className="w-4 h-4 mr-1.5" /> Enviar correo de prueba</Button>
        </div>
      </div>
      {loading ? <Loader2 className="w-6 h-6 animate-spin text-[#339966]" /> : (
        <div className="overflow-x-auto">
          <Table data-testid="webhook-logs-table">
            <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Evento</TableHead><TableHead>Estado</TableHead><TableHead>Código</TableHead><TableHead>Respuesta</TableHead><TableHead></TableHead></TableRow></TableHeader>
            <TableBody>
              {logs.map((l) => {
                const I = StatusIcon[l.status] || Clock;
                return (
                  <TableRow key={l.id} data-testid={`webhook-log-${l.id}`}>
                    <TableCell className="text-xs text-[#818181]">{(l.created_at || "").slice(0, 19).replace("T", " ")}</TableCell>
                    <TableCell className="text-sm">{l.event_type}</TableCell>
                    <TableCell><span className={`inline-flex items-center gap-1 text-sm ${statusColor[l.status]}`}><I className="w-4 h-4" /> {l.status}</span></TableCell>
                    <TableCell className="text-sm">{l.http_code ?? "—"}</TableCell>
                    <TableCell className="text-xs text-[#818181] max-w-[220px] truncate">{l.response || "—"}</TableCell>
                    <TableCell>{l.status === "failed" && <Button data-testid={`webhook-retry-${l.id}`} onClick={() => retry(l.id)} size="sm" variant="outline" className="rounded-lg text-xs">Reintentar</Button>}</TableCell>
                  </TableRow>
                );
              })}
              {logs.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-[#818181] py-8">Sin envíos todavía. Usa "Enviar correo de prueba".</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}

function SettingsPanel() {
  const [cfg, setCfg] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api.get("/admin/settings").then(setCfg).catch(() => {}); }, []);
  const save = async () => {
    setSaving(true);
    try { await api.put("/admin/settings", cfg); toast.success("Configuración guardada"); } catch { toast.error("Error al guardar"); } finally { setSaving(false); }
  };
  if (!cfg) return <Loader2 className="w-6 h-6 animate-spin text-[#339966]" />;
  return (
    <Card className="max-w-2xl">
      <h3 className="font-heading font-semibold text-[#041411] mb-1">Correo de avisos</h3>
      <p className="text-sm text-[#818181] mb-4">Cada lead se guarda en la base y se envía por el correo del dominio. En Hostinger el servidor es smtp.hostinger.com, puerto 465 y cifrado SSL.</p>
      <div className="space-y-4">
        <div><Label>Correo que recibe los avisos</Label><Input data-testid="settings-notify-email" type="email" value={cfg.notify_email || ""} onChange={(e) => setCfg({ ...cfg, notify_email: e.target.value })} /></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Servidor SMTP</Label><Input data-testid="settings-smtp-host" value={cfg.smtp_host || ""} onChange={(e) => setCfg({ ...cfg, smtp_host: e.target.value })} /></div>
          <div><Label>Puerto</Label><Input data-testid="settings-smtp-port" value={cfg.smtp_port ?? 465} onChange={(e) => setCfg({ ...cfg, smtp_port: e.target.value })} /></div>
        </div>
        <div><Label>Usuario SMTP</Label><Input data-testid="settings-smtp-user" value={cfg.smtp_user || ""} onChange={(e) => setCfg({ ...cfg, smtp_user: e.target.value })} /></div>
        <div><Label>Clave del buzón</Label><Input data-testid="settings-smtp-pass" type="password" value={cfg.smtp_pass || ""} onChange={(e) => setCfg({ ...cfg, smtp_pass: e.target.value })} /></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>Correo remitente</Label><Input data-testid="settings-smtp-from" value={cfg.smtp_from || ""} onChange={(e) => setCfg({ ...cfg, smtp_from: e.target.value })} /></div>
          <div><Label>Nombre visible</Label><Input data-testid="settings-from-name" value={cfg.from_name || ""} onChange={(e) => setCfg({ ...cfg, from_name: e.target.value })} /></div>
        </div>
        <div>
          <Label>Cifrado</Label>
          <Select value={cfg.encryption || "ssl"} onValueChange={(v) => setCfg({ ...cfg, encryption: v })}>
            <SelectTrigger data-testid="settings-encryption"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ssl">SSL (puerto 465)</SelectItem>
              <SelectItem value="tls">TLS (puerto 587)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button data-testid="settings-save" onClick={save} disabled={saving} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Guardar configuración"}</Button>
      </div>
    </Card>
  );
}

function Content() {
  const [type, setType] = useState("faqs");
  const [nonce, setNonce] = useState(0);
  const [importing, setImporting] = useState(false);
  const importWp = async () => {
    if (!window.confirm("Esto reemplaza artículos, videos y preguntas frecuentes con lo publicado hoy en ronald-delacruz.pe. ¿Continuar?")) return;
    setImporting(true);
    try {
      const res = await api.post("/admin/import-wordpress");
      toast.success(`Importado: ${res.posts} artículos, ${res.videos} videos, ${res.faqs} FAQs`);
      setNonce((n) => n + 1);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setImporting(false);
    }
  };
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {[["faqs", "FAQs"], ["articles", "Artículos"], ["videos", "Videos"]].map(([v, l]) => (
          <button key={v} data-testid={`content-type-${v}`} onClick={() => setType(v)} className={`px-4 py-2 rounded-full text-sm font-medium ${type === v ? "bg-[#339966] text-white" : "bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A]"}`}>{l}</button>
        ))}
        <Button data-testid="import-wordpress" onClick={importWp} disabled={importing} variant="outline" className="rounded-full ml-auto">
          {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Traer contenido de WordPress"}
        </Button>
      </div>
      {type === "faqs" && <FaqManager key={`faqs-${nonce}`} />}
      {type === "articles" && <ArticleManager key={`articles-${nonce}`} />}
      {type === "videos" && <VideoManager key={`videos-${nonce}`} />}
    </Card>
  );
}

function FaqManager() {
  const [faqs, setFaqs] = useState([]);
  const [form, setForm] = useState({ category: "General", question: "", answer: "" });
  const load = () => api.get("/faqs").then((d) => setFaqs(d.faqs)).catch(() => {});
  useEffect(() => { load(); }, []);
  const add = async () => { if (!form.question || !form.answer) return toast.error("Completa pregunta y respuesta"); await api.post("/admin/faqs", form); toast.success("FAQ guardada"); setForm({ category: "General", question: "", answer: "" }); load(); };
  const del = async (id) => { await api.del(`/admin/faqs/${id}`); toast.success("Eliminada"); load(); };
  return (
    <div>
      <div className="grid sm:grid-cols-[1fr_2fr] gap-3 mb-3">
        <Input data-testid="faq-form-category" placeholder="Categoría" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input data-testid="faq-form-question" placeholder="Pregunta" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
      </div>
      <Textarea data-testid="faq-form-answer" placeholder="Respuesta" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="mb-3" />
      <Button data-testid="faq-add" onClick={add} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl mb-5"><Plus className="w-4 h-4 mr-1" /> Agregar FAQ</Button>
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {faqs.map((f) => (
          <div key={f.id} className="flex items-center justify-between bg-[#F8F9FA] rounded-xl p-3">
            <div><span className="text-xs text-[#2B8256]">{f.category}</span><p className="text-sm font-medium text-[#041411]">{f.question}</p></div>
            <button data-testid={`faq-del-${f.id}`} onClick={() => del(f.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticleManager() {
  const [arts, setArts] = useState([]);
  const [form, setForm] = useState({ slug: "", title: "", category: "Blog", excerpt: "", tldr: "", hero_image: "", content_html: "" });
  const load = () => api.get("/articles").then((d) => setArts(d.articles)).catch(() => {});
  useEffect(() => { load(); }, []);
  const add = async () => { if (!form.slug || !form.title) return toast.error("Slug y título requeridos"); await api.post("/admin/articles", form); toast.success("Artículo guardado"); load(); };
  const del = async (slug) => { await api.del(`/admin/articles/${slug}`); toast.success("Eliminado"); load(); };
  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <Input data-testid="article-form-slug" placeholder="slug-del-articulo" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <Input data-testid="article-form-title" placeholder="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <Input placeholder="Categoría" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input placeholder="URL imagen hero" value={form.hero_image} onChange={(e) => setForm({ ...form, hero_image: e.target.value })} />
      </div>
      <Textarea placeholder="Resumen (TL;DR)" value={form.tldr} onChange={(e) => setForm({ ...form, tldr: e.target.value })} className="mb-3" />
      <Textarea placeholder="Contenido HTML" value={form.content_html} onChange={(e) => setForm({ ...form, content_html: e.target.value })} className="mb-3" rows={4} />
      <Button data-testid="article-add" onClick={add} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl mb-5"><Plus className="w-4 h-4 mr-1" /> Guardar Artículo</Button>
      <div className="space-y-2 max-h-[350px] overflow-y-auto">
        {arts.map((a) => (
          <div key={a.slug} className="flex items-center justify-between bg-[#F8F9FA] rounded-xl p-3">
            <div><span className="text-xs text-[#2B8256]">{a.category}</span><p className="text-sm font-medium text-[#041411]">{a.title}</p></div>
            <button data-testid={`article-del-${a.slug}`} onClick={() => del(a.slug)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function VideoManager() {
  const [vids, setVids] = useState([]);
  const [form, setForm] = useState({ slug: "", title: "", category: "Analítica Web", youtube_id: "", description: "" });
  const load = () => api.get("/videos").then((d) => setVids(d.videos)).catch(() => {});
  useEffect(() => { load(); }, []);
  const add = async () => { if (!form.slug || !form.title) return toast.error("Slug y título requeridos"); await api.post("/admin/videos", form); toast.success("Video guardado"); load(); };
  const del = async (slug) => { await api.del(`/admin/videos/${slug}`); toast.success("Eliminado"); load(); };
  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <Input data-testid="video-form-slug" placeholder="slug-del-video" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <Input data-testid="video-form-title" placeholder="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <Input placeholder="Categoría" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input placeholder="YouTube ID (ej. 1MTkZPys7mU)" value={form.youtube_id} onChange={(e) => setForm({ ...form, youtube_id: e.target.value })} />
      </div>
      <Textarea placeholder="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mb-3" />
      <Button data-testid="video-add" onClick={add} className="bg-[#339966] hover:bg-[#2B8256] text-white rounded-xl mb-5"><Plus className="w-4 h-4 mr-1" /> Guardar Video</Button>
      <div className="space-y-2 max-h-[350px] overflow-y-auto">
        {vids.map((v) => (
          <div key={v.slug} className="flex items-center justify-between bg-[#F8F9FA] rounded-xl p-3">
            <div><span className="text-xs text-[#2B8256]">{v.category}</span><p className="text-sm font-medium text-[#041411]">{v.title}</p></div>
            <button data-testid={`video-del-${v.slug}`} onClick={() => del(v.slug)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
