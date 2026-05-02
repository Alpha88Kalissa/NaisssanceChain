import { jsPDF } from "jspdf";
import type { BirthRecord } from "@/store/records";

export function generateBirthCertificatePDF(rec: BirthRecord) {
  const pdf = new jsPDF();
  const w = pdf.internal.pageSize.getWidth();

  // Header
  pdf.setFillColor(15, 123, 108);
  pdf.rect(0, 0, w, 40, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(22);
  pdf.setFont("helvetica", "bold");
  pdf.text("RÉPUBLIQUE DE GUINÉE", w / 2, 15, { align: "center" });
  pdf.setFontSize(14);
  pdf.text("ACTE DE NAISSANCE", w / 2, 25, { align: "center" });
  pdf.setFontSize(10);
  pdf.text(`ID: ${rec.id}`, w / 2, 35, { align: "center" });

  // Body
  pdf.setTextColor(0, 0, 0);
  let y = 55;
  const addSection = (title: string) => {
    pdf.setFillColor(15, 123, 108);
    pdf.rect(15, y - 5, w - 30, 8, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    pdf.setFont("helvetica", "bold");
    pdf.text(title, 20, y);
    y += 10;
    pdf.setTextColor(0, 0, 0);
  };
  const addField = (label: string, value: string) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text(`${label}:`, 20, y);
    pdf.setFont("helvetica", "normal");
    pdf.text(value || "—", 75, y);
    y += 7;
  };

  addSection("INFORMATIONS DE L'ENFANT");
  addField("Nom", rec.childLastName);
  addField("Prénom", rec.childFirstName);
  addField("Sexe", rec.sex === "M" ? "Masculin" : "Féminin");
  addField("Date de naissance", rec.birthDate);
  addField("Heure", rec.birthTime || "Non précisée");
  addField("Région", rec.region);
  addField("Localité", rec.locality || "Non précisée");
  y += 5;

  addSection("PÈRE");
  addField("Nom", `${rec.father.firstName} ${rec.father.lastName}`);
  addField("Âge", rec.father.age);
  addField("Profession", rec.father.profession);
  addField("Téléphone", rec.father.phone || "—");
  y += 5;

  addSection("MÈRE");
  addField("Nom", `${rec.mother.firstName} ${rec.mother.lastName}`);
  addField("Âge", rec.mother.age);
  addField("Profession", rec.mother.profession);
  addField("Téléphone", rec.mother.phone || "—");
  y += 10;

  // Footer
  addField("Enregistré par", `Agent ${rec.agentId}`);
  addField("Date d'enregistrement", new Date(rec.createdAt).toLocaleDateString("fr-FR"));
  addField("Statut", rec.status.toUpperCase());

  y += 15;
  pdf.setDrawColor(15, 123, 108);
  pdf.setLineWidth(0.5);
  pdf.line(15, y, w - 15, y);
  y += 10;
  pdf.setFontSize(8);
  pdf.setTextColor(100, 100, 100);
  pdf.text("Ce document est généré par NaissanceChain — Système de gestion des actes de naissance", w / 2, y, { align: "center" });
  pdf.text(`Vérifiable via QR Code — ID: ${rec.id}`, w / 2, y + 5, { align: "center" });

  return pdf;
}

export function downloadPDF(rec: BirthRecord) {
  const pdf = generateBirthCertificatePDF(rec);
  pdf.save(`acte-naissance-${rec.id}.pdf`);
}

export function printPDF(rec: BirthRecord) {
  const pdf = generateBirthCertificatePDF(rec);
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