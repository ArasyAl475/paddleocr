const MONTH_MAP: Record<string, string> = {
  januari: '01', february: '02', februari: '02', march: '03', maret: '03',
  april: '04', mei: '05', may: '05', juni: '06', june: '06',
  juli: '07', july: '07', agustus: '08', august: '08', augustus: '08',
  september: '09', sept: '09', oktober: '10', october: '10', okt: '10',
  november: '11', nov: '11', desember: '12', december: '12', dec: '12',
};

function normalizeMonth(month: string): string {
  const lower = month.toLowerCase().replace(/\./g, '');
  return MONTH_MAP[lower] || month;
}

export function extractNomorSurat(text: string): string {
  const patterns = [
    /(?:Nomor|NOMOR|No\.?|No\s*:)\s*[:-]?\s*([^\n\r,]{3,80})/i,
    /(?:NOMOR|Nomor)\s*[:-]?\s*([A-Z0-9/.\s-]{3,60})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/\s{2,}/g, ' ');
    }
  }
  return '';
}

export function extractPerihal(text: string): string {
  const patterns = [
    /(?:Hal|Perihal|PRIHAL|Sifat|Lampiran)\s*[:-]?\s*([^\n\r]{3,120})/i,
    /(?:Perihal|PRIHAL)\s*[:-]?\s*([A-Za-z0-9\s.,-]{3,100})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/\s{2,}/g, ' ');
    }
  }
  return '';
}

export function extractTanggal(text: string): string {
  const patterns = [
    // "10 SEP 1990", "12 Mei 1991"
    /(\d{1,2})\s*([A-Za-z]+)\s*(\d{4})/i,
    // "10-05-1990", "10/05/1990"
    /(\d{1,2})[/-](\d{1,2})[/-](\d{4})/,
    // "25 Januari 1945"
    /(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember|January|February|March|May|June|July|August|October|November|December)\s+(\d{4})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const day = match[1].padStart(2, '0');
      const monthPart = match[2];
      const year = match[3];

      if (/^\d+$/.test(monthPart)) {
        const month = monthPart.padStart(2, '0');
        return `${year}-${month}-${day}`;
      }

      const month = normalizeMonth(monthPart);
      if (/^\d{2}$/.test(month)) {
        return `${year}-${month}-${day}`;
      }

      return `${day} ${monthPart} ${year}`;
    }
  }
  return '';
}

export interface ParsedOCR {
  nomorSurat: string;
  perihal: string;
  tanggal: string;
}

export function parseOCRText(text: string): ParsedOCR {
  return {
    nomorSurat: extractNomorSurat(text),
    perihal: extractPerihal(text),
    tanggal: extractTanggal(text),
  };
}
