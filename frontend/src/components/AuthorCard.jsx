import { BadgeCheck } from "lucide-react";
import { onImgError } from "@/lib/api";

/** E-E-A-T verified authority card for articles & tools. */
export default function AuthorCard() {
  return (
    <div data-testid="eeat-author-card" className="bg-white border border-[#E2E8F0] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-5 my-8 shadow-sm">
      <img
        src="https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp"
        alt="Ronald De la Cruz"
        referrerPolicy="no-referrer"
        onError={onImgError}
        className="w-20 h-20 rounded-2xl object-cover object-top flex-shrink-0 border border-[#E2E8F0]"
        loading="lazy"
      />
      <div>
        <div className="flex items-center gap-2">
          <span className="font-heading font-semibold text-[#041411] text-lg">Ronald De la Cruz</span>
          <BadgeCheck className="w-5 h-5 text-[#339966]" />
        </div>
        <p className="text-sm text-[#818181] mt-1 leading-relaxed">
          COO & VP de Medios en Grupo P Latam · Magíster (c) en Publicidad (USMP), Business Analytics (University of Cambridge) · Catedrático en ESAN y Universidad de Lima · Speaker internacional en Marketing Digital, Analítica e IA.
        </p>
      </div>
    </div>
  );
}
