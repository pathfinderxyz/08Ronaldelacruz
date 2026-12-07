import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Lock, Loader2, GraduationCap, LineChart, Crown } from "lucide-react";
import { api, formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";

const PROFILE_META = {
  estudiante: { icon: GraduationCap, label: "Estudiante / Universitario", hint: "Checklist de Empleabilidad + Ebooks" },
  especialista: { icon: LineChart, label: "Especialista / Analista / Media Buyer", hint: "Plantillas Pro GA4 & Calculadora ROAS" },
  gerente_cmo: { icon: Crown, label: "Gerente / CMO / Dueño de Empresa", hint: "Executive Playbook + Sesión 1:1" },
};

/** Smart Lead Engine — unlock the full certification bank via profile capture. */
export default function SmartLeadModal({ open, onOpenChange, certificationSlug, onUnlocked }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", profile_tier: "estudiante" });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error("Completa tu nombre y correo");
    setLoading(true);
    try {
      const res = await api.post(`/certifications/${certificationSlug}/unlock`, {
        ...form,
        source_url: window.location.pathname,
        event_type: "certification_unlock",
      });
      toast.success("¡Desbloqueado! Revisa tu bonus asignado.");
      onUnlocked(res);
      onOpenChange(false);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="smart-lead-modal" className="sm:max-w-md">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-[#EBF7F1] grid place-items-center mb-2">
            <Lock className="w-6 h-6 text-[#339966]" />
          </div>
          <DialogTitle className="font-heading text-2xl text-[#041411]">Desbloquea el banco completo</DialogTitle>
          <DialogDescription className="text-[#818181]">
            Accede a todas las preguntas, el buscador de respuestas y el Simulador de Examen cronometrado. Según tu perfil recibirás un bonus exclusivo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="sl-name">Nombre completo *</Label>
            <Input id="sl-name" data-testid="lead-name-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Tu nombre" />
          </div>
          <div>
            <Label htmlFor="sl-email">Email *</Label>
            <Input id="sl-email" type="email" data-testid="lead-email-input" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="tucorreo@empresa.com" />
          </div>
          <div>
            <Label htmlFor="sl-phone">Teléfono / WhatsApp (opcional)</Label>
            <Input id="sl-phone" data-testid="lead-phone-input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+51 ..." />
          </div>
          <div>
            <Label className="mb-2 block">¿Cuál es tu perfil actual? *</Label>
            <RadioGroup value={form.profile_tier} onValueChange={(v) => set("profile_tier", v)} className="space-y-2">
              {Object.entries(PROFILE_META).map(([val, meta]) => {
                const Icon = meta.icon;
                const active = form.profile_tier === val;
                return (
                  <label
                    key={val}
                    data-testid={`profile-option-${val}`}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${active ? "border-[#339966] bg-[#EBF7F1]" : "border-[#E2E8F0] hover:border-[#A3D9BC]"}`}
                  >
                    <RadioGroupItem value={val} id={`p-${val}`} />
                    <Icon className={`w-5 h-5 ${active ? "text-[#339966]" : "text-[#818181]"}`} />
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-[#1A1A1A]">{meta.label}</span>
                      <span className="block text-xs text-[#818181]">{meta.hint}</span>
                    </span>
                  </label>
                );
              })}
            </RadioGroup>
          </div>
          <Button type="submit" data-testid="lead-submit-button" disabled={loading} className="w-full bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold py-6 rounded-xl">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Desbloquear ahora"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
