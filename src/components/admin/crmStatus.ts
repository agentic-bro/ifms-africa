// Mapping centralisé des statuts CRM légers (Lot 1.13).
// Les valeurs techniques sont validées par un CHECK constraint en base.
export const CRM_STATUS_VALUES = [
  "nouveau",
  "a_contacter",
  "en_discussion",
  "qualifie",
  "gagne",
  "perdu",
  "sans_suite",
] as const;

export type CrmStatus = (typeof CRM_STATUS_VALUES)[number];

export const CRM_STATUS_LABELS: Record<CrmStatus, string> = {
  nouveau: "Nouveau",
  a_contacter: "À contacter",
  en_discussion: "En discussion",
  qualifie: "Qualifié",
  gagne: "Gagné",
  perdu: "Perdu",
  sans_suite: "Sans suite",
};

// Ordre métier du pipeline commercial (Lot 1.15) — utilisé pour le tri
// de la liste des prospects unifiés par statut CRM. Les valeurs hors
// liste (annotation absente ou statut inconnu) sont placées en fin.
export const CRM_STATUS_SORT_ORDER: Record<CrmStatus, number> = {
  nouveau: 0,
  a_contacter: 1,
  en_discussion: 2,
  qualifie: 3,
  gagne: 4,
  perdu: 5,
  sans_suite: 6,
};

export function crmStatusLabel(value: string | null | undefined): string {
  if (!value) return CRM_STATUS_LABELS.nouveau;
  return (CRM_STATUS_LABELS as Record<string, string>)[value] ?? value;
}

export function crmStatusBadgeClass(value: string | null | undefined): string {
  switch (value) {
    case "gagne":
      return "bg-secondary text-secondary-foreground";
    case "perdu":
    case "sans_suite":
      return "bg-muted text-muted-foreground";
    case "qualifie":
    case "en_discussion":
      return "bg-primary text-primary-foreground";
    case "a_contacter":
      return "bg-primary/10 text-primary";
    case "nouveau":
    default:
      return "bg-muted text-foreground";
  }
}
