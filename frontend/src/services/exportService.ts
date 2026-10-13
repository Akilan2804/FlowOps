import jsPDF from 'jspdf';

export interface ReportColumn {
  header: string;
  key: string;
  width?: number;
}

class ExportService {
  /**
   * Universal CSV Export with Excel UTF-8 BOM support
   */
  public exportToCSV(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]): void {
    const escapeCell = (cell: any): string => {
      if (cell === null || cell === undefined) return '""';
      const str = String(cell).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvContent = [
      headers.map(escapeCell).join(','),
      ...rows.map(row => row.map(escapeCell).join(',')),
    ].join('\r\n');

    // \uFEFF ensures Microsoft Excel decodes UTF-8 correctly
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Clean Enterprise PDF Generator using jsPDF
   */
  public exportToPDF(
    filename: string,
    title: string,
    subtitle: string,
    headers: string[],
    rows: (string | number | boolean | null | undefined)[][]
  ): void {
    const doc = new jsPDF({
      orientation: headers.length > 5 ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // 1. Brand Accent Bar (FlowOps Red)
    doc.setFillColor(229, 9, 20); // #e50914
    doc.rect(0, 0, pageWidth, 4, 'F');

    // 2. Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(17, 24, 39); // Slate-900
    doc.text('FlowOps', 14, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128); // Slate-500
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 14, 16, { align: 'right' });

    // 3. Report Title & Subtitle
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text(title, 14, 25);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(subtitle, 14, 31);

    // Separator Line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(14, 34, pageWidth - 14, 34);

    // 4. Render Table
    const startY = 40;
    const margin = 14;
    const tableWidth = pageWidth - margin * 2;
    const colWidth = tableWidth / headers.length;
    let currentY = startY;

    // Table Header Background
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, currentY, tableWidth, 8, 'F');

    // Table Header Text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);

    headers.forEach((h, i) => {
      doc.text(h.toUpperCase(), margin + i * colWidth + 2, currentY + 5.5);
    });

    currentY += 9;

    // Table Rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    rows.forEach((row, rowIdx) => {
      // Check page overflow
      if (currentY > pageHeight - 20) {
        doc.addPage();
        currentY = 20;

        // Re-render header on new page
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, currentY, tableWidth, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        headers.forEach((h, i) => {
          doc.text(h.toUpperCase(), margin + i * colWidth + 2, currentY + 5.5);
        });
        currentY += 9;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
      }

      // Alternate row shading
      if (rowIdx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, currentY, tableWidth, 7, 'F');
      }

      doc.setTextColor(30, 41, 59);
      row.forEach((cell, colIdx) => {
        const text = cell !== null && cell !== undefined ? String(cell) : '—';
        // Truncate text if too long
        const truncated = text.length > 32 ? text.substring(0, 30) + '...' : text;
        doc.text(truncated, margin + colIdx * colWidth + 2, currentY + 4.8);
      });

      // Subtle row border
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, currentY + 7, margin + tableWidth, currentY + 7);

      currentY += 7.5;
    });

    // 5. Footer with page numbering
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `FlowOps Enterprise Operations Platform • Page ${p} of ${totalPages}`,
        pageWidth / 2,
        pageHeight - 8,
        { align: 'center' }
      );
    }

    doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
  }
}

export const exportService = new ExportService();
