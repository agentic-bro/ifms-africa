/**
 * Utilitaire CSV pur — génération côté navigateur.
 *
 * Caractéristiques :
 * - Séparateur point-virgule (compatible Excel FR).
 * - Encodage UTF-8 avec BOM (\uFEFF) pour rendu correct des accents dans Excel.
 * - Échappement RFC 4180 : guillemets doublés, valeurs entourées si besoin.
 * - Protection anti-injection CSV/Excel : préfixe par "'" toute valeur
 *   commençant par = + - @ (caractères pouvant déclencher l'évaluation
 *   d'une formule à l'ouverture du fichier).
 *
 * Aucun appel réseau, aucune dépendance externe.
 */

const CSV_INJECTION_CHARS = new Set(["=", "+", "-", "@"]);

/** Neutralise les valeurs commençant par un caractère de formule Excel. */
export function sanitizeCsvValue(input: unknown): string {
  if (input === null || input === undefined) return "";
  const str = String(input);
  if (str.length === 0) return "";
  if (CSV_INJECTION_CHARS.has(str.charAt(0))) {
    return `'${str}`;
  }
  return str;
}

/** Échappement RFC 4180 + entourage par guillemets si caractère spécial. */
function escapeCell(value: unknown, separator: string): string {
  const safe = sanitizeCsvValue(value);
  if (
    safe.includes('"') ||
    safe.includes(separator) ||
    safe.includes("\n") ||
    safe.includes("\r")
  ) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface CsvColumn<T> {
  key: keyof T | string;
  header: string;
  /** Optionnel : transforme la valeur avant écriture (ex : formatage de date). */
  format?: (row: T) => unknown;
}

export interface BuildCsvOptions {
  /** Séparateur — défaut ";" (Excel FR). */
  separator?: string;
  /** Inclure le BOM UTF-8 — défaut true. */
  bom?: boolean;
  /** Fin de ligne — défaut "\r\n" (RFC 4180). */
  eol?: string;
}

/** Construit une chaîne CSV à partir d'un tableau d'objets et d'une définition de colonnes. */
export function buildCsv<T>(
  rows: T[],
  columns: CsvColumn<T>[],
  options: BuildCsvOptions = {},
): string {
  const separator = options.separator ?? ";";
  const eol = options.eol ?? "\r\n";
  const bom = options.bom ?? true;

  const headerLine = columns
    .map((c) => escapeCell(c.header, separator))
    .join(separator);

  const dataLines = rows.map((row) =>
    columns
      .map((c) => {
        const raw = c.format ? c.format(row) : (row as Record<string, unknown>)[c.key as string];
        return escapeCell(raw, separator);
      })
      .join(separator),
  );

  return (bom ? "\uFEFF" : "") + [headerLine, ...dataLines].join(eol) + eol;
}

/** Déclenche le téléchargement du CSV dans le navigateur. */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Libère l'URL après un court délai (laisser le temps au navigateur de démarrer le download).
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Construit un nom de fichier horodaté : prefix_YYYY-MM-DD_HHmm.csv */
export function timestampedCsvName(prefix: string, date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  return `${prefix}_${yyyy}-${mm}-${dd}_${hh}${mi}.csv`;
}
