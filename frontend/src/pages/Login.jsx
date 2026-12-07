import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiErrorDetail } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck } from "lucide-react";

export default function Login() {
  const { user, ready, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (ready && user) nav("/admin"); }, [ready, user, nav]);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(email, password);
      nav("/admin");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || "No se pudo iniciar sesión");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#F8F9FA] px-5">
      <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-[#EBF7F1] grid place-items-center mx-auto"><ShieldCheck className="w-6 h-6 text-[#339966]" /></div>
        <h1 className="font-heading font-bold text-2xl text-[#041411] text-center mt-4">Panel Admin</h1>
        <p className="text-sm text-[#818181] text-center mt-1">Ronald De la Cruz · Executive Dashboard</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label htmlFor="l-email">Email</Label><Input id="l-email" type="email" data-testid="login-email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label htmlFor="l-pass">Contraseña</Label><Input id="l-pass" type="password" data-testid="login-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <p data-testid="login-error" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" data-testid="login-submit" disabled={loading} className="w-full bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold py-6 rounded-xl">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Ingresar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
