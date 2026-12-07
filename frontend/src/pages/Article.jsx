import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, onMediaError } from "@/lib/api";
import SEOHead, { articleNode } from "@/lib/seo";
import AuthorCard from "@/components/AuthorCard";
import { Loader2, Calendar, Clock } from "lucide-react";

export default function Article() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setData(null); setNotFound(false);
    api.get(`/articles/${slug}`).then(setData).catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return (
    <div className="max-w-xl mx-auto px-5 py-24 text-center">
      <h1 className="font-heading font-bold text-3xl text-[#041411]">Página no encontrada</h1>
      <p className="text-[#818181] mt-2">El contenido que buscas no existe o fue movido.</p>
      <Link to="/" className="inline-block mt-5 bg-[#339966] text-white font-heading font-semibold px-6 py-3 rounded-full">Volver al inicio</Link>
    </div>
  );
  if (!data) return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;

  const a = data.article;
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
      <SEOHead title={a.title} description={a.tldr || a.excerpt} path={`/${a.slug}/`} image={a.hero_image} jsonld={[articleNode(a)]} />
      <Link to="/blog" className="text-sm text-[#339966] font-medium">← Blog</Link>
      <span className="inline-block mt-4 text-xs font-semibold text-[#2B8256] bg-[#EBF7F1] px-3 py-1 rounded-full">{a.category}</span>
      <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#041411] mt-3 leading-tight tracking-tight">{a.title}</h1>
      <div className="flex items-center gap-4 text-sm text-[#818181] mt-4">
        <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {a.date}</span>
        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {a.read_time}</span>
      </div>

      {a.hero_image && <img src={a.hero_image} referrerPolicy="no-referrer" onError={onMediaError} alt={a.title} className="w-full rounded-2xl mt-6 shadow-sm" />}

      {a.tldr && (
        <div className="bg-[#EBF7F1] border-l-4 border-[#339966] p-5 rounded-r-xl my-7 shadow-sm">
          <span className="text-xs font-semibold text-[#2B8256] uppercase tracking-wide">Resumen Clave · TL;DR</span>
          <p className="text-[#1A1A1A] mt-1 leading-relaxed">{a.tldr}</p>
        </div>
      )}

      {a.video_url && (
        <div className="aspect-video rounded-2xl overflow-hidden my-7 border border-[#E2E8F0]">
          <iframe className="w-full h-full" src={a.video_url} title={a.title} allowFullScreen />
        </div>
      )}

      <div className="rdc-prose mt-6" dangerouslySetInnerHTML={{ __html: a.content_html }} />

      {Array.isArray(a.tags) && a.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8">
          {a.tags.map((t) => <span key={t} className="text-xs bg-[#F8F9FA] border border-[#E2E8F0] text-[#818181] px-3 py-1.5 rounded-full">#{t}</span>)}
        </div>
      )}

      <AuthorCard />

      {data.related?.length > 0 && (
        <div className="mt-10">
          <h3 className="font-heading font-semibold text-xl text-[#041411] mb-4">Artículos relacionados</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {data.related.map((r) => (
              <Link key={r.slug} to={`/${r.slug}`} className="group">
                <div className="aspect-[16/10] rounded-xl overflow-hidden"><img src={r.hero_image} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" /></div>
                <h4 className="font-heading font-semibold text-sm text-[#041411] mt-2 line-clamp-2 group-hover:text-[#339966]">{r.title}</h4>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
