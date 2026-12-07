import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Mail, Phone, ArrowUpRight } from "lucide-react";

const NAV = [
  { to: "/", label: "Inicio" },
  { to: "/sobre-mi", label: "Sobre Mí" },
  { to: "/certificado-de-google", label: "Certificaciones" },
  { to: "/herramientas", label: "Herramientas" },
  { to: "/blog", label: "Blog" },
  { to: "/portal-videos", label: "Videos" },
  { to: "/preguntas-frecuentes", label: "FAQs" },
];

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="site-header"
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b transition-all ${scrolled ? "border-[#E2E8F0] shadow-sm" : "border-transparent"}`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 lg:h-20 flex items-center justify-between">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-2 group">
          <span className="w-9 h-9 rounded-xl bg-[#339966] text-white grid place-items-center font-heading font-bold text-lg group-hover:bg-[#2B8256] transition-colors">R</span>
          <span className="font-heading font-bold text-[#041411] text-lg tracking-tight leading-none">
            Ronald De la Cruz
            <span className="block text-[11px] font-medium text-[#818181] tracking-normal">Executive Media & AI Leader</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              data-testid={`nav-${n.label.toLowerCase().replace(/\s/g, "-")}`}
              className={({ isActive }) =>
                `font-heading text-[15px] font-medium transition-colors relative ${isActive ? "text-[#339966]" : "text-[#1A1A1A] hover:text-[#339966]"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/contacto"
            data-testid="header-cta-button"
            className="inline-flex items-center gap-1.5 bg-[#339966] hover:bg-[#2B8256] text-white font-heading font-semibold text-sm px-5 py-2.5 rounded-full transition-all hover:shadow-[0_4px_14px_rgba(51,153,102,0.35)]"
          >
            Agenda una sesión <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <button data-testid="mobile-menu-toggle" className="lg:hidden text-[#041411]" onClick={() => setOpen(!open)} aria-label="Menú">
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 py-4 space-y-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              onClick={() => setOpen(false)}
              data-testid={`mobile-nav-${n.label.toLowerCase().replace(/\s/g, "-")}`}
              className={({ isActive }) => `block py-2.5 font-heading font-medium ${isActive ? "text-[#339966]" : "text-[#1A1A1A]"}`}
            >
              {n.label}
            </NavLink>
          ))}
          <Link to="/contacto" onClick={() => setOpen(false)} data-testid="mobile-header-cta" className="block mt-3 text-center bg-[#339966] text-white font-heading font-semibold px-5 py-3 rounded-full">
            Agenda una sesión
          </Link>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer data-testid="site-footer" className="bg-[#041411] text-white mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-heading font-bold text-2xl mb-3">Ronald De la Cruz</div>
          <p className="text-white/70 text-sm max-w-md leading-relaxed">
            Líder ejecutivo en medios, analítica e inteligencia artificial. COO & VP de Medios en Grupo P Latam. Consultoría estratégica B2B y Hub de Certificaciones de Google.
          </p>
          <div className="mt-5 space-y-2 text-sm">
            <a href="mailto:HOLA@RONALD-DELACRUZ.PE" data-testid="footer-email" className="flex items-center gap-2 text-white/80 hover:text-[#4ade80]">
              <Mail className="w-4 h-4" /> HOLA@RONALD-DELACRUZ.PE
            </a>
            <a href="tel:+51985195999" data-testid="footer-phone" className="flex items-center gap-2 text-white/80 hover:text-[#4ade80]">
              <Phone className="w-4 h-4" /> +51 985 195 999
            </a>
          </div>
        </div>
        <div>
          <div className="font-heading font-semibold mb-3 text-white/90">Navegación</div>
          <ul className="space-y-2 text-sm text-white/70">
            {NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className="hover:text-[#4ade80]">{n.label}</Link></li>
            ))}
            <li><Link to="/recursos-gratis" className="hover:text-[#4ade80]">Recursos Gratis</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-heading font-semibold mb-3 text-white/90">Empresas</div>
          <ul className="space-y-2 text-sm text-white/70">
            <li><a href="https://grupo-p.com/" target="_blank" rel="noreferrer" className="hover:text-[#4ade80]">Grupo P Latam</a></li>
            <li>Performance · Index · sPider</li>
            <li className="pt-2"><Link to="/admin" data-testid="footer-admin-link" className="hover:text-[#4ade80] text-white/50">Panel Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Ronald De la Cruz · ronald-delacruz.pe · Todos los derechos reservados.
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <div className="App">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
