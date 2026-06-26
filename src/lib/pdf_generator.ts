
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export async function generatePDF(result: any, chartElementId: string) {
  const doc = new jsPDF();

  doc.text("Greenwashing Analysis Report", 10, 10);
  doc.text(`Risk Score: ${result.risk_score}`, 10, 20);
  
  if (result.description) {
      doc.text("Description:", 10, 30);
      doc.text(result.description, 10, 40);
  }

  doc.text("Claims Found:", 10, 60);
  (result.claims_found || []).forEach((claim: string, index: number) => {
    doc.text(`- ${claim}`, 15, 70 + (index * 10));
  });

  doc.text("Certifications Verified:", 10, 100);
  (result.certifications_found || []).forEach((cert: string, index: number) => {
    doc.text(`- ${cert}`, 15, 110 + (index * 10));
  });

  const chartElement = document.getElementById(chartElementId);
  if (chartElement) {
    const canvas = await html2canvas(chartElement);
    const imgData = canvas.toDataURL("image/png");
    doc.addImage(imgData, "PNG", 10, 150, 50, 50);
  }

  doc.save("analysis_report.pdf");
}
