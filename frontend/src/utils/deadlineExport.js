import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const stripUuidPrefix = (filename = '') => {
  if (!filename) return 'Unknown Document';
  return (
    filename.replace(
      /^(?:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}_)+/,
      ''
    ) || filename
  );
};

export const exportDeadlinesToPDF = ({ results, failedDocs = [], metrics, totalDocs }) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedAt = new Date().toLocaleString('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  // --- PAGE 1: EXECUTIVE SUMMARY ---
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Consolidated Deadline Report', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`Generated: ${generatedAt}  |  AeroRAG Document Intelligence`, 14, 24);

  // Summary Cards Grid
  const relativeCount = results.filter(
    (r) => r.temporalStatus === 'Relative' || r.temporalStatus === 'Needs Clarification'
  ).length;

  const kpis = [
    { label: 'Documents Processed', value: String(totalDocs), color: [37, 99, 235] },
    { label: 'Total Deadlines', value: String(metrics.total), color: [79, 70, 229] },
    { label: 'Upcoming Deadlines', value: String(metrics.upcoming), color: [16, 185, 129] },
    { label: 'Overdue Deadlines', value: String(metrics.overdue), color: [239, 68, 68] },
    { label: 'High Priority', value: String(metrics.highPriority), color: [245, 158, 11] },
    { label: 'Relative / Ambiguous', value: String(relativeCount), color: [6, 182, 212] },
    { label: 'Failed Extractions', value: String(failedDocs.length), color: [100, 116, 139] },
  ];

  const cardW = 62;
  const cardH = 26;
  const startX = 14;
  let cardX = startX;
  let cardY = 46;

  kpis.forEach((kpi, idx) => {
    if (idx > 0 && idx % 4 === 0) {
      cardX = startX;
      cardY += cardH + 8;
    }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(cardX, cardY, cardW, cardH, 3, 3, 'FD');

    doc.setFillColor(...kpi.color);
    doc.rect(cardX, cardY, 2.5, cardH, 'F');

    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(kpi.label, cardX + 7, cardY + 9);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(18);
    doc.text(kpi.value, cardX + 7, cardY + 20);

    cardX += cardW + 8;
  });

  // Failed Document Extractions on Page 1 (if any)
  if (failedDocs.length > 0) {
    const failY = cardY + cardH + 14;
    doc.setTextColor(185, 28, 28);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Failed Document Extractions', 14, failY);

    autoTable(doc, {
      startY: failY + 4,
      head: [['No.', 'Document Name', 'Error / Reason']],
      body: failedDocs.map((f, i) => [i + 1, stripUuidPrefix(f.name), f.error]),
      theme: 'grid',
      headStyles: { fillColor: [185, 28, 28], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
    });
  }

  // --- PAGE 2 ONWARDS: DETAILED DEADLINE REPORT ---
  doc.addPage();
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Deadline Report', 14, 16);

  autoTable(doc, {
    startY: 22,
    head: [
      [
        'No.',
        'Task / Activity',
        'Due Date',
        'Due Time',
        'Priority',
        'Status',
        'Responsible',
        'Source Document',
        'Page',
      ],
    ],
    body: results.map((r, idx) => [
      idx + 1,
      r.event,
      r.dueDateDisplay || r.date || 'Date not specified',
      r.dueTimeDisplay || '—',
      r.priority,
      r.temporalStatus,
      r.responsible || 'Unassigned',
      stripUuidPrefix(r.documentName),
      r.pageRef || 'N/A',
    ]),
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak',
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 78 },
      2: { cellWidth: 28 },
      3: { cellWidth: 22 },
      4: { cellWidth: 18 },
      5: { cellWidth: 24 },
      6: { cellWidth: 28 },
      7: { cellWidth: 44 },
      8: { cellWidth: 16 },
    },
    showHead: 'everyPage',
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        pageWidth - 28,
        pageHeight - 8
      );
    },
  });

  doc.save(`Consolidated-Deadline-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const exportDeadlinesToXLSX = ({ results, failedDocs = [], metrics, totalDocs }) => {
  const wb = XLSX.utils.book_new();

  const relativeCount = results.filter(
    (r) => r.temporalStatus === 'Relative' || r.temporalStatus === 'Needs Clarification'
  ).length;

  // Sheet 1: Executive Summary
  const summaryRows = [
    ['Consolidated Deadline Report - Executive Summary'],
    ['Generated At', new Date().toLocaleString()],
    [],
    ['Metric', 'Count'],
    ['Total Documents Processed', totalDocs],
    ['Total Deadlines Identified', metrics.total],
    ['Upcoming Deadlines', metrics.upcoming],
    ['Overdue Deadlines', metrics.overdue],
    ['High-Priority Deadlines', metrics.highPriority],
    ['Relative / Ambiguous Deadlines', relativeCount],
    ['Extraction Failures', failedDocs.length],
    [],
    ['Status Distribution', 'Count'],
    ['Upcoming', metrics.upcoming],
    ['Overdue', metrics.overdue],
    ['Relative / Needs Clarification', relativeCount],
    [],
    ['Priority Distribution', 'Count'],
    ['High', results.filter((r) => r.priority === 'High').length],
    ['Medium', results.filter((r) => r.priority === 'Medium').length],
    ['Low', results.filter((r) => r.priority === 'Low').length],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 36 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Executive Summary');

  // Sheet 2: All Deadlines
  const allHeaders = [
    'No.',
    'Task Description',
    'Due Date',
    'Due Time',
    'Priority',
    'Status',
    'Responsible Person',
    'Source Document',
    'Page Number',
    'Original Deadline Wording',
  ];
  const allRows = results.map((r, idx) => [
    idx + 1,
    r.event,
    r.dueDateDisplay || r.date || 'Date not specified',
    r.dueTimeDisplay || '—',
    r.priority,
    r.temporalStatus,
    r.responsible || 'Unassigned',
    stripUuidPrefix(r.documentName),
    r.pageRef || 'N/A',
    r.context || r.event,
  ]);
  const wsAll = XLSX.utils.aoa_to_sheet([allHeaders, ...allRows]);
  wsAll['!cols'] = [
    { wch: 6 },
    { wch: 48 },
    { wch: 20 },
    { wch: 14 },
    { wch: 12 },
    { wch: 18 },
    { wch: 20 },
    { wch: 32 },
    { wch: 12 },
    { wch: 52 },
  ];
  wsAll['!autofilter'] = { ref: `A1:J${allRows.length + 1}` };
  wsAll['!views'] = [{ state: 'frozen', ySplit: 1 }];
  XLSX.utils.book_append_sheet(wb, wsAll, 'All Deadlines');

  // Sheet 3: Needs Attention
  const attentionHeaders = [
    'No.',
    'Issue Type',
    'Source Document',
    'Page / Section',
    'Details / Original Wording',
    'Required Clarification / Recommended Next Action',
  ];
  const attentionItems = [
    ...results
      .filter((r) => r.isRelative || r.temporalStatus === 'Relative' || r.temporalStatus === 'Needs Clarification')
      .map((r) => [
        'Relative / Ambiguous Deadline',
        stripUuidPrefix(r.documentName),
        r.pageRef || 'N/A',
        r.context || r.event,
        'Confirm the reference event date to establish an exact calendar due date.',
      ]),
    ...failedDocs.map((f) => [
      'Extraction Failure',
      stripUuidPrefix(f.name),
      'N/A',
      f.error,
      'Verify the file is a valid, non-corrupted PDF/DOCX and retry extraction.',
    ]),
  ].map((row, idx) => [idx + 1, ...row]);

  const wsAttention = XLSX.utils.aoa_to_sheet([attentionHeaders, ...attentionItems]);
  wsAttention['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 32 },
    { wch: 14 },
    { wch: 48 },
    { wch: 48 },
  ];
  wsAttention['!autofilter'] = { ref: `A1:F${attentionItems.length + 1}` };
  wsAttention['!views'] = [{ state: 'frozen', ySplit: 1 }];
  XLSX.utils.book_append_sheet(wb, wsAttention, 'Needs Attention');

  XLSX.writeFile(wb, `Consolidated-Deadline-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
};
