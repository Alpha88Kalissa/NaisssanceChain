import { jsPDF } from "jspdf";
import type { BirthRecord } from "@/store/records";

import armoirieUrl from "@/assets/armoirie-guinee.png";

let armoirieBase64: string | null = null;

async function loadArmoirie(): Promise<string | null> {
  if (armoirieBase64) return armoirieBase64;
  try {
    const resp = await fetch(armoirieUrl);
    const blob = await resp.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        armoirieBase64 = reader.result as string;
        resolve(armoirieBase64);
      };
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// Colors matching the official Guinean birth certificate
const CREAM_BG: [number, number, number] = [245, 240, 220];
const PURPLE_BORDER: [number, number, number] = [139, 125, 175];
const OLIVE_HEADER: [number, number, number] = [107, 120, 80];
const DARK_TEXT: [number, number, number] = [30, 30, 30];
const LABEL_TEXT: [number, number, number] = [80, 80, 80];
const LINE_COLOR: [number, number, number] = [180, 175, 160];

export async function generateBirthCertificatePDF(rec: BirthRecord) {
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const w = 210;
  const h = 297;
  const m = 10; // margin

  // === Cream background ===
  pdf.setFillColor(...CREAM_BG);
  pdf.rect(0, 0, w, h, "F");

  // === Purple decorative border (double) ===
  pdf.setDrawColor(...PURPLE_BORDER);
  pdf.setLineWidth(2.5);
  pdf.rect(m, m, w - m * 2, h - m * 2);
  pdf.setLineWidth(0.5);
  pdf.rect(m + 3, m + 3, w - m * 2 - 6, h - m * 2 - 6);

  // Inner decorative pattern — subtle lines along the top
  pdf.setDrawColor(200, 190, 210);
  pdf.setLineWidth(0.15);
  for (let i = 0; i < 8; i++) {
    pdf.line(m + 5, m + 5 + i * 1.2, w - m - 5, m + 5 + i * 1.2);
  }

  const lx = m + 8;
  const rx = w / 2 + 4;
  const contentW = w - m * 2 - 10;

  // === Armoirie (coat of arms) centered ===
  let y = m + 18;
  const img = await loadArmoirie();
  if (img) {
    pdf.addImage(img, "PNG", w / 2 - 10, y, 20, 22);
  }

  // Certificate number top right
  pdf.setFontSize(6);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(80, 80, 80);
  pdf.text(`Numero de certificat : ${rec.id}`, w - m - 6, m + 16, { align: "right" });
  pdf.text("Republique de Guinee", w - m - 6, m + 20, { align: "right" });
  pdf.text(`Numero d'identification National : ${rec.id}`, w - m - 6, m + 24, { align: "right" });

  y += 25;

  // === Title ===
  pdf.setFontSize(18);
  pdf.setFont("times", "bolditalic");
  pdf.setTextColor(...DARK_TEXT);
  pdf.text("Acte de Naissance", w / 2, y, { align: "center" });
  y += 5;
  pdf.setFontSize(9);
  pdf.setFont("times", "italic");
  pdf.setTextColor(...LABEL_TEXT);
  pdf.text("Certificate of Birth", w / 2, y, { align: "center" });
  y += 5;
  pdf.setFontSize(12);
  pdf.setFont("times", "bold");
  pdf.setTextColor(...DARK_TEXT);
  pdf.text("Acte De Naissance", w / 2, y, { align: "center" });
  y += 7;

  // === Thin separator ===
  pdf.setDrawColor(...LINE_COLOR);
  pdf.setLineWidth(0.3);
  pdf.line(lx, y, w - m - 8, y);
  y += 4;

  // === Ville / Prefecture / Commune row ===
  const drawLabel = (label: string, value: string, x: number, yy: number) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7);
    pdf.setTextColor(...LABEL_TEXT);
    pdf.text(label, x, yy);
    const labelW = pdf.getTextWidth(label);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(...DARK_TEXT);
    pdf.text(value || "—", x + labelW + 2, yy);
  };

  const drawFieldRow = (label: string, value: string, x: number, yy: number, valX?: number) => {
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(7);
    pdf.setTextColor(...LABEL_TEXT);
    pdf.text(label, x, yy);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...DARK_TEXT);
    pdf.text((value || "—").toUpperCase(), valX ?? (x + 45), yy);
  };

  // Ville / Prefecture
  drawLabel("Ville / Prefecture :", rec.region.toUpperCase(), lx, y);
  drawLabel("Je Soussigne :", `${rec.father.lastName} ${rec.father.firstName}`.toUpperCase(), rx, y);
  y += 4;
  drawLabel("Commune :", (rec.locality || rec.region).toUpperCase(), lx, y);
  y += 3;

  pdf.setDrawColor(...LINE_COLOR);
  pdf.setLineWidth(0.2);
  pdf.line(lx, y, w - m - 8, y);
  y += 2;

  // === Section header helper ===
  const drawSection = (title: string, yy: number) => {
    pdf.setFillColor(...OLIVE_HEADER);
    pdf.rect(lx - 2, yy, contentW + 4, 5.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    pdf.setTextColor(255, 255, 255);
    pdf.text(title, w / 2, yy + 4, { align: "center" });
    pdf.setTextColor(...DARK_TEXT);
    return yy + 7.5;
  };

  // === ENFANT ===
  y = drawSection("ENFANT", y);
  drawFieldRow("Prenoms :", rec.childFirstName, lx, y);
  y += 4.5;
  drawFieldRow("Nom :", rec.childLastName, lx, y);
  y += 4.5;
  drawFieldRow("Lieu de naissance :", `Region de ${rec.region}`, lx, y);
  drawFieldRow("Date et Heure de Naissance :", `${rec.birthDate} ${rec.birthTime || ""}`, rx, y, rx + 48);
  y += 4.5;
  drawFieldRow("Sexe :", rec.sex === "M" ? "MASCULIN" : "FEMININ", lx, y);
  drawFieldRow("Nationalite :", "GUINEENNE", rx, y, rx + 48);
  y += 4.5;

  pdf.line(lx, y, w - m - 8, y);
  y += 2;

  // === PERE ===
  y = drawSection("PERE", y);
  drawFieldRow("Nom :", `${rec.father.lastName} ${rec.father.firstName}`, lx, y);
  y += 4.5;
  drawFieldRow("Date de naissance :", "—", lx, y);
  drawFieldRow("CNI ou autres :", "A PARTIR DU FORMULAIRE DE DEMANDE", rx, y, rx + 30);
  y += 4.5;
  drawFieldRow("Numero d'identification :", "NA", lx, y);
  y += 4.5;
  drawFieldRow("Nationalite :", "GUINEENNE", lx, y);
  drawFieldRow("Profession :", (rec.father.profession || "—").toUpperCase(), rx, y, rx + 30);
  y += 4.5;

  pdf.line(lx, y, w - m - 8, y);
  y += 2;

  // === MERE ===
  y = drawSection("MERE", y);
  drawFieldRow("Nom :", `${rec.mother.lastName} ${rec.mother.firstName}`, lx, y);
  y += 4.5;
  drawFieldRow("Date de naissance :", "—", lx, y);
  drawFieldRow("CNI ou autres :", "A PARTIR DU FORMULAIRE DE DEMANDE", rx, y, rx + 30);
  y += 4.5;
  drawFieldRow("Nationalite :", "GUINEENNE", lx, y);
  drawFieldRow("Profession :", (rec.mother.profession || "—").toUpperCase(), rx, y, rx + 30);
  y += 4.5;
  drawFieldRow("Adresses du parent :", `Region de ${rec.region}`.toUpperCase(), lx, y);
  drawFieldRow("Quartier/District :", "CENTRE", rx, y, rx + 30);
  y += 4.5;
  drawFieldRow("Sous-prefecture :", (rec.locality || "—").toUpperCase(), lx, y);
  drawFieldRow("Secteur/Village :", "01", rx, y, rx + 30);
  y += 4.5;

  pdf.line(lx, y, w - m - 8, y);
  y += 2;

  // === DECLARANT ===
  y = drawSection("DECLARANT", y);
  drawFieldRow("Nom :", `${rec.father.lastName} ${rec.father.firstName}`, lx, y);
  y += 4.5;
  drawFieldRow("Numero d'identification :", "NA", lx, y);
  drawFieldRow("CNI ou autres :", "A PARTIR DU FORMULAIRE DE DEMANDE", rx, y, rx + 30);
  y += 4.5;
  drawFieldRow("Lien de Parente :", "PERE", lx, y);
  y += 4.5;

  pdf.line(lx, y, w - m - 8, y);
  y += 2;

  // === APPROUVE PAR ===
  y = drawSection("APPROUVE PAR", y);
  y += 8;

  // Date at bottom left
  const createdDate = rec.createdAt && !isNaN(new Date(rec.createdAt).getTime())
    ? new Date(rec.createdAt).toLocaleDateString("fr-FR")
    : new Date().toLocaleDateString("fr-FR");
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(...DARK_TEXT);
  pdf.text(`Dresse le : ${createdDate}`, lx, y);
  y += 5;
  pdf.text("Officier de l'Etat Civil Delegue", lx, y);
  y += 8;

  // === QR Code centered at bottom ===
  try {
    const { default: QRCode } = await import("qrcode");
    const qrDataUrl = await QRCode.toDataURL(rec.id, {
      width: 120, margin: 1,
      color: { dark: "#4B5320", light: "#F5F0DC" }
    });
    const qrSize = 22;
    pdf.addImage(qrDataUrl, "PNG", w / 2 - qrSize / 2, y, qrSize, qrSize);
    y += qrSize + 3;
    pdf.setFontSize(6);
    pdf.setTextColor(...LABEL_TEXT);
    pdf.text(rec.id, w / 2, y, { align: "center" });
  } catch {
    pdf.setFontSize(7);
    pdf.text(`QR: ${rec.id}`, w / 2, y, { align: "center" });
  }

  // Footer
  pdf.setFontSize(5);
  pdf.setTextColor(150, 145, 130);
  pdf.text("Document genere par NaissanceChain — Systeme numerique de gestion des actes de naissance", w / 2, h - m - 2, { align: "center" });

  return pdf;
}

export async function downloadPDF(rec: BirthRecord) {
  const pdf = await generateBirthCertificatePDF(rec);
  pdf.save(`acte-naissance-${rec.id}.pdf`);
}

export async function printPDF(rec: BirthRecord) {
  const pdf = await generateBirthCertificatePDF(rec);
  const blob = pdf.output("blob");
  const url = URL.createObjectURL(blob);
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  iframe.src = url;
  document.body.appendChild(iframe);
  iframe.onload = () => {
    iframe.contentWindow?.print();
    setTimeout(() => { document.body.removeChild(iframe); URL.revokeObjectURL(url); }, 1000);
  };
}