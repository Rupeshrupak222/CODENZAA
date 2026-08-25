import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";

interface OfferLetterData {
  name: string;
  email: string;
  domain?: string;
  startDate: string;
  duration: string;
  refNumber: string;
}

/**
 * Generate a single-page Offer Letter PDF — Codenza branded.
 */
export const generateOfferLetterPdf = (data: OfferLetterData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 45, bottom: 40, left: 55, right: 55 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const leftMargin = 55;
      const rightMargin = pageWidth - 55;
      const contentWidth = rightMargin - leftMargin;

      // Logo
      const logoPath = path.resolve(process.cwd(), "src/assets/logo.png");
      const logoPathAlt = path.resolve(process.cwd(), "../frontend/public/logo.png");
      const finalLogo = fs.existsSync(logoPath) ? logoPath : fs.existsSync(logoPathAlt) ? logoPathAlt : null;

      // ========== HEADER ==========
      const headerY = 40;
      if (finalLogo) {
        doc.image(finalLogo, leftMargin, headerY, { width: 50 });
      }

      // Company Name
      doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .fillColor("#1a237e")
        .text("CODENZA", leftMargin + 60, headerY + 5, { width: contentWidth - 60 });

      // Tagline
      doc
        .fontSize(9)
        .font("Helvetica-Bold")
        .fillColor("#333333")
        .text("Innovative Solutions & Advanced IT Services", leftMargin + 60, headerY + 28);

      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#555555")
        .text("MSME Registered Organization", leftMargin + 60, headerY + 40);

      doc
        .fontSize(7.5)
        .fillColor("#666666")
        .text("www.codenza.in | rupeshrupak609@gmail.com | +91 9876543210", leftMargin + 60, headerY + 51);

      // Header lines
      doc.strokeColor("#1a237e").lineWidth(2).moveTo(leftMargin, headerY + 66).lineTo(rightMargin, headerY + 66).stroke();
      doc.strokeColor("#4fc3f7").lineWidth(1).moveTo(leftMargin, headerY + 69).lineTo(rightMargin, headerY + 69).stroke();

      // ========== TITLE ==========
      const titleY = headerY + 85;
      doc.fontSize(13).font("Helvetica-Bold").fillColor("#1a237e").text("OFFER LETTER", leftMargin, titleY, { width: contentWidth, align: "center" });

      // ========== DETAILS TABLE ==========
      const tableY = titleY + 25;
      const col1Width = 150;
      const col2Width = contentWidth - col1Width;
      const rowHeight = 20;

      const tableRows = [
        ["Offer Letter No.", data.refNumber],
        ["Issue Date", data.startDate],
        ["Intern Name", data.name],
        ["Designation", "Software Development Intern"],
        ["Department", data.domain || "Technology"],
        ["Joining Date", data.startDate],
        ["Work Mode", "Remote"],
      ];

      tableRows.forEach((row, i) => {
        const y = tableY + i * rowHeight;
        doc.strokeColor("#aaaaaa").lineWidth(0.5);
        doc.rect(leftMargin, y, col1Width, rowHeight).stroke();
        doc.rect(leftMargin + col1Width, y, col2Width, rowHeight).stroke();

        doc.fontSize(8.5).font("Helvetica-Bold").fillColor("#333333").text(row[0], leftMargin + 8, y + 5, { width: col1Width - 16 });
        doc.fontSize(8.5).font("Helvetica").fillColor("#111111").text(row[1], leftMargin + col1Width + 8, y + 5, { width: col2Width - 16 });
      });

      // ========== BODY ==========
      const bodyY = tableY + tableRows.length * rowHeight + 20;

      doc.fontSize(10.5).font("Helvetica-Bold").fillColor("#1a237e").text(`Dear ${data.name},`, leftMargin, bodyY);

      doc.moveDown(0.5);
      doc
        .fontSize(9.5)
        .font("Helvetica")
        .fillColor("#222222")
        .text(
          `Congratulations! We are pleased to offer you the position of Software Development Intern at Codenza. This offer is based on your qualifications, skills, and successful completion of our selection process. We are excited to welcome you to our team and look forward to your contribution in delivering innovative technology solutions.`,
          { lineGap: 2.5, align: "justify" }
        );

      doc.moveDown(0.8);

      // Your Role
      doc.fontSize(10.5).font("Helvetica-Bold").fillColor("#d32f2f").text("Your Role");
      doc.moveDown(0.3);

      const roles = [
        "Work on assigned projects with professionalism.",
        "Collaborate with your reporting manager and team.",
        "Maintain confidentiality and company ethics.",
        "Deliver assigned work within timelines.",
      ];

      roles.forEach((role) => {
        doc.fontSize(9).font("Helvetica").fillColor("#333333").text(`  •  ${role}`, { lineGap: 1.5 });
      });

      doc.moveDown(0.8);

      // Validity
      doc
        .fontSize(9.5)
        .font("Helvetica")
        .fillColor("#222222")
        .text(
          "This offer is valid for 7 days from the date of issue. Detailed employment terms are provided in the attached Employment Agreement.",
          { lineGap: 2.5, align: "justify" }
        );

      doc.moveDown(2);

      // ========== SIGNATURE ==========
      doc.fontSize(9.5).font("Helvetica").fillColor("#222222").text("Authorized Signatory", leftMargin);
      doc.moveDown(1.5);

      // Signature line
      doc.strokeColor("#333333").lineWidth(0.5).moveTo(leftMargin, doc.y).lineTo(leftMargin + 140, doc.y).stroke();
      doc.moveDown(0.3);
      doc.fontSize(9).font("Helvetica-Bold").fillColor("#1a237e").text("Founder & CEO");
      doc.fontSize(9).font("Helvetica").fillColor("#333333").text("Codenza");

      // ========== FOOTER ==========
      const footerY = doc.page.height - 50;
      doc.strokeColor("#cccccc").lineWidth(0.5).moveTo(leftMargin, footerY).lineTo(rightMargin, footerY).stroke();
      doc
        .fontSize(7)
        .font("Helvetica")
        .fillColor("#999999")
        .text("This is a computer-generated document and does not require a physical signature.", leftMargin, footerY + 6, { width: contentWidth, align: "center" });
      doc.text(`© ${new Date().getFullYear()} Codenza | Jaipur, Rajasthan, India | All Rights Reserved`, { width: contentWidth, align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
