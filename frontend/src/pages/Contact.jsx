import { useState } from "react";
import { api, formatApiErrorDetail } from "@/lib/api";
import SEOHead from "@/lib/seo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Mail, Phone, Loader2, CheckCircle2, Building2, Mic, GraduationCap } from "lucide-react";
import { toast } from "sonner";

const INQUIRIES = [
  { value: "b2b_consulting", label: "Consultoría Corporativa B2B / Auditoría de Medios", icon: Building2 },
  { value: "speaker_academic", label: "Invitación como Speaker / Docente de Posgrado", icon: Mic },
  { value: "student", label: "Consulta de Alumno / Certificaciones", icon: GraduationCap },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", inquiry_type: "b2b_consulting", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return toast.error("Completa nombre, correo y mensaje");
    setLoading(true);
    try {
      await api.post("/contact", { ...form, event_type: "b2b_contact", source_url: "/contacto" });
      setSent(true);
      toast.success("¡Mensaje enviado! Te responderemos pronto.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Contacto" description="Contacta a Ronald De la Cruz para consultoría B2B, auditoría de medios, invitaciones como speaker o consultas de certificación." path="/contacto/" />
      <div className="grid md:grid-cols-[1fr_1.3fr] gap-10 items-start">
        <div>
          <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Hablemos</span>
          <h1 className="font-heading font-bold text-4xl text-[#041411] mt-2 tracking-tight">Contacto Ejecutivo</h1>
          <p className="text-[#818181] mt-4 leading-relaxed">Cuéntanos sobre tu empresa o consulta. Segmentamos cada solicitud para darte la mejor respuesta.</p>
          <div className="mt-6 space-y-3">
            <a href="mailto:HOLA@RONALD-DELACRUZ.PE" data-testid="contact-email-link" className="flex items-center gap-3 text-[#1A1A1A] hover:text-[#339966]"><span className="w-10 h-10 rounded-xl bg-[#EBF7F1] grid place-items-center"><Mail className="w-5 h-5 text-[#339966]" /></span> HOLA@RONALD-DELACRUZ.PE</a>
            <a href="tel:+51985195999" data-testid="contact-phone-link" className="flex items-center gap-3 text-[#1A1A1A] hover:text-[#339966]"><span className="w-10 h-10 rounded-xl bg-[#EBF7F1] grid place-items-center"><Phone className="w-5 h-5 text-[#339966]" /></span> +51 985 195 999</a>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-3xl p-7 shadow-sm">
          {sent ? (
            <div data-testid="contact-success" className="text-center py-10">
              <CheckCircle2 className="w-14 h-14 text-[#339966] mx-auto" />
              <h2 className="font-heading font-bold text-2xl text-[#041411] mt-4">¡Gracias, {form.name}!</h2>
              <p className="text-[#818181] mt-2">Hemos recibido tu mensaje y te contactaremos a la brevedad.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label className="mb-2 block">Tipo de consulta</Label>
                <RadioGroup value={form.inquiry_type} onValueChange={(v) => set("inquiry_type", v)} className="space-y-2">
                  {INQUIRIES.map((i) => {
                    const active = form.inquiry_type === i.value;
                    return (
                      <label key={i.value} data-testid={`inquiry-${i.value}`} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${active ? "border-[#339966] bg-[#EBF7F1]" : "border-[#E2E8F0] hover:border-[#A3D9BC]"}`}>
                        <RadioGroupItem value={i.value} />
                        <i.icon className={`w-5 h-5 ${active ? "text-[#339966]" : "text-[#818181]"}`} />
                        <span className="text-sm text-[#1A1A1A]">{i.label}</span>
                      </label>
                    );
                  })}
                </RadioGroup>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><Label htmlFor="c-name">Nombre *</Label><Input id="c-name" data-testid="contact-name" value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
                <div><Label htmlFor="c-email">Email *</Label><Input id="c-email" type="email" data-testid="contact-email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
                <div><Label htmlFor="c-phone">Teléfono / WhatsApp</Label><Input id="c-phone" data-testid="contact-phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
                <div><Label htmlFor="c-company">Empresa</Label><Input id="c-company" data-testid="contact-company" value={form.company} onChange={(e) => set("company", e.target.value)} /></div>
              </div>
              <div><Label htmlFor="c-msg">Mensaje *</Label><Textarea id="c-msg" data-testid="contact-message" rows={4} value={form.message} onChange={(e) => set("message", e.target.value)} /></div>
              <Button type="submit" data-testid="contact-submit" disabled={loading} className="w-full bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold py-6 rounded-xl">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Enviar mensaje"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
