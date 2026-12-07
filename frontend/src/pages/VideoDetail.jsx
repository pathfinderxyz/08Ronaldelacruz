import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import SEOHead from "@/lib/seo";
import { Loader2 } from "lucide-react";

export default function VideoDetail() {
  const { slug } = useParams();
  const [v, setV] = useState(null);
  const [notFound, setNotFound] = useState(false);
  useEffect(() => {
    setV(null); setNotFound(false);
    api.get(`/videos/${slug}`).then((d) => setV(d.video)).catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <div className="max-w-xl mx-auto px-5 py-24 text-center"><h1 className="font-heading font-bold text-2xl text-[#041411]">Video no encontrado</h1><Link to="/portal-videos" className="text-[#339966] mt-3 inline-block">Ver el portal de videos</Link></div>;
  if (!v) return <div className="min-h-[50vh] grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-[#339966]" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12">
      <SEOHead title={v.title} description={v.description} path={`/videos/${v.slug}/`} image={v.thumbnail || (v.youtube_id ? `https://img.youtube.com/vi/${v.youtube_id}/hqdefault.jpg` : undefined)} />
      <Link to="/portal-videos" className="text-sm text-[#339966] font-medium">← Portal de Videos</Link>
      <span className="inline-block mt-4 text-xs font-semibold text-[#2B8256] bg-[#EBF7F1] px-3 py-1 rounded-full">{v.category}</span>
      <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#041411] mt-3 tracking-tight">{v.title}</h1>
      {v.youtube_id ? (
        <div className="aspect-video rounded-2xl overflow-hidden mt-6 border border-[#E2E8F0] shadow-sm">
          <iframe data-testid="video-player" className="w-full h-full" src={`https://www.youtube.com/embed/${v.youtube_id}`} title={v.title} allowFullScreen />
        </div>
      ) : v.video_url ? (
        <video data-testid="video-player" controls playsInline poster={v.thumbnail} className="w-full aspect-video object-cover rounded-2xl mt-6 border border-[#E2E8F0] shadow-sm bg-[#041411]">
          <source src={v.video_url} type="video/mp4" />
          Tu navegador no soporta la reproducción de video.
        </video>
      ) : (
        <div data-testid="video-player" className="rdc-prose mt-6" dangerouslySetInnerHTML={{ __html: v.content_html || "" }} />
      )}
      <p className="text-[#1A1A1A] mt-6 leading-relaxed">{v.description}</p>
    </div>
  );
}
