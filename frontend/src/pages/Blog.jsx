import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, onMediaError } from "@/lib/api";
import SEOHead from "@/lib/seo";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";

export default function Blog() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(["Todos"]);
  const [cat, setCat] = useState("Todos");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  useEffect(() => {
    setLoading(true);
    api.get("/articles", { params: { category: cat, q } }).then((d) => { setArticles(d.articles); setCategories(d.categories); setPage(1); }).catch(() => {}).finally(() => setLoading(false));
  }, [cat, q]);

  const totalPages = Math.max(1, Math.ceil(articles.length / PER_PAGE));
  const paged = articles.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Blog" description="Artículos sobre marketing digital, analítica web, publicidad online e inteligencia artificial por Ronald De la Cruz." path="/blog/" />
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Blog</span>
        <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-2 tracking-tight">Ideas de Medios, Analítica & IA</h1>
      </div>

      <div className="mt-8 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} data-testid={`blog-cat-${c}`} onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === c ? "bg-[#339966] text-white" : "bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A] hover:border-[#339966]/40"}`}>{c}</button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#818181] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input data-testid="blog-search" placeholder="Buscar artículos..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="min-h-[30vh] grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#339966]" /></div>
      ) : (
        <>
          <p className="text-sm text-[#818181] mt-6" data-testid="blog-count">{articles.length} artículos</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {paged.map((a) => (
              <Link key={a.slug} to={`/${a.slug}`} data-testid={`blog-article-${a.slug}`} className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-md transition-all">
                <div className="aspect-[16/10] overflow-hidden"><img src={a.hero_image} referrerPolicy="no-referrer" onError={onMediaError} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#818181]"><span className="font-semibold text-[#2B8256] bg-[#EBF7F1] px-2.5 py-1 rounded-full">{a.category}</span><span>{a.read_time}</span></div>
                  <h3 className="font-heading font-semibold text-lg text-[#041411] mt-3 line-clamp-2 group-hover:text-[#339966] transition-colors">{a.title}</h3>
                  <p className="text-sm text-[#818181] mt-2 line-clamp-2">{a.excerpt}</p>
                </div>
              </Link>
            ))}
            {articles.length === 0 && <p className="text-[#818181] col-span-full text-center py-10">No se encontraron artículos.</p>}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10" data-testid="blog-pagination">
              <button data-testid="blog-prev" disabled={page === 1} onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo(0, 0); }} className="px-4 py-2 rounded-full text-sm font-medium bg-[#F8F9FA] border border-[#E2E8F0] disabled:opacity-40 hover:border-[#339966]/40">Anterior</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1).map((n, idx, arr) => (
                <span key={n} className="flex items-center gap-2">
                  {idx > 0 && n - arr[idx - 1] > 1 && <span className="text-[#818181]">…</span>}
                  <button data-testid={`blog-page-${n}`} onClick={() => { setPage(n); window.scrollTo(0, 0); }} className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${page === n ? "bg-[#339966] text-white" : "bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A] hover:border-[#339966]/40"}`}>{n}</button>
                </span>
              ))}
              <button data-testid="blog-next" disabled={page === totalPages} onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); window.scrollTo(0, 0); }} className="px-4 py-2 rounded-full text-sm font-medium bg-[#F8F9FA] border border-[#E2E8F0] disabled:opacity-40 hover:border-[#339966]/40">Siguiente</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
