import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export async function generatePDF(result: any, chartElementId: string) {
  const doc = new jsPDF();
  let y = 15;
  const lineSpacing = 7;
  const pageWidth = 190; // margins of 10 on each side (total width 210)

  // Helper to add wrapped text and return new y position
  const addWrappedText = (text: string, x: number, currentY: number, maxWidth: number): number => {
    const lines: string[] = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      // Check if we need a new page
      if (currentY > 280) {
        doc.addPage();
        currentY = 15;
      }
      doc.text(line, x, currentY);
      currentY += lineSpacing;
    }
    return currentY;
  };

  // Determine if it is a Brand Assessment report or a Product Analysis report
  if (result.brand_name) {
    // Brand Report
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Brand Sustainability Report", 10, y);
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(`Brand: ${result.brand_name}`, 10, y);
    y += lineSpacing;
    doc.text(`Trustworthiness Score: ${result.trust_score}/100 (${result.status})`, 10, y);
    y += lineSpacing + 3;

    doc.setFont("helvetica", "bold");
    doc.text("Sustainability Summary:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    y = addWrappedText(result.summary || "No summary available.", 10, y, pageWidth);
    y += 3;

    if (result.pros && result.pros.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.text("Pros (Sustainable Practices):", 10, y);
      y += lineSpacing;
      doc.setFont("helvetica", "normal");
      for (const pro of result.pros) {
        y = addWrappedText(`- ${pro}`, 15, y, pageWidth - 5);
      }
      y += 3;
    }

    if (result.cons && result.cons.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.text("Cons (Concerns / Red Flags):", 10, y);
      y += lineSpacing;
      doc.setFont("helvetica", "normal");
      for (const con of result.cons) {
        y = addWrappedText(`- ${con}`, 15, y, pageWidth - 5);
      }
      y += 3;
    }

    if (result.verified_certifications && result.verified_certifications.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.text("Verified Certifications:", 10, y);
      y += lineSpacing;
      doc.setFont("helvetica", "normal");
      for (const cert of result.verified_certifications) {
        y = addWrappedText(`- ${cert}`, 15, y, pageWidth - 5);
      }
    }

    doc.save(`${result.brand_name.toLowerCase().replace(/\s+/g, '_')}_sustainability_report.pdf`);
    return;
  }

  // Product Analysis Report
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Greenwashing Analysis Report", 10, y);
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(`Risk Score: ${result.risk_score}`, 10, y);
  y += lineSpacing;

  if (result.detected_language) {
    doc.text(`Detected Language: ${result.detected_language}`, 10, y);
    y += lineSpacing;
  }
  y += 3;

  if (result.description) {
    doc.setFont("helvetica", "bold");
    doc.text("Product Description:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    y = addWrappedText(result.description, 10, y, pageWidth);
    y += 3;
  }

  doc.setFont("helvetica", "bold");
  doc.text("Claims Found:", 10, y);
  y += lineSpacing;
  doc.setFont("helvetica", "normal");
  if (result.claims_found && result.claims_found.length > 0) {
    for (const claim of result.claims_found) {
      y = addWrappedText(`- ${claim}`, 15, y, pageWidth - 5);
    }
  } else {
    doc.text("No specific environmental claims detected.", 15, y);
    y += lineSpacing;
  }
  y += 3;

  doc.setFont("helvetica", "bold");
  doc.text("Certifications Verified:", 10, y);
  y += lineSpacing;
  doc.setFont("helvetica", "normal");
  if (result.certifications_found && result.certifications_found.length > 0) {
    for (const cert of result.certifications_found) {
      y = addWrappedText(`- ${cert}`, 15, y, pageWidth - 5);
    }
  } else {
    doc.text("No verified environmental certifications found in description.", 15, y);
    y += lineSpacing;
  }
  y += 3;

  if (result.explanation) {
    doc.setFont("helvetica", "bold");
    doc.text("Why We Flagged This:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    y = addWrappedText(result.explanation, 10, y, pageWidth);
    y += 3;
  }

  if (result.granular_breakdown) {
    doc.setFont("helvetica", "bold");
    doc.text("Greenwashing Sins Breakdown:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    const sins = [
      { label: "Sin of Vagueness", val: result.granular_breakdown.sin_of_vagueness },
      { label: "Sin of No Proof", val: result.granular_breakdown.sin_of_no_proof },
      { label: "Sin of Irrelevance", val: result.granular_breakdown.sin_of_irrelevance },
      { label: "Sin of Lesser of Two Evils", val: result.granular_breakdown.sin_of_lesser_evils }
    ];
    for (const sin of sins) {
      if (sin.val) {
        y = addWrappedText(`- ${sin.label}: ${sin.val.score}% - ${sin.val.explanation}`, 15, y, pageWidth - 5);
      }
    }
    y += 3;
  }

  if (result.claims_verification_checklist && result.claims_verification_checklist.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.text("Claims Verification Checklist:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    for (const item of result.claims_verification_checklist) {
      y = addWrappedText(`[${item.is_verified ? "VERIFIED" : "UNVERIFIED"}] ${item.claim}`, 15, y, pageWidth - 5);
      y = addWrappedText(`  • Required Evidence: ${item.proof_required.join(", ")}`, 15, y, pageWidth - 5);
      y = addWrappedText(`  • Evidence Found: ${item.proof_found.join(", ") || "None"}`, 15, y, pageWidth - 5);
      y += 2;
    }
    y += 3;
  }

  if (result.alternatives && result.alternatives.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.text("Suggested Green Alternatives:", 10, y);
    y += lineSpacing;
    doc.setFont("helvetica", "normal");
    for (const alt of result.alternatives) {
      y = addWrappedText(`• ${alt.name} by ${alt.brand} (Certs: ${alt.certifications.join(", ") || "None"})`, 15, y, pageWidth - 5);
      y = addWrappedText(`  Reason: ${alt.reason}`, 15, y, pageWidth - 5);
      y += 2;
    }
    y += 3;
  }

  // Draw chart at the end if on screen
  const chartElement = document.getElementById(chartElementId);
  if (chartElement) {
    // If not enough space, push to next page
    if (y > 220) {
      doc.addPage();
      y = 15;
    }
    doc.setFont("helvetica", "bold");
    doc.text("Risk History Chart:", 10, y);
    y += 5;
    try {
      const canvas = await html2canvas(chartElement);
      const imgData = canvas.toDataURL("image/png");
      doc.addImage(imgData, "PNG", 10, y, 70, 50);
    } catch (err) {
      console.warn("Chart capture failed: ", err);
    }
  }

  doc.save("greenwashing_analysis_report.pdf");
}
