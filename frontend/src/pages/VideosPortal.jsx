import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, onMediaError } from "@/lib/api";
import SEOHead from "@/lib/seo";
import { Input } from "@/components/ui/input";
import { Search, PlayCircle, Loader2 } from "lucide-react";

export default function VideosPortal() {
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState("Todos");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get("/videos", { params: { category: cat, q } }).then((d) => { setVideos(d.videos); setCategories(d.categories); }).catch(() => {}).finally(() => setLoading(false));
  }, [cat, q]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
      <SEOHead title="Portal de Videos" description="Galería de videos sobre analítica web, publicidad digital, IA, SEO y social media analytics." path="/portal-videos/" />
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-[#339966] text-sm font-semibold uppercase tracking-wide">Multimedia</span>
        <h1 className="font-heading font-bold text-4xl sm:text-5xl text-[#041411] mt-2 tracking-tight">Portal de Videos</h1>
      </div>

      <div className="mt-8 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {["Todos", ...categories].map((c) => (
            <button key={c} data-testid={`video-cat-${c}`} onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === c ? "bg-[#339966] text-white" : "bg-[#F8F9FA] border border-[#E2E8F0] text-[#1A1A1A] hover:border-[#339966]/40"}`}>{c}</button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#818181] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input data-testid="video-search" placeholder="Buscar videos..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="min-h-[30vh] grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#339966]" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {videos.map((v) => (
            <Link key={v.slug} to={`/videos/${v.slug}`} data-testid={`video-card-${v.slug}`} className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:shadow-md transition-all">
              <div className="aspect-video relative overflow-hidden bg-[#041411]">
                <img src={v.thumbnail || (v.youtube_id ? `https://img.youtube.com/vi/${v.youtube_id}/hqdefault.jpg` : "")} referrerPolicy="no-referrer" onError={onMediaError} alt={v.title} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 grid place-items-center"><PlayCircle className="w-14 h-14 text-white/90 group-hover:scale-110 transition-transform" /></div>
              </div>
              <div className="p-5">
                <span className="text-[11px] font-semibold text-[#2B8256] bg-[#EBF7F1] px-2.5 py-1 rounded-full">{v.category}</span>
                <h3 className="font-heading font-semibold text-[#041411] mt-3 line-clamp-2 group-hover:text-[#339966] transition-colors">{v.title}</h3>
              </div>
            </Link>
          ))}
          {videos.length === 0 && <p className="text-[#818181] col-span-full text-center py-10">No se encontraron videos.</p>}
        </div>
      )}
    </div>
  );
}
