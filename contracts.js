// Sample contracts for the Contracts page.
//
// There are no accounts or real agreements yet, so these are MADE-UP documents between a
// made-up client and the made-up test partners in partners.js. Each one says "Sample document.
// Not a real agreement." at the top, on the page and in the PDF. The same data draws the
// document on screen (app.js) and builds the PDF that the Download button saves (contractPdf).
//
//   sent:   how many days ago the document was sent, so the list always looks recent
//   status: "draft" | "awaiting" (signature) | "active" | "completed"

const CONTRACT_CLIENT = "Sample Client Co.";

const CONTRACT_ROWS = [
  {
    id: "guest-safety-review",
    partner: "amara-okafor",
    title: "Guest Safety Review",
    kind: "Project",
    status: "awaiting",
    sent: 2,
    hours: 40,
    scope: "review guest safety procedures, incident logs and staff training at three hotel properties, and deliver a written report with recommendations in priority order",
  },
  {
    id: "recall-readiness-plan",
    partner: "rafael-monteiro",
    title: "Recall Readiness Plan",
    kind: "Project",
    status: "draft",
    sent: 1,
    hours: 24,
    scope: "review the recall plan for a new kitchen appliance, check it against the supplier list, and deliver written notes with the changes needed before launch",
  },
  {
    id: "business-continuity-retainer",
    partner: "priya-raman",
    title: "Business Continuity Retainer",
    kind: "Retainer",
    status: "active",
    sent: 34,
    weeks: 12,
    scope: "build and maintain a business continuity plan, run one tabletop exercise with the leadership team, and answer questions by message between sessions",
  },
  {
    id: "insurance-program-review",
    partner: "mei-ling-zhou",
    title: "Insurance Program Review",
    kind: "Retainer",
    status: "completed",
    sent: 118,
    weeks: 8,
    scope: "review the property insurance program each month, flag gaps in coverage, and prepare a summary ahead of renewal",
  },
  {
    id: "food-safety-compliance-audit",
    partner: "jonas-lindqvist",
    title: "Food Safety Compliance Audit",
    kind: "Project",
    status: "completed",
    sent: 190,
    hours: 16,
    scope: "audit food safety practices at two restaurant sites against local regulations and deliver a checklist of fixes",
  },
];

const CONTRACT_STATUS = {
  draft: "Draft",
  awaiting: "Awaiting signature",
  active: "Active",
  completed: "Completed",
};

const contractDay = (daysFromToday) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date;
};
const longDay = (date) => date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const shortDay = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const money = (amount) => `$${amount.toLocaleString("en-US")}`;

const CONTRACTS = CONTRACT_ROWS.map((row) => {
  const partner = PARTNERS.find((p) => p.id === row.partner);
  const signed = row.status === "active" || row.status === "completed";
  // Signed agreements started the day they were sent; the others start a week from today.
  const start = contractDay(signed ? -row.sent : 7);
  const end = row.kind === "Retainer" ? contractDay(-row.sent + row.weeks * 7) : contractDay(-row.sent + 21);
  const when = {
    draft: `Drafted ${shortDay(contractDay(-row.sent))}`,
    awaiting: `Sent ${shortDay(contractDay(-row.sent))}`,
    active: `Started ${shortDay(start)}`,
    completed: `Completed ${shortDay(end)}`,
  }[row.status];
  return { ...row, partner, signed, start, end, when, file: `${row.id}-agreement.pdf` };
});

