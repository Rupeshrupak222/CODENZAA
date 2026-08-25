import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";

interface TaskPdfData {
  studentName: string;
  studentEmail: string;
  domain?: string;
  weekNumber: string;
  taskTitle: string;
  taskDescription: string;
  deadline?: string;
  guidelines?: string[];
}

/**
 * Generate a Task Assignment PDF and return it as a Buffer.
 */
export const generateTaskPdf = (data: TaskPdfData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 55, right: 55 },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Logo
      const logoPath = path.resolve(process.cwd(), "src/assets/logo.png");
      const logoPathAlt = path.resolve(process.cwd(), "../frontend/public/logo.png");
      const finalLogo = fs.existsSync(logoPath) ? logoPath : fs.existsSync(logoPathAlt) ? logoPathAlt : null;

      if (finalLogo) {
        doc.image(finalLogo, 55, 35, { width: 60 });
        doc.moveDown(3);
      }

      // Header
      doc.fontSize(20).font("Helvetica-Bold").fillColor("#1e40af").text("CODENZA", { align: "center" });
      doc.fontSize(9).font("Helvetica").fillColor("#64748b").text("Technology Solutions & Training", { align: "center" });

      doc.moveDown(0.5);
      doc.strokeColor("#e2e8f0").lineWidth(1).moveTo(55, doc.y).lineTo(doc.page.width - 55, doc.y).stroke();

      doc.moveDown(1);

      // Title
      doc.fontSize(15).font("Helvetica-Bold").fillColor("#1e293b").text("TASK ASSIGNMENT", { align: "center" });
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica").fillColor("#3b82f6").text(data.weekNumber, { align: "center" });

      doc.moveDown(1.5);

      // Student Info
      doc.fontSize(10).font("Helvetica-Bold").fillColor("#1e293b").text("Assigned To:");
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica").fillColor("#334155").text(`Name: ${data.studentName}`);
      doc.text(`Email: ${data.studentEmail}`);
      if (data.domain) doc.text(`Domain: ${data.domain}`);
      if (data.deadline) doc.text(`Deadline: ${data.deadline}`);

      doc.moveDown(1.2);

      // Task Title
      doc.fontSize(12).font("Helvetica-Bold").fillColor("#1e40af").text(`Task: ${data.taskTitle}`);

      doc.moveDown(0.8);

      // Task Description
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#1e293b").text("Description:");
      doc.moveDown(0.4);
      doc.fontSize(10).font("Helvetica").fillColor("#334155").text(data.taskDescription, {
        lineGap: 3,
        align: "left",
      });

      doc.moveDown(1.2);

      // Guidelines
      if (data.guidelines && data.guidelines.length > 0) {
        doc.fontSize(11).font("Helvetica-Bold").fillColor("#1e293b").text("Guidelines:");
        doc.moveDown(0.4);
        data.guidelines.forEach((g, i) => {
          doc.fontSize(9).font("Helvetica").fillColor("#475569").text(`  ${i + 1}. ${g}`, { lineGap: 2 });
        });
        doc.moveDown(1);
      }

      // Submission Instructions
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#1e293b").text("Submission Instructions:");
      doc.moveDown(0.4);
      doc.fontSize(9).font("Helvetica").fillColor("#475569");
      doc.text("  1. Complete the task as described above.");
      doc.text("  2. Push your code to a GitHub repository.");
      doc.text("  3. Submit the repository URL on your Codenza dashboard.");
      doc.text("  4. Ensure your submission is made before the deadline.");
      doc.text("  5. Admin will review and provide feedback.");

      doc.moveDown(2);

      // Footer
      doc.fontSize(10).font("Helvetica").fillColor("#1e293b").text("Best of luck!");
      doc.moveDown(0.3);
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#1e40af").text("Team Codenza");

      doc.moveDown(2);
      doc.strokeColor("#e2e8f0").lineWidth(0.5).moveTo(55, doc.y).lineTo(doc.page.width - 55, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(8).font("Helvetica").fillColor("#94a3b8").text("This is an official task assignment from Codenza.", { align: "center" });
      doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`, { align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
