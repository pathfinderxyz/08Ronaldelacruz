import { jsPDF } from "jspdf";

const GREEN = [51, 153, 102];
const INK = [4, 20, 17];
const GRAY = [129, 129, 129];

/**
 * Branded Executive Diagnostic PDF for the Micro-SaaS tools.
 * data: { toolName, headline, rows: [[label, value]], recommendations: [str] }
 */
export function generateReportPDF(data) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = 0;

  // Header band
  doc.setFillColor(...INK);
  doc.rect(0, 0, W, 92, "F");
  doc.setFillColor(...GREEN);
  doc.rect(0, 92, W, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Ronald De la Cruz", M, 44);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(167, 217, 188);
  doc.text("Executive Media & AI Leader  ·  Diagnóstico Ejecutivo", M, 64);
  doc.setTextColor(255, 255, 255);
  doc.text("HOLA@RONALD-DELACRUZ.PE   ·   +51 985 195 999", M, 80);

  y = 132;
  doc.setTextColor(...GREEN);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(String(data.toolName || "").toUpperCase(), M, y);
  y += 26;
  doc.setTextColor(...INK);
  doc.setFontSize(17);
  const headline = doc.splitTextToSize(data.headline || "", W - M * 2);
  doc.text(headline, M, y);
  y += headline.length * 20 + 12;

  // Results table
  doc.setFontSize(11);
  (data.rows || []).forEach(([label, value]) => {
    doc.setDrawColor(230, 232, 235);
    doc.line(M, y + 6, W - M, y + 6);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRAY);
    doc.text(String(label), M, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    const v = doc.splitTextToSize(String(value), W - M * 2 - 220);
    doc.text(v, W - M, y, { align: "right" });
    y += 14 + (v.length - 1) * 12 + 10;
  });

  // Recommendations
  if (data.recommendations?.length) {
    y += 18;
    doc.setFillColor(235, 247, 241);
    const boxTop = y - 16;
    doc.setTextColor(...GREEN);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Recomendaciones ejecutivas", M, y);
    y += 22;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    data.recommendations.forEach((r, i) => {
      const lines = doc.splitTextToSize(`${i + 1}. ${r}`, W - M * 2 - 20);
      doc.text(lines, M + 8, y);
      y += lines.length * 14 + 8;
    });
    doc.setDrawColor(...GREEN);
    doc.setLineWidth(2);
    doc.line(M - 8, boxTop, M - 8, y - 8);
    doc.setLineWidth(1);
  }

  // Footer
  const H = doc.internal.pageSize.getHeight();
  doc.setTextColor(...GRAY);
  doc.setFontSize(9);
  doc.text("Generado en ronald-delacruz.pe  ·  Reporte orientativo con fines de diagnóstico.", M, H - 32);

  const safe = String(data.toolName || "reporte").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  doc.save(`diagnostico-${safe}.pdf`);
}
