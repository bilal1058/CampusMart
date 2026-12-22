// Build a COMSATS-style assignment/lab report (.docx) from a JSON spec.
// Usage: node build_report.js spec.json        (needs: npm i -g docx)
const fs = require("fs"), path = require("path");
const D = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType, WidthType,
        ShadingType, BorderStyle, Footer, PageNumber, PageBreak, PageBorderOffsetFrom, HeadingLevel } = D;

const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const A = path.join(__dirname, "..", "assets");
const BEBAS = "Bebas Neue", MONO = "Cascadia Mono", BODY = "Calibri";
const png = f => fs.readFileSync(path.isAbsolute(f) ? f : path.join(spec.base || ".", f));
const dims = buf => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });
const img = (buf, wIn, name) => { const d = dims(buf); const w = Math.round(wIn * 96), h = Math.round(w * d.h / d.w);
  return new ImageRun({ type: "png", data: buf, transformation: { width: w, height: h }, altText: { title: name, description: name, name } }); };
const C = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0, before: o.before || 0 },
  children: [new TextRun({ text: t, font: o.font || BEBAS, size: o.size, bold: !!o.bold })] });

// ---------------- cover page (matches Program_1.docx) ----------------
const cover = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 700, after: 160 },
    children: [img(png(path.join(A, "comsats_logo.png")), 1.8, "COMSATS logo")] }),
  C("COMSATS UNIVERSITY ISLAMABAD", { size: 48, bold: true, font: BODY }),   // 24 pt bold
  C(spec.course, { size: 96, before: 120 }),                                  // 48 pt
  C(spec.date, { size: 40, before: 60 }),                                     // 20 pt
  C("", { size: 22, before: 2600 }),
  C(`${spec.name} | ${spec.roll}`, { size: 30 }),                             // 15 pt
  C(spec.kind || "Lab assignment", { size: 60 }),                             // 30 pt
  C(spec.title, { size: 30 }),                                                // 15 pt
  new Paragraph({ children: [new PageBreak()] }),
];

// ---------------- body blocks ----------------
const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };
const cap = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 160 },
  children: [new TextRun({ text: t, italics: true, size: 18, font: BODY })] });
function table(head, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const cell = (t, w, h, first) => new TableCell({ borders, width: { size: w, type: WidthType.DXA },
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
    shading: h ? { fill: "000000", type: ShadingType.CLEAR, color: "auto" } : undefined,
    children: [new Paragraph({ alignment: first ? AlignmentType.LEFT : AlignmentType.CENTER,
      children: [new TextRun({ text: String(t), size: 18, bold: h, color: h ? "FFFFFF" : "000000", font: BODY })] })] });
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: [
    new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], true, i === 0)) }),
    ...rows.map(r => new TableRow({ children: r.map((c, i) => cell(c, widths[i], false, i === 0)) }))] });
}
const body = [];
for (const b of spec.blocks) {
  if (b.type === "h1") body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, spacing: { before: 160, after: 100 },
      children: [new TextRun({ text: b.text, font: BEBAS, size: 36, underline: {}, color: "000000" })] }));          // 18 pt
  else if (b.type === "h2") body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 120, after: 80 },
      children: [new TextRun({ text: b.text, font: BEBAS, size: 28, underline: {}, color: "000000" })] }));          // 14 pt
  else if (b.type === "p") body.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: b.text, size: 20, font: BODY })] }));
  else if (b.type === "code") b.text.replace(/\s+$/, "").split("\n").forEach(l => body.push(new Paragraph({ spacing: { after: 0, line: 240 },
      children: [new TextRun({ text: l === "" ? " " : l, font: MONO, size: 19 })] })));              // 9.5 pt
  else if (b.type === "image") { body.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 0 },
      children: [img(png(b.path), b.width || 6, b.path)] })); if (b.caption) body.push(cap(b.caption)); }
  else if (b.type === "table") { if (b.caption) body.push(cap(b.caption)); body.push(table(b.head, b.rows, b.widths)); body.push(new Paragraph({ spacing: { after: 100 }, children: [] })); }
  else if (b.type === "pagebreak") body.push(new Paragraph({ children: [new PageBreak()] }));
}

const pb = { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 24 };
const doc = new Document({
  styles: { default: { document: { run: { font: BODY, size: 20 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 },
      pageNumbers: { start: 0 },
      borders: { pageBorders: { offsetFrom: PageBorderOffsetFrom.PAGE }, pageBorderTop: pb, pageBorderLeft: pb, pageBorderBottom: pb, pageBorderRight: pb } } },
    footers: { default: new Footer({ children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [img(png(path.join(A, "footer_line.png")), 5.2, "footer line")] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, font: BODY })] })] }) },
    children: [...cover, ...body] }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(spec.output, b); console.log("saved", spec.output); });
