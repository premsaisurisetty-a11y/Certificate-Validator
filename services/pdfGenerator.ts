import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

interface CertificateData {
  studentName: string;
  courseName: string;
  instituteName: string;
  hash: string;
  issueDate: string;
  aiScore: number;
}

export const generateCertificatePDF = async (data: CertificateData) => {
  // Create landscape PDF (A4)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // --- Background & Border ---
  doc.setFillColor(250, 250, 255); // Light blueish white
  doc.rect(0, 0, width, height, 'F');

  // Outer Border
  doc.setLineWidth(1.5);
  doc.setDrawColor(79, 70, 229); // Indigo 600
  doc.rect(10, 10, width - 20, height - 20);

  // Inner Border
  doc.setLineWidth(0.5);
  doc.setDrawColor(200, 200, 200);
  doc.rect(15, 15, width - 30, height - 30);

  // --- Header ---
  doc.setFont("times", "bold");
  doc.setFontSize(36);
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.text("CERTIFICATE OF VERIFICATION", width / 2, 45, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text("This document certifies that the record belonging to", width / 2, 65, { align: "center" });

  // --- Student Name ---
  doc.setFont("times", "bolditalic");
  doc.setFontSize(32);
  doc.setTextColor(79, 70, 229); // Indigo 600
  doc.text(data.studentName, width / 2, 85, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(100, 116, 139);
  doc.text("has been cryptographically verified against the master records of", width / 2, 105, { align: "center" });

  // --- Institute ---
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.setTextColor(30, 41, 59);
  doc.text(data.instituteName, width / 2, 120, { align: "center" });

  // --- Document Details ---
  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.text(`Document: ${data.courseName}`, width / 2, 140, { align: "center" });

  // --- AI Score Badge ---
  doc.setDrawColor(34, 197, 94); // Green
  doc.setFillColor(240, 253, 244); // Light Green
  doc.roundedRect(width / 2 - 25, 150, 50, 15, 3, 3, 'FD');
  doc.setFontSize(10);
  doc.setTextColor(22, 101, 52);
  doc.text(`AI Confidence: ${data.aiScore}%`, width / 2, 161, { align: "center" });

  // --- QR Code ---
  try {
    // Generate QR Data URL
    // In a real app, this URL would point to a public verification page
    const verificationUrl = `https://certverify.genai/verify?hash=${data.hash}`;
    const qrDataUrl = await QRCode.toDataURL(verificationUrl, { margin: 1 });
    
    doc.addImage(qrDataUrl, 'PNG', 20, height - 55, 35, 35);
    
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Scan to Verify", 37.5, height - 15, { align: "center" });
  } catch (err) {
    console.error("QR Generation Error", err);
  }

  // --- Footer / Hash ---
  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text(`Blockchain Hash: ${data.hash}`, width - 20, height - 20, { align: "right" });
  
  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Verified Date: ${data.issueDate}`, width - 20, height - 15, { align: "right" });

  // --- Save ---
  doc.save(`${data.studentName.replace(/\s+/g, '_')}_Verified_Certificate.pdf`);
};