// The words of the agreement: a title, a line under it, numbered sections and who has signed.
function contractDocument(contract) {
  const { partner } = contract;
  const retainer = partner.offers.find((offer) => offer.name === "Retainer").price;
  const term =
    contract.kind === "Retainer"
      ? `The retainer runs for ${contract.weeks} weeks from ${longDay(contract.start)}.`
      : `Work starts on ${longDay(contract.start)} and is expected to take about ${contract.hours} hours.`;
  const fees =
    contract.kind === "Retainer"
      ? `The Client will pay ${money(retainer)} per week, ${money(retainer * contract.weeks)} over the full term, invoiced every four weeks.`
      : `The Client will pay ${money(partner.rate)} per hour. At the estimated ${contract.hours} hours that comes to ${money(partner.rate * contract.hours)}, invoiced when the work is delivered.`;
  const signedOn = longDay(contractDay(-contract.sent));

  return {
    notice: "Sample document. Not a real agreement.",
    title: `${contract.title}: ${contract.kind} Agreement`,
    subtitle: `${CONTRACT_STATUS[contract.status]} - ${contract.when}`,
    sections: [
      ["Parties", `This agreement is between ${CONTRACT_CLIENT} (the "Client") and ${partner.name}, ${partner.title} (the "Partner"), arranged through Riskmarkable.`],
      ["Services", `The Partner will ${contract.scope}.`],
      ["Term", term],
      ["Fees", fees],
      ["Confidentiality", "Each party will keep the other's non-public information confidential and use it only to carry out this agreement."],
      ["Ending the agreement", "Either party may end this agreement with 14 days' written notice. Fees for work done up to that date remain payable."],
    ],
    signatures: [
      [CONTRACT_CLIENT, contract.signed ? `Signed ${signedOn}` : "Not yet signed"],
      [partner.name, contract.signed ? `Signed ${signedOn}` : "Not yet signed"],
    ],
  };
}

// ---------- PDF ----------
// A small hand-built PDF: US Letter pages of left-aligned text in Helvetica, which every PDF
// reader has built in. Text is kept to plain ASCII so one byte is one character.

const PDF_MARGIN = 72;
const PDF_WIDTH = 612 - PDF_MARGIN * 2;

const pdfText = (text) =>
  text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/([\\()])/g, "\\$1");

// Break text into lines that fit the page. Widths are estimated from the font size.
function pdfWrap(text, size, bold) {
  const max = Math.floor(PDF_WIDTH / (size * (bold ? 0.56 : 0.52)));
  const lines = [];
  let line = "";
  text.split(" ").forEach((word) => {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function contractPdf(contract) {
  const doc = contractDocument(contract);
  const lines = [];
  const add = (text, size, { bold = false, grey = false, before = 0 } = {}) =>
    pdfWrap(text, size, bold).forEach((part, index) =>
      lines.push({ text: part, size, bold, grey, before: index === 0 ? before : 0 }),
    );

  add(doc.notice.toUpperCase(), 9, { grey: true });
  add(doc.title, 18, { bold: true, before: 14 });
  add(doc.subtitle, 10, { grey: true, before: 4 });
  doc.sections.forEach(([heading, text], index) => {
    add(`${index + 1}. ${heading}`, 12, { bold: true, before: 18 });
    add(text, 11, { before: 4 });
  });
  add("Signatures", 12, { bold: true, before: 24 });
  doc.signatures.forEach(([who, state]) => add(`${who}: ${state}`, 11, { before: 10 }));

  // Lay the lines down the page, starting a new page when one is full.
  const pages = [[]];
  let y = 792 - PDF_MARGIN;
  lines.forEach((line) => {
    const height = line.size * 1.4;
    y -= line.before;
    if (y - height < PDF_MARGIN) {
      pages.push([]);
      y = 792 - PDF_MARGIN;
    }
    y -= height;
    pages[pages.length - 1].push({ ...line, y });
  });

  const objects = [null, null]; // 1: catalog, 2: page list (filled in below)
  const addObject = (body) => objects.push(body);
  const regular = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const boldFont = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = pages.map((page, index) => {
    const stream = [
      ...page.map(
        (line) =>
          `BT /F${line.bold ? 2 : 1} ${line.size} Tf ${line.grey ? "0.45" : "0"} g ${PDF_MARGIN} ${line.y.toFixed(1)} Td (${pdfText(line.text)}) Tj ET`,
      ),
      `BT /F1 8 Tf 0.45 g ${PDF_MARGIN} 40 Td (Riskmarkable - sample document - page ${index + 1} of ${pages.length}) Tj ET`,
    ].join("\n");
    const content = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    return addObject(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${regular} 0 R /F2 ${boldFont} 0 R >> >> /Contents ${content} 0 R >>`,
    );
  });
  objects[0] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[1] = `<< /Type /Pages /Kids [${kids.map((kid) => `${kid} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  const info = addObject(`<< /Title (${pdfText(doc.title)}) /Producer (Riskmarkable sample) >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
}
