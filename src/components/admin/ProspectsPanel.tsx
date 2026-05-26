import { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Users, Search, Download, X, RotateCcw, Bookmark, Trash2, Check, MoreHorizontal, Pencil, Star, StarOff, ArrowUp, ArrowDown, Copy, Upload, FileDown, Link2, Share2, History } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { buildCsv, downloadCsv, timestampedCsvName, type CsvColumn } from "@/lib/csv";
import { ProspectsList } from "./ProspectsList";
import { ProspectDetailSheet } from "./ProspectDetailSheet";
import { useAllProspectAnnotations } from "@/hooks/useProspectAnnotations";
import { CRM_STATUS_VALUES, CRM_STATUS_LABELS, CRM_STATUS_SORT_ORDER } from "./crmStatus";
import { ProspectsPagination, PAGE_SIZE_OPTIONS, type PageSize } from "./ProspectsPagination";
import { Checkbox } from "@/components/ui/checkbox";

// Lot 1.23 — Mémorisation des préférences de vue (localStorage, par utilisateur).
// La recherche libre n'est PAS persistée par défaut (donnée personnelle potentielle).
// Lot 1.54 — Persistance opt-in via `rememberSearch`, dans une clé dédiée séparée.
const PREFS_STORAGE_PREFIX = "ifms.prospectsPanel.prefs.v1";
const prefsStorageKey = (userId: string) => `${PREFS_STORAGE_PREFIX}:${userId}`;

// Lot 1.54 — Mémorisation opt-in de la dernière recherche (clé dédiée).
// Stockée séparément du JSON de préférences car potentiellement personnelle ;
// suppression immédiate possible sans toucher aux autres préférences.
const REMEMBERED_SEARCH_STORAGE_PREFIX = "ifms.prospectsPanel.rememberedSearch.v1";
const rememberedSearchStorageKey = (userId: string) =>
  `${REMEMBERED_SEARCH_STORAGE_PREFIX}:${userId}`;

// Lot 1.29 — Vues nommées (presets de filtres) en localStorage, scope par utilisateur.
// La recherche libre (`search` / `debouncedSearch`) n'est PAS mémorisée par défaut
// car elle peut contenir des données personnelles (nom, email, entreprise).
// Lot 1.54 — Persistance opt-in disponible via `rememberSearch` (clé dédiée).
const SAVED_VIEWS_STORAGE_PREFIX = "ifms.prospects.savedViews.v1";
const savedViewsStorageKey = (userId: string) => `${SAVED_VIEWS_STORAGE_PREFIX}:${userId}`;
const SAVED_VIEWS_MAX = 10;
const SAVED_VIEW_NAME_MAX = 40;

// Lot 1.31 — Vue par défaut au chargement (id seul, scope par utilisateur).
// Stockage isolé du tableau des vues : aucun champ `isDefault` sur SavedView.
const DEFAULT_VIEW_STORAGE_PREFIX = "ifms.prospects.defaultView.v1";
const defaultViewStorageKey = (userId: string) => `${DEFAULT_VIEW_STORAGE_PREFIX}:${userId}`;

// Lot 1.32 — Ordre personnalisé des vues enregistrées (tableau d'id, scope par utilisateur).
// Stockage isolé : aucun champ `order` sur SavedView, structure inchangée.
const VIEWS_ORDER_STORAGE_PREFIX = "ifms.prospects.viewsOrder.v1";
const viewsOrderStorageKey = (userId: string) => `${VIEWS_ORDER_STORAGE_PREFIX}:${userId}`;

// Lot 1.39 — Vues récemment utilisées (tableau d'id, max 3, scope par utilisateur).
// Stockage isolé : aucun champ sur SavedView, persistance purement locale.
const RECENT_VIEWS_STORAGE_PREFIX = "ifms.prospects.viewsRecent.v1";
const recentViewsStorageKey = (userId: string) => `${RECENT_VIEWS_STORAGE_PREFIX}:${userId}`;
const RECENT_VIEWS_MAX = 3;

// Lot 1.44 — Filtre par période de création des prospects (côté client uniquement).
export type DateRange =
  | "all"
  | "today"
  | "7d"
  | "30d"
  | "90d"
  | "this_month"
  | "last_month";

const VALID_DATE_RANGE: DateRange[] = [
  "all",
  "today",
  "7d",
  "30d",
  "90d",
  "this_month",
  "last_month",
];

const DATE_RANGE_LABELS: Record<DateRange, string> = {
  all: "Toutes les dates",
  today: "Aujourd'hui",
  "7d": "7 derniers jours",
  "30d": "30 derniers jours",
  "90d": "90 derniers jours",
  this_month: "Ce mois-ci",
  last_month: "Mois précédent",
};

function normalizeDateRange(v: unknown): DateRange {
  if (typeof v === "string" && (VALID_DATE_RANGE as string[]).includes(v)) {
    return v as DateRange;
  }
  return "all";
}

// Lot 1.45 — Normalisation d'un filtre string générique (Secteur, Pays).
// Toute valeur absente, non-string, vide ou whitespace devient "all".
// Sinon : on conserve la valeur trimée telle quelle (pas de normalisation
// de casse/accents : la comparaison de filtre est stricte sur la valeur source trimée).
function normalizeStringFilter(v: unknown): string {
  if (typeof v !== "string") return "all";
  const t = v.trim();
  if (!t) return "all";
  return t;
}

// ============================================================================
// Lot 1.46 — Filtre Taille de flotte (buckets statiques côté client).
// ============================================================================
type FleetSizeBucket = "all" | "lt10" | "10_49" | "50_199" | "200_plus";

const VALID_FLEET_SIZE: FleetSizeBucket[] = [
  "all",
  "lt10",
  "10_49",
  "50_199",
  "200_plus",
];

const FLEET_SIZE_LABELS: Record<FleetSizeBucket, string> = {
  all: "Toutes tailles",
  lt10: "Moins de 10",
  "10_49": "10 à 49",
  "50_199": "50 à 199",
  "200_plus": "200 et plus",
};

function normalizeFleetSize(v: unknown): FleetSizeBucket {
  if (typeof v === "string" && (VALID_FLEET_SIZE as string[]).includes(v)) {
    return v as FleetSizeBucket;
  }
  return "all";
}

// Coercion souple : accepte number fini >= 0, ou string numérique trimée.
// Toute autre valeur (null, "", whitespace, NaN, négatif, string non numérique) → null.
function coerceFleetSize(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v) && v >= 0) return v;
  if (typeof v === "string") {
    const t = v.trim();
    if (!t) return null;
    const n = Number(t);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return null;
}

// Test d'appartenance d'un nombre à un bucket actif (≠ "all").
// Lorsqu'un bucket précis est sélectionné, n === null est exclu.
function fleetSizeMatches(n: number | null, bucket: FleetSizeBucket): boolean {
  if (bucket === "all") return true;
  if (n === null) return false;
  switch (bucket) {
    case "lt10":
      return n < 10;
    case "10_49":
      return n >= 10 && n <= 49;
    case "50_199":
      return n >= 50 && n <= 199;
    case "200_plus":
      return n >= 200;
  }
}

/**
 * Bornes [from, to] inclusives en millisecondes pour une période donnée.
 * Retourne null pour "all" (pas de filtrage).
 * - 7d / 30d / 90d : aujourd'hui inclus + N-1 jours antérieurs.
 * - last_month : du 1er jour à 00:00:00 au dernier jour à 23:59:59.999 du mois précédent.
 */
function computeDateRangeBounds(
  range: DateRange,
  now: Date,
): { from: number; to: number } | null {
  if (range === "all") return null;
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  const today0 = startOfDay(now);
  const todayEnd = endOfDay(now);
  switch (range) {
    case "today":
      return { from: today0.getTime(), to: todayEnd.getTime() };
    case "7d": {
      const from = new Date(today0);
      from.setDate(from.getDate() - 6);
      return { from: from.getTime(), to: todayEnd.getTime() };
    }
    case "30d": {
      const from = new Date(today0);
      from.setDate(from.getDate() - 29);
      return { from: from.getTime(), to: todayEnd.getTime() };
    }
    case "90d": {
      const from = new Date(today0);
      from.setDate(from.getDate() - 89);
      return { from: from.getTime(), to: todayEnd.getTime() };
    }
    case "this_month": {
      const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return { from: from.getTime(), to: todayEnd.getTime() };
    }
    case "last_month": {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      const to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { from: from.getTime(), to: to.getTime() };
    }
    default:
      return null;
  }
}

interface SavedViewFilters {
  sourceFilter: string;
  statusFilter: string;
  crmFilter: string;
  assignmentFilter: "all" | "mine" | "unassigned";
  sortBy: SortBy;
  pageSize: PageSize;
  // Lot 1.44 — Période de création (rétrocompatibilité : "all" si absent/invalide).
  dateRange: DateRange;
  // Lot 1.45 — Filtres Secteur et Pays (rétrocompat : "all" si absent/invalide/vide).
  sectorFilter: string;
  countryFilter: string;
  // Lot 1.46 — Filtres business Taille de flotte et Pack (rétrocompat : "all").
  fleetSizeFilter: string;
  packFilter: string;
  // Lot 1.47 — Filtre Activité CRM (rétrocompat : "all" si absent/invalide).
  crmActivityFilter?: CrmActivityFilter;
}

interface SavedView {
  id: string;
  name: string;
  createdAt: string;
  filters: SavedViewFilters;
}

const VALID_SORT_BY: SortBy[] = [
  "created_desc",
  "created_asc",
  "company_asc",
  "company_desc",
  "name_asc",
  "name_desc",
  "source_asc",
  "source_desc",
  "email_asc",
  "email_desc",
  "topic_asc",
  "topic_desc",
  "status_asc",
  "status_desc",
  "crm_status",
  "crm_status_desc",
  // Lot 1.47 — Tri par dernière activité CRM (côté client).
  "crm_activity_desc",
  "crm_activity_asc",
];
const VALID_SOURCE = new Set(["all", "contact", "audit", "demo"]);
const VALID_ASSIGNMENT = new Set(["all", "mine", "unassigned"]);
const VALID_CRM_FILTER = new Set<string>(["all", "none", ...CRM_STATUS_VALUES]);

type SortBy =
  | "created_desc"
  | "created_asc"
  | "company_asc"
  | "company_desc"
  | "name_asc"
  | "name_desc"
  | "source_asc"
  | "source_desc"
  | "email_asc"
  | "email_desc"
  | "topic_asc"
  | "topic_desc"
  | "status_asc"
  | "status_desc"
  | "crm_status"
  | "crm_status_desc"
  // Lot 1.47 — Tri par dernière activité CRM.
  | "crm_activity_desc"
  | "crm_activity_asc";

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "created_desc", label: "Plus récents d'abord" },
  { value: "created_asc", label: "Plus anciens d'abord" },
  // Lot 1.47 — Tri par dernière activité CRM, juste après les options de date de création.
  { value: "crm_activity_desc", label: "Activité CRM récente d'abord" },
  { value: "crm_activity_asc", label: "Activité CRM ancienne d'abord" },
  { value: "company_asc", label: "Entreprise (A → Z)" },
  { value: "name_asc", label: "Nom (A → Z)" },
  { value: "source_asc", label: "Source (A → Z)" },
  { value: "crm_status", label: "Statut CRM (pipeline)" },
];

// Lot 1.42 — Mapping colonne triable ↔ (clé asc, clé desc, sens 1er clic).
// Permet le tri depuis les en-têtes du tableau en réutilisant strictement
// l'union SortBy existante et la persistance SavedView.filters.sortBy
// (aucune modification du type SavedView).
export type SortableColumn =
  | "created_at"
  | "source"
  | "name"
  | "email"
  | "company"
  | "topic"
  | "status"
  | "crm_status"
  | "crm_activity";

const COLUMN_SORT_MAP: Record<
  SortableColumn,
  { asc: SortBy; desc: SortBy; defaultDirection: "asc" | "desc" }
> = {
  created_at: { asc: "created_asc", desc: "created_desc", defaultDirection: "desc" },
  source: { asc: "source_asc", desc: "source_desc", defaultDirection: "asc" },
  name: { asc: "name_asc", desc: "name_desc", defaultDirection: "asc" },
  email: { asc: "email_asc", desc: "email_desc", defaultDirection: "asc" },
  company: { asc: "company_asc", desc: "company_desc", defaultDirection: "asc" },
  topic: { asc: "topic_asc", desc: "topic_desc", defaultDirection: "asc" },
  status: { asc: "status_asc", desc: "status_desc", defaultDirection: "asc" },
  crm_status: { asc: "crm_status", desc: "crm_status_desc", defaultDirection: "asc" },
  // Lot 1.48 — Activité CRM (réutilise sortBy crm_activity_desc/asc du Lot 1.47).
  crm_activity: {
    asc: "crm_activity_asc",
    desc: "crm_activity_desc",
    defaultDirection: "desc",
  },
};

function sortByToColumn(s: SortBy): { column: SortableColumn; direction: "asc" | "desc" } | null {
  for (const col of Object.keys(COLUMN_SORT_MAP) as SortableColumn[]) {
    const m = COLUMN_SORT_MAP[col];
    if (m.asc === s) return { column: col, direction: "asc" };
    if (m.desc === s) return { column: col, direction: "desc" };
  }
  return null;
}

// ============================================================================
// Lot 1.47 — Filtre Activité CRM (seuils glissants en heures, côté client).
// ============================================================================
type CrmActivityFilter =
  | "all"
  | "touched_7d"
  | "touched_30d"
  | "never_touched"
  | "stale_30d";

const VALID_CRM_ACTIVITY: CrmActivityFilter[] = [
  "all",
  "touched_7d",
  "touched_30d",
  "never_touched",
  "stale_30d",
];

const CRM_ACTIVITY_LABELS: Record<CrmActivityFilter, string> = {
  all: "Toutes activités",
  touched_7d: "Touché < 7 jours",
  touched_30d: "Touché < 30 jours",
  never_touched: "Jamais touché",
  stale_30d: "Inactif > 30 jours",
};

function coerceCrmActivity(v: unknown): CrmActivityFilter {
  if (typeof v === "string" && (VALID_CRM_ACTIVITY as string[]).includes(v)) {
    return v as CrmActivityFilter;
  }
  return "all";
}

type CrmActivityClass = "never" | "fresh_7d" | "fresh_30d" | "stale_30d";

/**
 * Helper pur : classe l'activité CRM d'un prospect par rapport à `nowMs`.
 * - sans annotation → "never"
 * - annotation avec updated_at absent/invalide → "never"
 * - sinon : seuils glissants en heures (168h / 720h).
 *
 * `annotations` est typé minimalement (Map ayant `get(key) → { updated_at? }`)
 * pour éviter une dépendance circulaire d'import.
 */
function classifyCrmActivity(
  prospectKey: string,
  annotations: { get: (k: string) => { updated_at?: string | null } | undefined },
  nowMs: number,
): CrmActivityClass {
  const ann = annotations.get(prospectKey);
  if (!ann) return "never";
  const raw = ann.updated_at;
  if (typeof raw !== "string" || !raw) return "never";
  const ts = Date.parse(raw);
  if (Number.isNaN(ts)) return "never";
  const ageH = (nowMs - ts) / 3_600_000;
  if (ageH < 168) return "fresh_7d";
  if (ageH < 720) return "fresh_30d";
  return "stale_30d";
}


const NULL_LAST = Number.POSITIVE_INFINITY;

function cmpStr(a: string | null | undefined, b: string | null | undefined): number {
  const av = a?.trim();
  const bv = b?.trim();
  if (!av && !bv) return 0;
  if (!av) return 1;
  if (!bv) return -1;
  return av.localeCompare(bv, undefined, { sensitivity: "base" });
}

/**
 * Modèle local — reflète la vue SQL `public.prospects_unified`.
 * Volontairement non-importé depuis les types générés : la vue n'est pas
 * exposée par la génération de types et nous gardons un contrat stable
 * compatible avec un futur CRM IFMS centralisé.
 */
export interface ProspectRow {
  prospect_key: string;
  id: string;
  source: "contact" | "audit" | "demo" | string;
  created_at: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  email: string;
  phone: string | null;
  company: string | null;
  sector: string | null;
  country: string | null;
  fleet_size: string | null;
  selected_pack: string | null;
  topic: string | null;
  status: string | null;
}

const BATCH_SIZE = 150;
const MAX_PROSPECTS = 1000;
const GENERIC_ERROR = "Impossible de charger les prospects. Réessayez plus tard.";

export function ProspectsPanel() {
  const { hasAnyRole, user } = useAuth();
  const canExport = hasAnyRole(["admin", "supervisor"]);
  const { annotations, reload: reloadAnnotations } = useAllProspectAnnotations();

  const [rows, setRows] = useState<ProspectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // Lot 1.54 — Opt-in pour mémoriser la dernière recherche (par utilisateur).
  // Désactivé par défaut. Persisté dans la clé prefs ; la valeur de recherche
  // est stockée dans une clé dédiée séparée (donnée potentiellement personnelle).
  const [rememberSearch, setRememberSearch] = useState<boolean>(false);
  // Lot 1.55 — Indicateur visuel : true uniquement si une recherche non vide a été
  // réellement restaurée depuis la clé dédiée au montage. Repasse à false dès la
  // première interaction manuelle (saisie, reset, suppression du chip, décochage
  // de l'opt-in). Ne se réactive jamais en cours de session.
  const [searchWasRestored, setSearchWasRestored] = useState<boolean>(false);
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [crmFilter, setCrmFilter] = useState<string>("all");
  // Lot 1.21 — Filtre par assignation commerciale (côté client uniquement).
  const [assignmentFilter, setAssignmentFilter] = useState<"all" | "mine" | "unassigned">("all");
  const [sortBy, setSortBy] = useState<SortBy>("created_desc");
  // Lot 1.44 — Filtre période sur created_at (côté client, jamais envoyé à Supabase).
  const [dateRange, setDateRange] = useState<DateRange>("all");
  // Lot 1.45 — Filtres Secteur et Pays (côté client uniquement).
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  // Lot 1.46 — Filtres business Taille de flotte (buckets statiques) et Pack (dynamique).
  const [fleetSizeFilter, setFleetSizeFilter] = useState<FleetSizeBucket>("all");
  const [packFilter, setPackFilter] = useState<string>("all");
  // Lot 1.47 — Filtre par dernière activité CRM (côté client uniquement).
  const [crmActivityFilter, setCrmActivityFilter] = useState<CrmActivityFilter>("all");

  const [selected, setSelected] = useState<ProspectRow | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [pageSize, setPageSize] = useState<PageSize>(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [capReached, setCapReached] = useState(false);

  // Lot 1.34 — input fichier caché pour l'import des vues (déclenché par menu).
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lot 1.23 — Hydratation des préférences depuis localStorage (par utilisateur).
  // Une seule lecture par user.id ; aucun appel réseau.
  const [prefsHydrated, setPrefsHydrated] = useState(false);
  useEffect(() => {
    if (!user?.id) return;
    try {
      const raw = localStorage.getItem(prefsStorageKey(user.id));
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (typeof parsed.sourceFilter === "string" && VALID_SOURCE.has(parsed.sourceFilter)) {
          setSourceFilter(parsed.sourceFilter);
        }
        if (typeof parsed.statusFilter === "string") {
          // Liste des statuts dynamique : on accepte toute string non vide,
          // le filtrage retombera naturellement à 0 résultat si invalide.
          setStatusFilter(parsed.statusFilter);
        }
        if (typeof parsed.crmFilter === "string" && VALID_CRM_FILTER.has(parsed.crmFilter)) {
          setCrmFilter(parsed.crmFilter);
        }
        if (typeof parsed.assignmentFilter === "string" && VALID_ASSIGNMENT.has(parsed.assignmentFilter)) {
          setAssignmentFilter(parsed.assignmentFilter as "all" | "mine" | "unassigned");
        }
        if (typeof parsed.sortBy === "string" && VALID_SORT_BY.includes(parsed.sortBy as SortBy)) {
          setSortBy(parsed.sortBy as SortBy);
        }
        if (
          typeof parsed.pageSize === "number" &&
          (PAGE_SIZE_OPTIONS as readonly number[]).includes(parsed.pageSize)
        ) {
          setPageSize(parsed.pageSize as PageSize);
        }
        // Lot 1.44 — Hydratation période ; valeur invalide → "all" (silencieux).
        if (parsed.dateRange !== undefined) {
          setDateRange(normalizeDateRange(parsed.dateRange));
        }
        // Lot 1.45 — Hydratation Secteur/Pays ; valeur invalide/vide → "all" (silencieux).
        if (parsed.sectorFilter !== undefined) {
          setSectorFilter(normalizeStringFilter(parsed.sectorFilter));
        }
        if (parsed.countryFilter !== undefined) {
          setCountryFilter(normalizeStringFilter(parsed.countryFilter));
        }
        // Lot 1.46 — Hydratation Taille flotte / Pack ; valeur invalide → "all" (silencieux).
        if (parsed.fleetSizeFilter !== undefined) {
          setFleetSizeFilter(normalizeFleetSize(parsed.fleetSizeFilter));
        }
        if (parsed.packFilter !== undefined) {
          setPackFilter(normalizeStringFilter(parsed.packFilter));
        }
        // Lot 1.47 — Hydratation Activité CRM ; valeur invalide → "all" (silencieux).
        if (parsed.crmActivityFilter !== undefined) {
          setCrmActivityFilter(coerceCrmActivity(parsed.crmActivityFilter));
        }
        // Lot 1.54 — Hydratation de l'opt-in `rememberSearch`.
        // Si activé, restauration de la valeur depuis la clé dédiée (chaîne brute).
        if (typeof parsed.rememberSearch === "boolean" && parsed.rememberSearch) {
          setRememberSearch(true);
          try {
            const remembered = localStorage.getItem(rememberedSearchStorageKey(user.id));
            if (remembered && remembered.trim() !== "") {
              setSearch(remembered);
              setDebouncedSearch(remembered.trim().toLowerCase());
              // Lot 1.55 — Marqueur de restauration effective (recherche non vide).
              setSearchWasRestored(true);
            }
          } catch {
            // Lecture impossible : silencieux, comportement par défaut (champ vide).
          }
        }
      }
    } catch {
      // localStorage indisponible / JSON corrompu : silencieux, fallback défauts.
    } finally {
      setPrefsHydrated(true);
    }
  }, [user?.id]);

  // Lot 1.23 — Sauvegarde silencieuse à chaque changement d'un champ mémorisé.
  // N'écrit qu'après hydratation pour éviter d'écraser les préférences existantes
  // avec les valeurs par défaut au premier rendu.
  useEffect(() => {
    if (!user?.id || !prefsHydrated) return;
    try {
      localStorage.setItem(
        prefsStorageKey(user.id),
        JSON.stringify({
          sourceFilter,
          statusFilter,
          crmFilter,
          assignmentFilter,
          sortBy,
          pageSize,
          dateRange,
          // Lot 1.45 — Persistance Secteur/Pays (même clé localStorage existante).
          sectorFilter,
          countryFilter,
          // Lot 1.46 — Persistance Taille flotte / Pack (même clé localStorage existante).
          fleetSizeFilter,
          packFilter,
          // Lot 1.47 — Persistance Activité CRM (même clé localStorage existante).
          crmActivityFilter,
          // Lot 1.54 — Persistance de l'opt-in `rememberSearch` (booléen).
          // La valeur de recherche elle-même reste dans une clé dédiée séparée.
          rememberSearch,
        }),
      );
    } catch {
      // quota dépassé / mode privé : silencieux.
    }
  }, [user?.id, prefsHydrated, sourceFilter, statusFilter, crmFilter, assignmentFilter, sortBy, pageSize, dateRange, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter, rememberSearch]);

  // Lot 1.54 — Synchronisation de la clé dédiée `rememberedSearch.v1:<userId>`.
  // Active uniquement après hydratation pour ne pas écraser la valeur restaurée.
  // Règles :
  //  - rememberSearch === false           → suppression de la clé ;
  //  - debouncedSearch.trim() === ""      → suppression de la clé (pas de stockage de chaîne vide) ;
  //  - sinon                              → écriture de la valeur brute de `search`.
  useEffect(() => {
    if (!user?.id || !prefsHydrated) return;
    try {
      if (!rememberSearch || debouncedSearch.trim() === "") {
        localStorage.removeItem(rememberedSearchStorageKey(user.id));
        return;
      }
      localStorage.setItem(rememberedSearchStorageKey(user.id), search);
    } catch {
      // localStorage indisponible / quota : silencieux.
    }
  }, [user?.id, prefsHydrated, rememberSearch, debouncedSearch, search]);

  // Lot 1.29 — Vues nommées (presets de filtres). localStorage uniquement, scope par utilisateur.
  // search/debouncedSearch volontairement exclus (donnée personnelle potentielle).
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [savedViewsHydrated, setSavedViewsHydrated] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveDialogName, setSaveDialogName] = useState("");
  const [viewToDelete, setViewToDelete] = useState<SavedView | null>(null);
  // Lot 1.30 — Renommage d'une vue (Dialog dédié, scope localStorage uniquement).
  const [viewToRename, setViewToRename] = useState<SavedView | null>(null);
  const [renameDialogName, setRenameDialogName] = useState("");
  // Lot 1.36 — Indicateur "vue modifiée" et mise à jour de la vue active.
  // `activeViewId` = id de la vue appliquée explicitement par l'utilisateur (ou la
  // vue par défaut au montage). Volontairement NON persisté en localStorage : état
  // de session uniquement, repart à null (ou vue par défaut) au prochain montage.
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [updateConfirmOpen, setUpdateConfirmOpen] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const raw = localStorage.getItem(savedViewsStorageKey(user.id));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleaned: SavedView[] = parsed
            .filter(
              (v): v is SavedView =>
                v &&
                typeof v.id === "string" &&
                typeof v.name === "string" &&
                typeof v.createdAt === "string" &&
                v.filters &&
                typeof v.filters === "object",
            )
            .slice(0, SAVED_VIEWS_MAX);
          setSavedViews(cleaned);
        }
      }
    } catch {
      // localStorage indisponible / JSON corrompu : silencieux.
    } finally {
      setSavedViewsHydrated(true);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || !savedViewsHydrated) return;
    try {
      localStorage.setItem(savedViewsStorageKey(user.id), JSON.stringify(savedViews));
    } catch {
      // quota dépassé / mode privé : silencieux.
    }
  }, [user?.id, savedViewsHydrated, savedViews]);

  // Lot 1.31 — Vue par défaut au chargement.
  // Stockage isolé : ifms.prospects.defaultView.v1:{user.id} → contient uniquement l'id.
  // Une seule vue par défaut à la fois, par utilisateur.
  const [defaultViewId, setDefaultViewId] = useState<string | null>(null);
  const [defaultViewHydrated, setDefaultViewHydrated] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const raw = localStorage.getItem(defaultViewStorageKey(user.id));
      if (raw && typeof raw === "string" && raw.length > 0) {
        setDefaultViewId(raw);
      }
    } catch {
      // localStorage indisponible : silencieux.
    } finally {
      setDefaultViewHydrated(true);
    }
  }, [user?.id]);

  // Lot 1.31 — Application automatique au chargement.
  // S'exécute une seule fois lorsque prefs + savedViews + defaultView sont hydratés.
  // Si l'id stocké correspond à une vue valide → applique ses filtres (priorité sur Lot 1.23).
  // Sinon → nettoyage silencieux de la clé, fallback sur le comportement Lot 1.23.
  const [defaultViewApplied, setDefaultViewApplied] = useState(false);
  useEffect(() => {
    if (!user?.id) return;
    if (!prefsHydrated || !savedViewsHydrated || !defaultViewHydrated) return;
    if (defaultViewApplied) return;
    setDefaultViewApplied(true);
    if (!defaultViewId) return;
    const target = savedViews.find((v) => v.id === defaultViewId);
    if (!target) {
      // id orphelin : nettoyage silencieux, sans toast.
      try {
        localStorage.removeItem(defaultViewStorageKey(user.id));
      } catch {
        /* silencieux */
      }
      setDefaultViewId(null);
      return;
    }
    // Application silencieuse (sans toast) — search/debouncedSearch restent vides.
    // Lot 1.60 — La recherche restaurée (Lot 1.54) prime sur l'effacement par la vue par défaut.
    // Si une recherche mémorisée a été restaurée, on ne touche ni à `search`,
    // ni à `debouncedSearch`, ni à la clé `rememberedSearch.v1`.
    if (!searchWasRestored) {
      setSearch("");
      setDebouncedSearch("");
    }
    if (VALID_SOURCE.has(target.filters.sourceFilter)) setSourceFilter(target.filters.sourceFilter);
    setStatusFilter(typeof target.filters.statusFilter === "string" ? target.filters.statusFilter : "all");
    if (VALID_CRM_FILTER.has(target.filters.crmFilter)) setCrmFilter(target.filters.crmFilter);
    if (VALID_ASSIGNMENT.has(target.filters.assignmentFilter)) {
      setAssignmentFilter(target.filters.assignmentFilter);
    }
    if (VALID_SORT_BY.includes(target.filters.sortBy)) setSortBy(target.filters.sortBy);
    if ((PAGE_SIZE_OPTIONS as readonly number[]).includes(target.filters.pageSize)) {
      setPageSize(target.filters.pageSize);
    }
    // Lot 1.44 — Application période depuis vue par défaut (rétrocompat : "all" si absent/invalide).
    setDateRange(normalizeDateRange((target.filters as Partial<SavedViewFilters>).dateRange));
    // Lot 1.45 — Application Secteur/Pays depuis vue par défaut (rétrocompat).
    setSectorFilter(normalizeStringFilter((target.filters as Partial<SavedViewFilters>).sectorFilter));
    setCountryFilter(normalizeStringFilter((target.filters as Partial<SavedViewFilters>).countryFilter));
    // Lot 1.46 — Application Taille flotte / Pack depuis vue par défaut (rétrocompat).
    setFleetSizeFilter(normalizeFleetSize((target.filters as Partial<SavedViewFilters>).fleetSizeFilter));
    setPackFilter(normalizeStringFilter((target.filters as Partial<SavedViewFilters>).packFilter));
    // Lot 1.47 — Application Activité CRM depuis vue par défaut (rétrocompat).
    setCrmActivityFilter(coerceCrmActivity((target.filters as Partial<SavedViewFilters>).crmActivityFilter));
    // Lot 1.36 — La vue par défaut appliquée au montage devient la vue active.
    setActiveViewId(target.id);
    // Lot 1.39 — La vue par défaut appliquée au montage compte comme utilisée.
    setRecentViewIds((prev) =>
      [target.id, ...prev.filter((id) => id !== target.id)].slice(0, RECENT_VIEWS_MAX),
    );
    setCurrentPage(1);
  }, [user?.id, prefsHydrated, savedViewsHydrated, defaultViewHydrated, defaultViewApplied, defaultViewId, savedViews, searchWasRestored]);

  const handleSetDefaultView = (v: SavedView) => {
    if (!user?.id) return;
    try {
      localStorage.setItem(defaultViewStorageKey(user.id), v.id);
    } catch {
      /* silencieux */
    }
    setDefaultViewId(v.id);
    toast.success("Vue définie par défaut.");
  };

  const handleClearDefaultView = () => {
    if (!user?.id) return;
    try {
      localStorage.removeItem(defaultViewStorageKey(user.id));
    } catch {
      /* silencieux */
    }
    setDefaultViewId(null);
    toast.success("Vue par défaut retirée.");
  };


  // Lot 1.32 — Ordre personnalisé des vues enregistrées (tableau d'id).
  // Hydratation depuis localStorage, scope par user.id. Aucune écriture avant hydratation.
  const [viewsOrder, setViewsOrder] = useState<string[]>([]);
  const [viewsOrderHydrated, setViewsOrderHydrated] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const raw = localStorage.getItem(viewsOrderStorageKey(user.id));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((x): x is string => typeof x === "string" && x.length > 0);
          setViewsOrder(cleaned);
        }
      }
    } catch {
      // localStorage indisponible / JSON corrompu : silencieux.
    } finally {
      setViewsOrderHydrated(true);
    }
  }, [user?.id]);

  // Lot 1.32 — Réconciliation silencieuse de l'ordre avec savedViews.
  // - Retire les id qui n'existent plus dans savedViews.
  // - Ajoute en fin les vues présentes dans savedViews mais absentes de l'ordre.
  // - Persiste si modifié, sans toast.
  useEffect(() => {
    if (!user?.id) return;
    if (!savedViewsHydrated || !viewsOrderHydrated) return;
    const validIds = new Set(savedViews.map((v) => v.id));
    const cleaned = viewsOrder.filter((id) => validIds.has(id));
    const known = new Set(cleaned);
    const orphans: string[] = [];
    for (const v of savedViews) {
      if (!known.has(v.id)) orphans.push(v.id);
    }
    const next = [...cleaned, ...orphans];
    const changed =
      next.length !== viewsOrder.length || next.some((id, i) => id !== viewsOrder[i]);
    if (changed) {
      setViewsOrder(next);
    }
  }, [user?.id, savedViewsHydrated, viewsOrderHydrated, savedViews, viewsOrder]);

  // Lot 1.32 — Persistance de l'ordre. N'écrit qu'après hydratation.
  useEffect(() => {
    if (!user?.id || !viewsOrderHydrated) return;
    try {
      localStorage.setItem(viewsOrderStorageKey(user.id), JSON.stringify(viewsOrder));
    } catch {
      /* silencieux */
    }
  }, [user?.id, viewsOrderHydrated, viewsOrder]);

  // Lot 1.39 — Vues récemment utilisées (max 3 ids, plus récent en index 0).
  // État unique. Persistance scopée par user.id sur clé séparée.
  const [recentViewIds, setRecentViewIds] = useState<string[]>([]);
  const [recentViewsHydrated, setRecentViewsHydrated] = useState(false);

  // Hydratation au montage / changement d'utilisateur. Pas d'écriture avant hydratation.
  useEffect(() => {
    if (!user?.id) {
      setRecentViewIds([]);
      setRecentViewsHydrated(true);
      return;
    }
    setRecentViewsHydrated(false);
    try {
      const raw = localStorage.getItem(recentViewsStorageKey(user.id));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleaned = parsed
            .filter((x): x is string => typeof x === "string" && x.length > 0)
            .slice(0, RECENT_VIEWS_MAX);
          setRecentViewIds(cleaned);
        } else {
          setRecentViewIds([]);
        }
      } else {
        setRecentViewIds([]);
      }
    } catch {
      // localStorage indisponible / JSON corrompu : silencieux.
      setRecentViewIds([]);
    } finally {
      setRecentViewsHydrated(true);
    }
  }, [user?.id]);

  // Persistance à chaque changement (uniquement après hydratation et si user.id existe).
  useEffect(() => {
    if (!user?.id || !recentViewsHydrated) return;
    try {
      localStorage.setItem(
        recentViewsStorageKey(user.id),
        JSON.stringify(recentViewIds),
      );
    } catch {
      /* silencieux */
    }
  }, [user?.id, recentViewsHydrated, recentViewIds]);

  // Nettoyage actif des ids invalides : si une vue référencée n'existe plus dans
  // savedViews (ex. supprimée hors flux normal, ou localStorage pollué), on la
  // retire de la liste persistée. Test d'égalité avant setState pour éviter toute boucle.
  useEffect(() => {
    if (!user?.id) return;
    if (!savedViewsHydrated || !recentViewsHydrated) return;
    const validIds = new Set(savedViews.map((v) => v.id));
    const cleaned = recentViewIds.filter((id) => validIds.has(id));
    if (cleaned.length !== recentViewIds.length) {
      setRecentViewIds(cleaned);
    }
  }, [user?.id, savedViewsHydrated, recentViewsHydrated, savedViews, recentViewIds]);

  // Vues récentes résolues (objets SavedView, max 3, ordre conservé).
  const recentViews = useMemo(
    () =>
      recentViewIds
        .map((id) => savedViews.find((v) => v.id === id))
        .filter((v): v is SavedView => Boolean(v))
        .slice(0, RECENT_VIEWS_MAX),
    [recentViewIds, savedViews],
  );

  // Helper d'enregistrement d'une vue dans les Récentes (utilisé par toute
  // application explicite : handleApplyView et application automatique de la
  // vue par défaut au montage). Aucun toast.
  const pushRecentView = (viewId: string) => {
    setRecentViewIds((prev) =>
      [viewId, ...prev.filter((id) => id !== viewId)].slice(0, RECENT_VIEWS_MAX),
    );
  };

  // Lot 1.32 — Liste des vues affichée selon l'ordre normalisé.
  // Fallback : si l'ordre est encore vide (avant réconciliation), on affiche savedViews tel quel.
  const orderedSavedViews = useMemo(() => {
    if (viewsOrder.length === 0) return savedViews;
    const byId = new Map(savedViews.map((v) => [v.id, v]));
    const result: SavedView[] = [];
    const seen = new Set<string>();
    for (const id of viewsOrder) {
      const v = byId.get(id);
      if (v) {
        result.push(v);
        seen.add(id);
      }
    }
    // Sécurité d'affichage : append toute vue absente de l'ordre (la réconciliation s'en charge ensuite).
    for (const v of savedViews) {
      if (!seen.has(v.id)) result.push(v);
    }
    return result;
  }, [savedViews, viewsOrder]);

  // Lot 1.32 — Monter / Descendre une vue dans l'ordre. Persistance immédiate via l'effet dédié.
  const handleMoveView = (id: string, direction: "up" | "down") => {
    setViewsOrder(() => {
      // Source d'ordre fiable : reflète exactement la liste affichée.
      const base = orderedSavedViews.map((v) => v.id);
      const idx = base.indexOf(id);
      if (idx < 0) return base;
      const target = direction === "up" ? idx - 1 : idx + 1;
      if (target < 0 || target >= base.length) return base;
      const next = [...base];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const hasSavableConfig =
    sourceFilter !== "all" ||
    statusFilter !== "all" ||
    crmFilter !== "all" ||
    assignmentFilter !== "all" ||
    sortBy !== "created_desc" ||
    pageSize !== 25 ||
    dateRange !== "all" ||
    sectorFilter !== "all" ||
    countryFilter !== "all" ||
    fleetSizeFilter !== "all" ||
    packFilter !== "all" ||
    crmActivityFilter !== "all";

  const isViewActive = (v: SavedView): boolean =>
    v.filters.sourceFilter === sourceFilter &&
    v.filters.statusFilter === statusFilter &&
    v.filters.crmFilter === crmFilter &&
    v.filters.assignmentFilter === assignmentFilter &&
    v.filters.sortBy === sortBy &&
    v.filters.pageSize === pageSize &&
    normalizeDateRange((v.filters as Partial<SavedViewFilters>).dateRange) === dateRange &&
    normalizeStringFilter((v.filters as Partial<SavedViewFilters>).sectorFilter) === sectorFilter &&
    normalizeStringFilter((v.filters as Partial<SavedViewFilters>).countryFilter) === countryFilter &&
    normalizeFleetSize((v.filters as Partial<SavedViewFilters>).fleetSizeFilter) === fleetSizeFilter &&
    normalizeStringFilter((v.filters as Partial<SavedViewFilters>).packFilter) === packFilter &&
    coerceCrmActivity((v.filters as Partial<SavedViewFilters>).crmActivityFilter) === crmActivityFilter;

  // Lot 1.36 — Signature canonique des champs comparés.
  // Lot 1.44 — `dateRange` ajouté à la signature dirty.
  // Lot 1.45 — `sectorFilter` et `countryFilter` ajoutés à la signature dirty.
  // Lot 1.46 — `fleetSizeFilter` et `packFilter` ajoutés à la signature dirty.
  const buildFilterSignature = (f: {
    sourceFilter: string;
    statusFilter: string;
    crmFilter: string;
    assignmentFilter: SavedViewFilters["assignmentFilter"];
    sortBy: SortBy;
    pageSize: PageSize;
    dateRange: DateRange;
    sectorFilter: string;
    countryFilter: string;
    fleetSizeFilter: string;
    packFilter: string;
    crmActivityFilter: CrmActivityFilter;
  }) =>
    JSON.stringify([
      f.sourceFilter,
      f.statusFilter,
      f.crmFilter,
      f.assignmentFilter,
      f.sortBy,
      f.pageSize,
      f.dateRange,
      f.sectorFilter,
      f.countryFilter,
      f.fleetSizeFilter,
      f.packFilter,
      f.crmActivityFilter,
    ]);

  // Lot 1.36 — Vue active courante (référence dans savedViews via activeViewId).
  const activeView = useMemo(
    () => (activeViewId ? savedViews.find((v) => v.id === activeViewId) ?? null : null),
    [activeViewId, savedViews],
  );

  // Lot 1.36 — Détection du dirty state.
  const currentFilterSignature = buildFilterSignature({
    sourceFilter,
    statusFilter,
    crmFilter,
    assignmentFilter,
    sortBy,
    pageSize,
    dateRange,
    sectorFilter,
    countryFilter,
    fleetSizeFilter,
    packFilter,
    crmActivityFilter,
  });
  const isActiveViewDirty = useMemo(() => {
    if (!activeView) return false;
    return (
      buildFilterSignature({
        ...activeView.filters,
        dateRange: normalizeDateRange(
          (activeView.filters as Partial<SavedViewFilters>).dateRange,
        ),
        sectorFilter: normalizeStringFilter(
          (activeView.filters as Partial<SavedViewFilters>).sectorFilter,
        ),
        countryFilter: normalizeStringFilter(
          (activeView.filters as Partial<SavedViewFilters>).countryFilter,
        ),
        fleetSizeFilter: normalizeFleetSize(
          (activeView.filters as Partial<SavedViewFilters>).fleetSizeFilter,
        ),
        packFilter: normalizeStringFilter(
          (activeView.filters as Partial<SavedViewFilters>).packFilter,
        ),
        crmActivityFilter: coerceCrmActivity(
          (activeView.filters as Partial<SavedViewFilters>).crmActivityFilter,
        ),
      }) !== currentFilterSignature
    );
  }, [activeView, currentFilterSignature]);

  const openSaveDialog = () => {
    setSaveDialogName("");
    setSaveDialogOpen(true);
  };

  const handleConfirmSaveView = () => {
    const name = saveDialogName.trim().slice(0, SAVED_VIEW_NAME_MAX);
    if (!name) {
      toast.error("Le nom de la vue est requis.");
      return;
    }
    if (savedViews.length >= SAVED_VIEWS_MAX) {
      toast.error(`Limite atteinte : ${SAVED_VIEWS_MAX} vues maximum.`);
      return;
    }
    if (savedViews.some((v) => v.name.toLowerCase() === name.toLowerCase())) {
      toast.error("Une vue porte déjà ce nom.");
      return;
    }
    const newView: SavedView = {
      id:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `view-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      createdAt: new Date().toISOString(),
      filters: {
        sourceFilter,
        statusFilter,
        crmFilter,
        assignmentFilter,
        sortBy,
        pageSize,
        dateRange,
        sectorFilter,
        countryFilter,
        fleetSizeFilter,
        packFilter,
        crmActivityFilter,
      },
    };
    setSavedViews((prev) => [...prev, newView]);
    // Lot 1.32 — Nouvelle vue : id ajouté en tête de l'ordre personnalisé.
    setViewsOrder((prev) => [newView.id, ...prev.filter((id) => id !== newView.id)]);
    // Lot 1.36 — Une vue fraîchement créée devient la vue active.
    setActiveViewId(newView.id);
    setSaveDialogOpen(false);
    setSaveDialogName("");
    toast.success(`Vue « ${name} » enregistrée.`);
  };

  const handleApplyView = (v: SavedView) => {
    // La recherche libre n'est pas restaurée (cf. spec Lot 1.29).
    setSearch("");
    setDebouncedSearch("");
    if (VALID_SOURCE.has(v.filters.sourceFilter)) setSourceFilter(v.filters.sourceFilter);
    setStatusFilter(typeof v.filters.statusFilter === "string" ? v.filters.statusFilter : "all");
    if (VALID_CRM_FILTER.has(v.filters.crmFilter)) setCrmFilter(v.filters.crmFilter);
    if (VALID_ASSIGNMENT.has(v.filters.assignmentFilter)) {
      setAssignmentFilter(v.filters.assignmentFilter);
    }
    if (VALID_SORT_BY.includes(v.filters.sortBy)) setSortBy(v.filters.sortBy);
    if ((PAGE_SIZE_OPTIONS as readonly number[]).includes(v.filters.pageSize)) {
      setPageSize(v.filters.pageSize);
    }
    // Lot 1.44 — Application période (rétrocompat : "all" si absent/invalide).
    setDateRange(normalizeDateRange((v.filters as Partial<SavedViewFilters>).dateRange));
    // Lot 1.45 — Application Secteur/Pays (rétrocompat).
    setSectorFilter(normalizeStringFilter((v.filters as Partial<SavedViewFilters>).sectorFilter));
    setCountryFilter(normalizeStringFilter((v.filters as Partial<SavedViewFilters>).countryFilter));
    // Lot 1.46 — Application Taille flotte / Pack (rétrocompat).
    setFleetSizeFilter(normalizeFleetSize((v.filters as Partial<SavedViewFilters>).fleetSizeFilter));
    setPackFilter(normalizeStringFilter((v.filters as Partial<SavedViewFilters>).packFilter));
    // Lot 1.47 — Application Activité CRM (rétrocompat).
    setCrmActivityFilter(coerceCrmActivity((v.filters as Partial<SavedViewFilters>).crmActivityFilter));
    setCurrentPage(1);
    // Lot 1.36 — L'application explicite d'une vue la rend active.
    setActiveViewId(v.id);
    // Lot 1.39 — Application explicite : on enregistre la vue dans les Récentes.
    pushRecentView(v.id);
    toast.success(`Vue « ${v.name} » appliquée.`);
  };

  // Lot 1.36 — Mise à jour de la vue active : remplace UNIQUEMENT `filters` par
  // la configuration courante des 6 champs comparés. Préserve strictement
  // `id`, `name`, `createdAt`. Ne modifie ni `defaultViewId`, ni l'ordre des vues,
  // ni `activeViewId`. Aucun appel Supabase.
  const handleConfirmUpdateActiveView = () => {
    if (!activeViewId) {
      setUpdateConfirmOpen(false);
      return;
    }
    const target = savedViews.find((v) => v.id === activeViewId);
    if (!target) {
      setUpdateConfirmOpen(false);
      return;
    }
    const nextFilters: SavedViewFilters = {
      sourceFilter,
      statusFilter,
      crmFilter,
      assignmentFilter,
      sortBy,
      pageSize,
      dateRange,
      sectorFilter,
      countryFilter,
      fleetSizeFilter,
      packFilter,
      crmActivityFilter,
    };
    setSavedViews((prev) =>
      prev.map((v) =>
        v.id === activeViewId
          ? {
              // Préservation stricte : id, name, createdAt inchangés.
              id: v.id,
              name: v.name,
              createdAt: v.createdAt,
              filters: nextFilters,
            }
          : v,
      ),
    );
    setUpdateConfirmOpen(false);
    toast.success(`Vue « ${target.name} » mise à jour`);
  };

  // Lot 1.37 — Réinitialiser la vue active à son état enregistré.
  // Pendant logique de "Mettre à jour la vue active" : applique les filtres
  // enregistrés de la vue active à l'état courant SANS modifier la vue elle-même
  // (savedViews, viewsOrder, defaultViewId, activeViewId restent inchangés).
  // Action non destructive : pas d'AlertDialog, pas d'appel réseau, pas
  // d'écriture localStorage directe liée à cette action.
  const handleResetActiveView = () => {
    if (!activeView || !isActiveViewDirty) return;
    const f = activeView.filters;
    setSourceFilter(f.sourceFilter);
    setStatusFilter(f.statusFilter);
    setCrmFilter(f.crmFilter);
    setAssignmentFilter(f.assignmentFilter);
    setSortBy(f.sortBy);
    setPageSize(f.pageSize);
    // Lot 1.44 — Restauration période (rétrocompat : "all" si absent/invalide).
    setDateRange(normalizeDateRange((f as Partial<SavedViewFilters>).dateRange));
    // Lot 1.45 — Restauration Secteur/Pays (rétrocompat).
    setSectorFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).sectorFilter));
    setCountryFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).countryFilter));
    // Lot 1.46 — Restauration Taille flotte / Pack (rétrocompat).
    setFleetSizeFilter(normalizeFleetSize((f as Partial<SavedViewFilters>).fleetSizeFilter));
    setPackFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).packFilter));
    // Lot 1.47 — Restauration Activité CRM (rétrocompat).
    setCrmActivityFilter(coerceCrmActivity((f as Partial<SavedViewFilters>).crmActivityFilter));
    // Cohérence avec applyView : la recherche et la pagination sont réinitialisées.
    setSearch("");
    setDebouncedSearch("");
    setCurrentPage(1);
    // activeViewId inchangé volontairement.
    toast.success("Vue active réinitialisée");
  };

  const handleConfirmDeleteView = () => {
    if (!viewToDelete) return;
    const name = viewToDelete.name;
    const wasDefault = defaultViewId === viewToDelete.id;
    setSavedViews((prev) => prev.filter((v) => v.id !== viewToDelete.id));
    // Lot 1.32 — Retirer l'id de l'ordre personnalisé (cohérence immédiate).
    setViewsOrder((prev) => prev.filter((id) => id !== viewToDelete.id));
    // Lot 1.31 — Si la vue supprimée était la vue par défaut, nettoyage silencieux
    // de la clé defaultView (pas de toast supplémentaire, seulement celui de suppression).
    if (wasDefault && user?.id) {
      try {
        localStorage.removeItem(defaultViewStorageKey(user.id));
      } catch {
        /* silencieux */
      }
      setDefaultViewId(null);
    }
    // Lot 1.36 — Si la vue supprimée était la vue active, nettoyer l'id actif.
    if (activeViewId === viewToDelete.id) {
      setActiveViewId(null);
    }
    // Lot 1.39 — Retirer l'id de la liste des vues récentes (cohérence immédiate).
    setRecentViewIds((prev) => prev.filter((id) => id !== viewToDelete.id));
    setViewToDelete(null);
    toast.success(`Vue « ${name} » supprimée.`);
  };

  // Lot 1.30 — Ouvre le Dialog de renommage prérempli avec le nom actuel.
  const openRenameDialog = (v: SavedView) => {
    setViewToRename(v);
    setRenameDialogName(v.name);
  };

  // Lot 1.30 — Validation du nouveau nom (insensible à la casse, hors vue éditée).
  const renameTrimmed = renameDialogName.trim();
  const renameDuplicate =
    !!viewToRename &&
    renameTrimmed.length > 0 &&
    savedViews.some(
      (v) =>
        v.id !== viewToRename.id &&
        v.name.trim().toLocaleLowerCase() === renameTrimmed.toLocaleLowerCase(),
    );
  const renameValid =
    !!viewToRename && renameTrimmed.length > 0 && renameTrimmed.length <= SAVED_VIEW_NAME_MAX && !renameDuplicate;

  const handleConfirmRenameView = () => {
    if (!viewToRename) return;
    const newName = renameTrimmed.slice(0, SAVED_VIEW_NAME_MAX);
    if (!newName) return;
    // No-op : nom strictement inchangé après trim → fermeture silencieuse.
    if (newName === viewToRename.name.trim()) {
      setViewToRename(null);
      setRenameDialogName("");
      return;
    }
    if (renameDuplicate) return;
    setSavedViews((prev) =>
      prev.map((v) => (v.id === viewToRename.id ? { ...v, name: newName } : v)),
    );
    setViewToRename(null);
    setRenameDialogName("");
    toast.success("Vue renommée.");
  };

  const closeRenameDialog = () => {
    setViewToRename(null);
    setRenameDialogName("");
  };

  // Lot 1.33 — Génère un nom unique pour la copie en respectant la limite de 40 caractères.
  // Base : "{nom source} (copie)" ; en cas de collision (insensible à la casse) :
  // "(copie 2)", "(copie 3)", etc. Tronque le nom source si nécessaire pour
  // conserver le suffixe entier dans la limite. Garantit un nom non vide.
  const buildDuplicateName = (sourceName: string): string => {
    const existingLower = new Set(
      savedViews.map((v) => v.name.trim().toLocaleLowerCase()),
    );
    const baseSource = sourceName.trim() || "Vue";
    const buildCandidate = (suffix: string): string => {
      const max = SAVED_VIEW_NAME_MAX;
      // Tronque le nom source pour laisser de la place à " {suffix}".
      const room = max - (suffix.length + 1);
      const truncated =
        baseSource.length > room && room > 0
          ? baseSource.slice(0, room).trimEnd()
          : baseSource.slice(0, Math.max(0, room));
      const candidate = `${truncated} ${suffix}`.trim();
      // Filet de sécurité : ne jamais retourner une chaîne vide.
      return candidate.length > 0 ? candidate.slice(0, max) : suffix.slice(0, max);
    };
    let suffix = "(copie)";
    let candidate = buildCandidate(suffix);
    let i = 2;
    while (existingLower.has(candidate.toLocaleLowerCase())) {
      suffix = `(copie ${i})`;
      candidate = buildCandidate(suffix);
      i += 1;
      // Garde-fou : éviter une boucle infinie pathologique.
      if (i > SAVED_VIEWS_MAX + 5) break;
    }
    return candidate;
  };

  // Lot 1.33 — Duplique une vue : clone des filtres, nouvel id + createdAt,
  // n'hérite pas du statut « par défaut », n'est pas activée automatiquement.
  // Insère la copie immédiatement après la source dans viewsOrder ; si la source
  // est introuvable, insère en tête (filet de sécurité).
  const handleDuplicateView = (source: SavedView) => {
    if (savedViews.length >= SAVED_VIEWS_MAX) {
      toast.error("Limite de 10 vues atteinte.");
      return;
    }
    const newName = buildDuplicateName(source.name);
    const newId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `view-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const duplicated: SavedView = {
      id: newId,
      name: newName,
      createdAt: new Date().toISOString(),
      // Clone des filtres uniquement (search/debouncedSearch ne sont pas stockés).
      filters: { ...source.filters },
    };
    setSavedViews((prev) => [...prev, duplicated]);
    setViewsOrder((prev) => {
      const cleaned = prev.filter((id) => id !== newId);
      const idx = cleaned.indexOf(source.id);
      if (idx === -1) {
        // Source absente de l'ordre persisté : insertion en tête par sécurité.
        return [newId, ...cleaned];
      }
      const next = [...cleaned];
      next.splice(idx + 1, 0, newId);
      return next;
    });
    toast.success("Vue dupliquée", { description: newName });
  };

  // Lot 1.34 — Export / Import des vues enregistrées (JSON local, sans Supabase).
  // Format de fichier (version 1) :
  // {
  //   "kind": "ifms.prospects.savedViews",
  //   "version": 1,
  //   "exportedAt": "ISO-8601",
  //   "views": [{ id, name, filters, createdAt }],
  //   "viewsOrder": ["id", ...]
  // }
  // Aucune donnée prospect, aucune annotation CRM, aucune info personnelle.
  // `defaultViewId` n'est PAS exporté (et serait ignoré à l'import).
  const SAVED_VIEWS_EXPORT_KIND = "ifms.prospects.savedViews";
  const SAVED_VIEWS_EXPORT_VERSION = 1;

  const handleExportViews = () => {
    if (savedViews.length === 0) {
      toast.error("Aucune vue à exporter.");
      return;
    }
    try {
      const orderedIds = orderedSavedViews.map((v) => v.id);
      const payload = {
        kind: SAVED_VIEWS_EXPORT_KIND,
        version: SAVED_VIEWS_EXPORT_VERSION,
        exportedAt: new Date().toISOString(),
        views: orderedSavedViews.map((v) => ({
          id: v.id,
          name: v.name,
          filters: { ...v.filters },
          createdAt: v.createdAt,
        })),
        viewsOrder: orderedIds,
      };
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `ifms-prospects-views-${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`${payload.views.length} vue(s) exportée(s).`);
    } catch {
      toast.error("Échec de l'export.");
    }
  };

  // Génère un nom unique pour l'import en cas de collision (case-insensitive),
  // en respectant SAVED_VIEW_NAME_MAX. Suffixes : "(importée)", "(importée 2)"...
  const buildImportedName = (
    sourceName: string,
    existingLower: Set<string>,
  ): string => {
    const baseSource = (sourceName || "").trim() || "Vue importée";
    const max = SAVED_VIEW_NAME_MAX;
    const truncBase = baseSource.slice(0, max);
    if (!existingLower.has(truncBase.toLocaleLowerCase())) {
      return truncBase;
    }
    const buildCandidate = (suffix: string): string => {
      const room = max - (suffix.length + 1);
      const truncated =
        baseSource.length > room && room > 0
          ? baseSource.slice(0, room).trimEnd()
          : baseSource.slice(0, Math.max(0, room));
      const candidate = `${truncated} ${suffix}`.trim();
      return candidate.length > 0 ? candidate.slice(0, max) : suffix.slice(0, max);
    };
    let suffix = "(importée)";
    let candidate = buildCandidate(suffix);
    let i = 2;
    while (existingLower.has(candidate.toLocaleLowerCase())) {
      suffix = `(importée ${i})`;
      candidate = buildCandidate(suffix);
      i += 1;
      if (i > SAVED_VIEWS_MAX + 50) break;
    }
    return candidate;
  };

  // Validation stricte d'une vue brute issue du fichier importé.
  const sanitizeImportedView = (
    raw: unknown,
  ): { name: string; filters: SavedViewFilters; createdAt: string } | null => {
    if (!raw || typeof raw !== "object") return null;
    const r = raw as Record<string, unknown>;
    const name = typeof r.name === "string" ? r.name.trim() : "";
    if (!name) return null;
    const f = r.filters;
    if (!f || typeof f !== "object") return null;
    const fo = f as Record<string, unknown>;
    const isStr = (v: unknown): v is string => typeof v === "string";
    if (
      !isStr(fo.sourceFilter) ||
      !isStr(fo.statusFilter) ||
      !isStr(fo.crmFilter) ||
      !isStr(fo.assignmentFilter) ||
      !isStr(fo.sortBy) ||
      typeof fo.pageSize !== "number"
    ) {
      return null;
    }
    const assignment = fo.assignmentFilter as string;
    if (assignment !== "all" && assignment !== "mine" && assignment !== "unassigned") {
      return null;
    }
    const sortByValue = fo.sortBy as SortBy;
    if (!VALID_SORT_BY.includes(sortByValue)) return null;
    const pageSizeNum = fo.pageSize as number;
    if (!(PAGE_SIZE_OPTIONS as readonly number[]).includes(pageSizeNum)) return null;
    const filters: SavedViewFilters = {
      sourceFilter: fo.sourceFilter as string,
      statusFilter: fo.statusFilter as string,
      crmFilter: fo.crmFilter as string,
      assignmentFilter: assignment as SavedViewFilters["assignmentFilter"],
      sortBy: sortByValue,
      pageSize: pageSizeNum as PageSize,
      // Lot 1.44 — Période rétrocompat : valeur invalide ou absente → "all".
      dateRange: normalizeDateRange(fo.dateRange),
      // Lot 1.45 — Secteur/Pays rétrocompat : valeur invalide/absente/vide → "all".
      sectorFilter: normalizeStringFilter(fo.sectorFilter),
      countryFilter: normalizeStringFilter(fo.countryFilter),
      // Lot 1.46 — Taille flotte / Pack rétrocompat : valeur invalide/absente → "all".
      fleetSizeFilter: normalizeFleetSize(fo.fleetSizeFilter),
      packFilter: normalizeStringFilter(fo.packFilter),
      // Lot 1.47 — Activité CRM rétrocompat : valeur invalide/absente → "all".
      crmActivityFilter: coerceCrmActivity(fo.crmActivityFilter),
    };
    const createdAt =
      typeof r.createdAt === "string" && !Number.isNaN(Date.parse(r.createdAt))
        ? r.createdAt
        : new Date().toISOString();
    return {
      name: name.slice(0, SAVED_VIEW_NAME_MAX),
      filters,
      createdAt,
    };
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        toast.error("Fichier JSON invalide.");
        return;
      }
      if (!parsed || typeof parsed !== "object") {
        toast.error("Format de fichier non reconnu.");
        return;
      }
      const p = parsed as Record<string, unknown>;
      if (p.kind !== SAVED_VIEWS_EXPORT_KIND) {
        toast.error("Ce fichier n'est pas un export de vues IFMS.");
        return;
      }
      if (p.version !== SAVED_VIEWS_EXPORT_VERSION) {
        toast.error("Version de fichier non supportée.");
        return;
      }
      if (!Array.isArray(p.views)) {
        toast.error("Format de fichier invalide (vues manquantes).");
        return;
      }
      const sanitized: Array<{
        name: string;
        filters: SavedViewFilters;
        createdAt: string;
      }> = [];
      for (const raw of p.views) {
        const v = sanitizeImportedView(raw);
        if (v) sanitized.push(v);
      }
      if (sanitized.length === 0) {
        toast.error("Aucune vue valide dans le fichier.");
        return;
      }
      const remaining = SAVED_VIEWS_MAX - savedViews.length;
      if (sanitized.length > remaining) {
        toast.error(
          `Import impossible : la limite de ${SAVED_VIEWS_MAX} vues serait dépassée (${savedViews.length} existantes + ${sanitized.length} à importer).`,
        );
        return;
      }
      const existingLower = new Set(
        savedViews.map((v) => v.name.trim().toLocaleLowerCase()),
      );
      const newViews: SavedView[] = sanitized.map((v) => {
        const finalName = buildImportedName(v.name, existingLower);
        existingLower.add(finalName.toLocaleLowerCase());
        const newId =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `view-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        return {
          id: newId,
          name: finalName,
          createdAt: v.createdAt,
          filters: { ...v.filters },
        };
      });
      setSavedViews((prev) => [...prev, ...newViews]);
      setViewsOrder((prev) => [...prev, ...newViews.map((v) => v.id)]);
      // Volontairement : defaultViewId local NON modifié, vue active NON modifiée.
      toast.success(`${newViews.length} vue(s) importée(s).`);
    } catch {
      toast.error("Échec de l'import.");
    }
  };

  // ============================================================================
  // Lot 1.35 — Partage d'une vue par lien (fragment d'URL, lecture seule).
  // Format du payload (base64url(JSON)) :
  //   { kind: "ifms.prospects.sharedView", version: 1, name, filters }
  // Aucune donnée prospect, email, note, soumission, annotation, user.id ou token.
  // ============================================================================
  const SHARED_VIEW_KIND = "ifms.prospects.sharedView";
  const SHARED_VIEW_VERSION = 1;
  const SHARED_PAYLOAD_MAX = 2000;
  const SHARED_HASH_PREFIX = "sharedView=";

  // base64url encode/decode 100 % côté client, sans dépendance.
  const encodeBase64Url = (json: string): string => {
    // btoa ne supporte que du latin-1 ; on passe par encodeURIComponent pour gérer l'UTF-8.
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_");
  };
  const decodeBase64Url = (s: string): string => {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    return decodeURIComponent(escape(atob(b64)));
  };

  // Nettoyage du hash sans rechargement ni navigation React Router.
  const clearShareHash = () => {
    try {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    } catch {
      /* silencieux */
    }
  };

  // Suffixe (partagée), (partagée 2), … réservé aux imports par lien.
  const buildSharedName = (
    sourceName: string,
    existingLower: Set<string>,
  ): string => {
    const baseSource = (sourceName || "").trim() || "Vue partagée";
    const max = SAVED_VIEW_NAME_MAX;
    const truncBase = baseSource.slice(0, max);
    if (!existingLower.has(truncBase.toLocaleLowerCase())) {
      return truncBase;
    }
    const buildCandidate = (suffix: string): string => {
      const room = max - (suffix.length + 1);
      const truncated =
        baseSource.length > room && room > 0
          ? baseSource.slice(0, room).trimEnd()
          : baseSource.slice(0, Math.max(0, room));
      const candidate = `${truncated} ${suffix}`.trim();
      return candidate.length > 0 ? candidate.slice(0, max) : suffix.slice(0, max);
    };
    let suffix = "(partagée)";
    let candidate = buildCandidate(suffix);
    let i = 2;
    while (existingLower.has(candidate.toLocaleLowerCase())) {
      suffix = `(partagée ${i})`;
      candidate = buildCandidate(suffix);
      i += 1;
      if (i > SAVED_VIEWS_MAX + 50) break;
    }
    return candidate;
  };

  // Action ⋯ → "Copier le lien de partage" sur une vue enregistrée.
  const handleCopyShareLink = async (v: SavedView) => {
    try {
      const payload = {
        kind: SHARED_VIEW_KIND,
        version: SHARED_VIEW_VERSION,
        name: v.name.trim().slice(0, SAVED_VIEW_NAME_MAX),
        filters: { ...v.filters },
      };
      const json = JSON.stringify(payload);
      const encoded = encodeBase64Url(json);
      if (encoded.length > SHARED_PAYLOAD_MAX) {
        toast.error(
          "Vue trop volumineuse pour être partagée par lien. Utilisez l'export JSON.",
        );
        return;
      }
      const url = `${window.location.origin}/admin#${SHARED_HASH_PREFIX}${encoded}`;
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        toast.error("Presse-papiers indisponible. Copie impossible dans ce navigateur.");
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié");
    } catch {
      toast.error("Échec de la génération du lien.");
    }
  };

  // État de la bannière : null tant qu'aucun lien valide n'est détecté.
  const [sharedCandidate, setSharedCandidate] = useState<
    | { name: string; filters: SavedViewFilters }
    | null
  >(null);
  const [sharedError, setSharedError] = useState(false);

  // Détection au montage uniquement. Aucune application automatique.
  useEffect(() => {
    try {
      const hash = window.location.hash || "";
      const stripped = hash.startsWith("#") ? hash.slice(1) : hash;
      if (!stripped.startsWith(SHARED_HASH_PREFIX)) return;
      const encoded = stripped.slice(SHARED_HASH_PREFIX.length);
      if (!encoded) {
        clearShareHash();
        return;
      }
      let json: string;
      try {
        json = decodeBase64Url(encoded);
      } catch {
        setSharedError(true);
        clearShareHash();
        return;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(json);
      } catch {
        setSharedError(true);
        clearShareHash();
        return;
      }
      if (!parsed || typeof parsed !== "object") {
        setSharedError(true);
        clearShareHash();
        return;
      }
      const p = parsed as Record<string, unknown>;
      if (p.kind !== SHARED_VIEW_KIND || p.version !== SHARED_VIEW_VERSION) {
        setSharedError(true);
        clearShareHash();
        return;
      }
      const sanitized = sanitizeImportedView({
        name: p.name,
        filters: p.filters,
      });
      if (!sanitized) {
        setSharedError(true);
        clearShareHash();
        return;
      }
      setSharedCandidate({ name: sanitized.name, filters: sanitized.filters });
    } catch {
      setSharedError(true);
      clearShareHash();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Action Aperçu : applique temporairement les filtres, sans créer de vue.
  const handleSharedPreview = () => {
    if (!sharedCandidate) return;
    const f = sharedCandidate.filters;
    setSearch("");
    setDebouncedSearch("");
    if (VALID_SOURCE.has(f.sourceFilter)) setSourceFilter(f.sourceFilter);
    setStatusFilter(typeof f.statusFilter === "string" ? f.statusFilter : "all");
    if (VALID_CRM_FILTER.has(f.crmFilter)) setCrmFilter(f.crmFilter);
    if (VALID_ASSIGNMENT.has(f.assignmentFilter)) setAssignmentFilter(f.assignmentFilter);
    if (VALID_SORT_BY.includes(f.sortBy)) setSortBy(f.sortBy);
    if ((PAGE_SIZE_OPTIONS as readonly number[]).includes(f.pageSize)) setPageSize(f.pageSize);
    // Lot 1.44 — Application période depuis vue partagée (sanitize a déjà normalisé).
    setDateRange(normalizeDateRange((f as Partial<SavedViewFilters>).dateRange));
    // Lot 1.45 — Application Secteur/Pays depuis vue partagée (sanitize a déjà normalisé).
    setSectorFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).sectorFilter));
    setCountryFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).countryFilter));
    // Lot 1.46 — Application Taille flotte / Pack depuis vue partagée (sanitize a déjà normalisé).
    setFleetSizeFilter(normalizeFleetSize((f as Partial<SavedViewFilters>).fleetSizeFilter));
    setPackFilter(normalizeStringFilter((f as Partial<SavedViewFilters>).packFilter));
    // Lot 1.47 — Application Activité CRM depuis vue partagée (sanitize a déjà normalisé).
    setCrmActivityFilter(coerceCrmActivity((f as Partial<SavedViewFilters>).crmActivityFilter));
    setCurrentPage(1);
    toast.success(`Aperçu de la vue partagée : « ${sharedCandidate.name} »`);
    setSharedCandidate(null);
    clearShareHash();
  };

  // Action Importer : crée une vue locale, suffixe (partagée) en cas de collision.
  const handleSharedImport = () => {
    if (!sharedCandidate) return;
    if (savedViews.length >= SAVED_VIEWS_MAX) {
      toast.error(`Limite atteinte : ${SAVED_VIEWS_MAX} vues maximum.`);
      return;
    }
    const existingLower = new Set(
      savedViews.map((v) => v.name.trim().toLocaleLowerCase()),
    );
    const finalName = buildSharedName(sharedCandidate.name, existingLower);
    const newId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `view-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const newView: SavedView = {
      id: newId,
      name: finalName,
      createdAt: new Date().toISOString(),
      filters: { ...sharedCandidate.filters },
    };
    setSavedViews((prev) => [...prev, newView]);
    setViewsOrder((prev) => [...prev.filter((id) => id !== newId), newId]);
    // search/debouncedSearch volontairement non modifiés.
    // defaultViewId local non modifié. Vue NON activée automatiquement.
    toast.success(`Vue partagée importée : « ${finalName} »`);
    setSharedCandidate(null);
    clearShareHash();
  };

  // Action Ignorer : aucun changement d'état, hash nettoyé.
  const handleSharedIgnore = () => {
    setSharedCandidate(null);
    clearShareHash();
  };

  const handleSharedErrorDismiss = () => {
    setSharedError(false);
  };


  // Debounce recherche
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      // Chargement incrémental par lots de BATCH_SIZE jusqu'au plafond MAX_PROSPECTS
      // ou jusqu'à recevoir un lot incomplet (= fin du dataset).
      // La vue n'est pas dans les types générés : cast ciblé sur .from().
      const client = supabase as unknown as {
        from: (table: string) => {
          select: (cols: string) => {
            order: (
              col: string,
              opts: { ascending: boolean }
            ) => {
              range: (
                from: number,
                to: number
              ) => Promise<{ data: ProspectRow[] | null; error: { message: string } | null }>;
            };
          };
        };
      };

      const accumulated: ProspectRow[] = [];
      let offset = 0;
      let reachedCap = false;
      let hadError = false;

      while (offset < MAX_PROSPECTS) {
        const remaining = MAX_PROSPECTS - offset;
        const size = Math.min(BATCH_SIZE, remaining);
        const { data, error } = await client
          .from("prospects_unified")
          .select(
            "prospect_key, id, source, created_at, first_name, last_name, full_name, email, phone, company, sector, country, fleet_size, selected_pack, topic, status"
          )
          .order("created_at", { ascending: false })
          .range(offset, offset + size - 1);

        if (!mounted) return;

        if (error) {
          console.error("[ProspectsPanel] prospects_unified error:", error.message);
          hadError = true;
          break;
        }

        const batch = (data ?? []) as ProspectRow[];
        accumulated.push(...batch);

        // Lot incomplet = fin du dataset
        if (batch.length < size) break;

        offset += batch.length;

        // Plafond atteint exactement
        if (accumulated.length >= MAX_PROSPECTS) {
          reachedCap = true;
          break;
        }
      }

      if (!mounted) return;
      if (hadError && accumulated.length === 0) {
        setError(GENERIC_ERROR);
      } else {
        setRows(accumulated);
        setCapReached(reachedCap);
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Statuts distincts présents dans le jeu de données
  const statuses = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => {
      if (r.status) s.add(r.status);
    });
    return Array.from(s).sort();
  }, [rows]);

  // Lot 1.45 — Listes dynamiques Secteur et Pays dérivées de `rows`.
  // - On ignore null / "" / whitespace.
  // - Comparaison/dédoublonnage strict sur la valeur source trimée (pas de
  //   normalisation casse/accents).
  // - Tri alphabétique via localeCompare avec sensitivity "base" (UX uniquement,
  //   ne change pas la comparaison de filtre).
  const sectors = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) {
      if (typeof r.sector === "string") {
        const t = r.sector.trim();
        if (t) s.add(t);
      }
    }
    return Array.from(s).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );
  }, [rows]);

  const countries = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) {
      if (typeof r.country === "string") {
        const t = r.country.trim();
        if (t) s.add(t);
      }
    }
    return Array.from(s).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );
  }, [rows]);

  // Lot 1.46 — Liste dynamique des packs présents dans `rows`.
  // Mêmes règles que Secteur/Pays : null/""/whitespace ignorés, dédoublonnage
  // sur valeur source trimée, tri localeCompare sensitivity "base".
  const packs = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) {
      if (typeof r.selected_pack === "string") {
        const t = r.selected_pack.trim();
        if (t) s.add(t);
      }
    }
    return Array.from(s).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );
  }, [rows]);

  const filtered = useMemo(() => {
    const myId = user?.id ?? null;
    // Lot 1.44 — Bornes de période (null si "all" ; pas de filtrage temporel).
    const bounds = computeDateRangeBounds(dateRange, new Date());
    // Lot 1.47 — `Date.now()` capturé une seule fois par recalcul du useMemo.
    const nowMs = Date.now();
    return rows.filter((r) => {
      if (sourceFilter !== "all" && r.source !== sourceFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (crmFilter !== "all") {
        const ann = annotations.get(r.prospect_key);
        if (crmFilter === "none") {
          if (ann) return false;
        } else {
          if (!ann || ann.crm_status !== crmFilter) return false;
        }
      }
      if (assignmentFilter !== "all") {
        const ann = annotations.get(r.prospect_key);
        if (assignmentFilter === "mine") {
          if (!myId) return false;
          if (!ann || ann.assigned_to !== myId) return false;
        } else if (assignmentFilter === "unassigned") {
          if (ann && ann.assigned_to) return false;
        }
      }
      // Lot 1.44 — Filtre période. Lorsqu'un filtre est actif, les lignes avec
      // created_at invalide/null sont exclues. Si "all", aucune exclusion.
      if (bounds) {
        const t = r.created_at ? Date.parse(r.created_at) : NaN;
        if (Number.isNaN(t)) return false;
        if (t < bounds.from || t > bounds.to) return false;
      }
      // Lot 1.45 — Filtres Secteur/Pays (comparaison stricte sur valeur source trimée).
      if (sectorFilter !== "all") {
        const v = typeof r.sector === "string" ? r.sector.trim() : "";
        if (v !== sectorFilter) return false;
      }
      if (countryFilter !== "all") {
        const v = typeof r.country === "string" ? r.country.trim() : "";
        if (v !== countryFilter) return false;
      }
      // Lot 1.46 — Filtre Taille de flotte (bucket actif exclut les valeurs invalides/non renseignées).
      if (fleetSizeFilter !== "all") {
        const n = coerceFleetSize(r.fleet_size);
        if (!fleetSizeMatches(n, fleetSizeFilter)) return false;
      }
      // Lot 1.46 — Filtre Pack (comparaison stricte sur valeur source trimée).
      if (packFilter !== "all") {
        const v = typeof r.selected_pack === "string" ? r.selected_pack.trim() : "";
        if (v !== packFilter) return false;
      }
      // Lot 1.47 — Filtre Activité CRM (seuils glissants en heures).
      if (crmActivityFilter !== "all") {
        const cls = classifyCrmActivity(r.prospect_key, annotations, nowMs);
        switch (crmActivityFilter) {
          case "touched_7d":
            if (cls !== "fresh_7d") return false;
            break;
          case "touched_30d":
            if (cls !== "fresh_7d" && cls !== "fresh_30d") return false;
            break;
          case "never_touched":
            if (cls !== "never") return false;
            break;
          case "stale_30d":
            if (cls !== "stale_30d") return false;
            break;
        }
      }
      if (debouncedSearch) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.company ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [rows, sourceFilter, statusFilter, crmFilter, assignmentFilter, dateRange, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter, debouncedSearch, annotations, user?.id]);

  // Lot 1.24 — Compteurs par statut CRM (calcul côté client uniquement).
  // Applique tous les filtres actifs SAUF crmFilter, pour refléter la volumétrie
  // disponible si l'utilisateur change la valeur du filtre CRM.
  const crmCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0, none: 0 };
    CRM_STATUS_VALUES.forEach((v) => {
      counts[v] = 0;
    });
    const myId = user?.id ?? null;
    const nowMs = Date.now();
    for (const r of rows) {
      if (sourceFilter !== "all" && r.source !== sourceFilter) continue;
      if (statusFilter !== "all" && r.status !== statusFilter) continue;
      const ann = annotations.get(r.prospect_key);
      if (assignmentFilter !== "all") {
        if (assignmentFilter === "mine") {
          if (!myId) continue;
          if (!ann || ann.assigned_to !== myId) continue;
        } else if (assignmentFilter === "unassigned") {
          if (ann && ann.assigned_to) continue;
        }
      }
      // Lot 1.45 — Secteur/Pays cumulatifs (axe non compté ici).
      if (sectorFilter !== "all") {
        const v = typeof r.sector === "string" ? r.sector.trim() : "";
        if (v !== sectorFilter) continue;
      }
      if (countryFilter !== "all") {
        const v = typeof r.country === "string" ? r.country.trim() : "";
        if (v !== countryFilter) continue;
      }
      // Lot 1.46 — Taille flotte / Pack cumulatifs.
      if (fleetSizeFilter !== "all") {
        const n = coerceFleetSize(r.fleet_size);
        if (!fleetSizeMatches(n, fleetSizeFilter)) continue;
      }
      if (packFilter !== "all") {
        const v = typeof r.selected_pack === "string" ? r.selected_pack.trim() : "";
        if (v !== packFilter) continue;
      }
      // Lot 1.47 — Activité CRM cumulative.
      if (crmActivityFilter !== "all") {
        const cls = classifyCrmActivity(r.prospect_key, annotations, nowMs);
        if (crmActivityFilter === "touched_7d" && cls !== "fresh_7d") continue;
        if (crmActivityFilter === "touched_30d" && cls !== "fresh_7d" && cls !== "fresh_30d") continue;
        if (crmActivityFilter === "never_touched" && cls !== "never") continue;
        if (crmActivityFilter === "stale_30d" && cls !== "stale_30d") continue;
      }
      if (debouncedSearch) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.company ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) continue;
      }
      counts.all += 1;
      if (!ann || !ann.crm_status) {
        counts.none += 1;
      } else if (counts[ann.crm_status] !== undefined) {
        counts[ann.crm_status] += 1;
      }
    }
    return counts;
  }, [rows, sourceFilter, statusFilter, assignmentFilter, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter, debouncedSearch, annotations, user?.id]);

  // Lot 1.25 — Compteurs par source (calcul côté client uniquement).
  // Applique tous les filtres actifs SAUF sourceFilter, pour refléter la volumétrie
  // disponible si l'utilisateur change la valeur du filtre Source.
  const sourceCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0, contact: 0, audit: 0, demo: 0 };
    const myId = user?.id ?? null;
    const nowMs = Date.now();
    for (const r of rows) {
      if (statusFilter !== "all" && r.status !== statusFilter) continue;
      const ann = annotations.get(r.prospect_key);
      if (crmFilter !== "all") {
        if (crmFilter === "none") {
          if (ann) continue;
        } else {
          if (!ann || ann.crm_status !== crmFilter) continue;
        }
      }
      if (assignmentFilter !== "all") {
        if (assignmentFilter === "mine") {
          if (!myId) continue;
          if (!ann || ann.assigned_to !== myId) continue;
        } else if (assignmentFilter === "unassigned") {
          if (ann && ann.assigned_to) continue;
        }
      }
      // Lot 1.45 — Secteur/Pays cumulatifs.
      if (sectorFilter !== "all") {
        const v = typeof r.sector === "string" ? r.sector.trim() : "";
        if (v !== sectorFilter) continue;
      }
      if (countryFilter !== "all") {
        const v = typeof r.country === "string" ? r.country.trim() : "";
        if (v !== countryFilter) continue;
      }
      // Lot 1.46 — Taille flotte / Pack cumulatifs.
      if (fleetSizeFilter !== "all") {
        const n = coerceFleetSize(r.fleet_size);
        if (!fleetSizeMatches(n, fleetSizeFilter)) continue;
      }
      if (packFilter !== "all") {
        const v = typeof r.selected_pack === "string" ? r.selected_pack.trim() : "";
        if (v !== packFilter) continue;
      }
      if (debouncedSearch) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.company ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) continue;
      }
      counts.all += 1;
      if (counts[r.source] !== undefined) {
        counts[r.source] += 1;
      }
    }
    return counts;
  }, [rows, statusFilter, crmFilter, assignmentFilter, sectorFilter, countryFilter, fleetSizeFilter, packFilter, debouncedSearch, annotations, user?.id]);

  // Lot 1.26 — Compteurs par statut source (calcul côté client uniquement).
  // Applique tous les filtres actifs SAUF statusFilter, pour refléter la volumétrie
  // disponible si l'utilisateur change la valeur du filtre Statut source.
  // Les statuts inconnus (absents de STATUS_LABEL) sont comptabilisés avec leur valeur brute.
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    const myId = user?.id ?? null;
    const nowMs = Date.now();
    for (const r of rows) {
      if (sourceFilter !== "all" && r.source !== sourceFilter) continue;
      const ann = annotations.get(r.prospect_key);
      if (crmFilter !== "all") {
        if (crmFilter === "none") {
          if (ann) continue;
        } else {
          if (!ann || ann.crm_status !== crmFilter) continue;
        }
      }
      if (assignmentFilter !== "all") {
        if (assignmentFilter === "mine") {
          if (!myId) continue;
          if (!ann || ann.assigned_to !== myId) continue;
        } else if (assignmentFilter === "unassigned") {
          if (ann && ann.assigned_to) continue;
        }
      }
      // Lot 1.45 — Secteur/Pays cumulatifs.
      if (sectorFilter !== "all") {
        const v = typeof r.sector === "string" ? r.sector.trim() : "";
        if (v !== sectorFilter) continue;
      }
      if (countryFilter !== "all") {
        const v = typeof r.country === "string" ? r.country.trim() : "";
        if (v !== countryFilter) continue;
      }
      // Lot 1.46 — Taille flotte / Pack cumulatifs.
      if (fleetSizeFilter !== "all") {
        const n = coerceFleetSize(r.fleet_size);
        if (!fleetSizeMatches(n, fleetSizeFilter)) continue;
      }
      if (packFilter !== "all") {
        const v = typeof r.selected_pack === "string" ? r.selected_pack.trim() : "";
        if (v !== packFilter) continue;
      }
      // Lot 1.47 — Activité CRM cumulative.
      if (crmActivityFilter !== "all") {
        const cls = classifyCrmActivity(r.prospect_key, annotations, nowMs);
        switch (crmActivityFilter) {
          case "touched_7d":
            if (cls !== "fresh_7d") continue;
            break;
          case "touched_30d":
            if (cls !== "fresh_7d" && cls !== "fresh_30d") continue;
            break;
          case "never_touched":
            if (cls !== "never") continue;
            break;
          case "stale_30d":
            if (cls !== "stale_30d") continue;
            break;
        }
      }
      if (debouncedSearch) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.company ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) continue;
      }
      counts.all += 1;
      if (r.status) {
        counts[r.status] = (counts[r.status] ?? 0) + 1;
      }
    }
    return counts;
  }, [rows, sourceFilter, crmFilter, assignmentFilter, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter, debouncedSearch, annotations, user?.id]);

  // Lot 1.27 — Compteurs par assignation (calcul côté client uniquement).
  // Applique tous les filtres actifs SAUF assignmentFilter.
  // mine = annotation.assigned_to === user.id ; 0 si user absent.
  // unassigned = pas d'annotation OU assigned_to nul/vide.
  const assignmentCounts = useMemo(() => {
    const counts = { all: 0, mine: 0, unassigned: 0 };
    const myId = user?.id ?? null;
    const nowMs = Date.now();
    for (const r of rows) {
      if (sourceFilter !== "all" && r.source !== sourceFilter) continue;
      if (statusFilter !== "all" && r.status !== statusFilter) continue;
      const ann = annotations.get(r.prospect_key);
      if (crmFilter !== "all") {
        if (crmFilter === "none") {
          if (ann) continue;
        } else {
          if (!ann || ann.crm_status !== crmFilter) continue;
        }
      }
      // Lot 1.45 — Secteur/Pays cumulatifs.
      if (sectorFilter !== "all") {
        const v = typeof r.sector === "string" ? r.sector.trim() : "";
        if (v !== sectorFilter) continue;
      }
      if (countryFilter !== "all") {
        const v = typeof r.country === "string" ? r.country.trim() : "";
        if (v !== countryFilter) continue;
      }
      // Lot 1.46 — Taille flotte / Pack cumulatifs.
      if (fleetSizeFilter !== "all") {
        const n = coerceFleetSize(r.fleet_size);
        if (!fleetSizeMatches(n, fleetSizeFilter)) continue;
      }
      if (packFilter !== "all") {
        const v = typeof r.selected_pack === "string" ? r.selected_pack.trim() : "";
        if (v !== packFilter) continue;
      }
      // Lot 1.47 — Activité CRM cumulative.
      if (crmActivityFilter !== "all") {
        const cls = classifyCrmActivity(r.prospect_key, annotations, nowMs);
        switch (crmActivityFilter) {
          case "touched_7d":
            if (cls !== "fresh_7d") continue;
            break;
          case "touched_30d":
            if (cls !== "fresh_7d" && cls !== "fresh_30d") continue;
            break;
          case "never_touched":
            if (cls !== "never") continue;
            break;
          case "stale_30d":
            if (cls !== "stale_30d") continue;
            break;
        }
      }
      if (debouncedSearch) {
        const hay = `${r.full_name ?? ""} ${r.email ?? ""} ${r.company ?? ""}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) continue;
      }
      counts.all += 1;
      const assignedTo = ann?.assigned_to;
      if (!assignedTo) {
        counts.unassigned += 1;
      } else if (myId && assignedTo === myId) {
        counts.mine += 1;
      }
    }
    return counts;
  }, [rows, sourceFilter, statusFilter, crmFilter, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter, debouncedSearch, annotations, user?.id]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    // Lot 1.66 — Tri secondaire stable
    // Fallbacks chaînés : créé_at desc (sauf tris date) → prospect_key asc.
    const cmpCreatedDesc = (a: typeof arr[number], b: typeof arr[number]) =>
      (b.created_at ?? "").localeCompare(a.created_at ?? "");
    const cmpKeyAsc = (a: typeof arr[number], b: typeof arr[number]) =>
      (a.prospect_key ?? "").localeCompare(b.prospect_key ?? "");
    switch (sortBy) {
      case "created_asc":
        arr.sort((a, b) => {
          const av = a.created_at ?? "";
          const bv = b.created_at ?? "";
          if (av && bv) {
            const c = av.localeCompare(bv);
            if (c !== 0) return c;
          } else if (!av && bv) return 1;
          else if (av && !bv) return -1;
          return cmpKeyAsc(a, b);
        });
        break;
      case "company_asc":
        arr.sort((a, b) => cmpStr(a.company, b.company) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "company_desc":
        arr.sort((a, b) => cmpStr(b.company, a.company) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "name_asc":
        arr.sort((a, b) => cmpStr(a.full_name, b.full_name) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "name_desc":
        arr.sort((a, b) => cmpStr(b.full_name, a.full_name) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "source_asc":
        arr.sort((a, b) => cmpStr(a.source, b.source) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "source_desc":
        arr.sort((a, b) => cmpStr(b.source, a.source) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "email_asc":
        arr.sort((a, b) => cmpStr(a.email, b.email) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "email_desc":
        arr.sort((a, b) => cmpStr(b.email, a.email) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "topic_asc":
        arr.sort((a, b) => cmpStr(a.topic, b.topic) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "topic_desc":
        arr.sort((a, b) => cmpStr(b.topic, a.topic) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "status_asc":
        arr.sort((a, b) => cmpStr(a.status, b.status) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "status_desc":
        arr.sort((a, b) => cmpStr(b.status, a.status) || cmpCreatedDesc(a, b) || cmpKeyAsc(a, b));
        break;
      case "crm_status":
        arr.sort((a, b) => {
          const aStatus = annotations.get(a.prospect_key)?.crm_status;
          const bStatus = annotations.get(b.prospect_key)?.crm_status;
          const ai = aStatus
            ? CRM_STATUS_SORT_ORDER[aStatus as keyof typeof CRM_STATUS_SORT_ORDER] ?? NULL_LAST
            : NULL_LAST;
          const bi = bStatus
            ? CRM_STATUS_SORT_ORDER[bStatus as keyof typeof CRM_STATUS_SORT_ORDER] ?? NULL_LAST
            : NULL_LAST;
          if (ai !== bi) return ai - bi;
          // Tri secondaire stable : plus récents d'abord
          return cmpCreatedDesc(a, b) || cmpKeyAsc(a, b);
        });
        break;
      case "crm_status_desc":
        arr.sort((a, b) => {
          const aStatus = annotations.get(a.prospect_key)?.crm_status;
          const bStatus = annotations.get(b.prospect_key)?.crm_status;
          const ai = aStatus
            ? CRM_STATUS_SORT_ORDER[aStatus as keyof typeof CRM_STATUS_SORT_ORDER] ?? NULL_LAST
            : NULL_LAST;
          const bi = bStatus
            ? CRM_STATUS_SORT_ORDER[bStatus as keyof typeof CRM_STATUS_SORT_ORDER] ?? NULL_LAST
            : NULL_LAST;
          if (ai !== bi) return bi - ai;
          return cmpCreatedDesc(a, b) || cmpKeyAsc(a, b);
        });
        break;
      case "crm_activity_desc":
      case "crm_activity_asc": {
        const desc = sortBy === "crm_activity_desc";
        arr.sort((a, b) => {
          const ar = annotations.get(a.prospect_key)?.updated_at;
          const br = annotations.get(b.prospect_key)?.updated_at;
          const at =
            typeof ar === "string" && ar ? Date.parse(ar) : Number.NaN;
          const bt =
            typeof br === "string" && br ? Date.parse(br) : Number.NaN;
          const aValid = !Number.isNaN(at);
          const bValid = !Number.isNaN(bt);
          // Sans activité exploitable → toujours en bas (asc et desc).
          if (!aValid && !bValid) return cmpKeyAsc(a, b);
          if (!aValid) return 1;
          if (!bValid) return -1;
          const primary = desc ? bt - at : at - bt;
          if (primary !== 0) return primary;
          return cmpCreatedDesc(a, b) || cmpKeyAsc(a, b);
        });
        break;
      }
      case "created_desc":
      default:
        arr.sort((a, b) => {
          const av = a.created_at ?? "";
          const bv = b.created_at ?? "";
          if (av && bv) {
            const c = bv.localeCompare(av);
            if (c !== 0) return c;
          } else if (!av && bv) return 1;
          else if (av && !bv) return -1;
          return cmpKeyAsc(a, b);
        });
        break;
    }
    return arr;
  }, [filtered, sortBy, annotations]);

  // Reset auto à la page 1 quand filtres/tri/recherche/taille de page changent
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, sourceFilter, statusFilter, crmFilter, assignmentFilter, sortBy, pageSize, dateRange, sectorFilter, countryFilter, fleetSizeFilter, packFilter, crmActivityFilter]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const paged = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, safePage, pageSize]);


  const handleSelect = (row: ProspectRow) => {
    setSelected(row);
    setSheetOpen(true);
  };

  // Lot 1.42 — Tri par clic sur en-tête de colonne. Réutilise strictement
  // setSortBy + l'union SortBy étendue, donc s'intègre nativement à la
  // signature dirty, à la persistance SavedView.filters.sortBy, à
  // « Mettre à jour la vue active », à « Réinitialiser », à l'application
  // d'une vue, à l'export/import JSON et au partage par lien. Le useEffect
  // existant ligne ~1697 remet déjà currentPage à 1 quand sortBy change.
  const handleColumnSort = (column: SortableColumn) => {
    const map = COLUMN_SORT_MAP[column];
    const current = sortByToColumn(sortBy);
    if (current && current.column === column) {
      // Même colonne : inverser le sens.
      setSortBy(current.direction === "asc" ? map.desc : map.asc);
      return;
    }
    // Nouvelle colonne : sens par défaut de la colonne.
    setSortBy(map.defaultDirection === "asc" ? map.asc : map.desc);
  };

  const currentSortColumn = sortByToColumn(sortBy);

  // Lot 1.43 — Colonnes CSV partagées entre l'export global et l'export sélection.
  // Aucune modification fonctionnelle de l'export global existant.
  const PROSPECTS_CSV_COLUMNS: CsvColumn<ProspectRow>[] = [
    { key: "prospect_key", header: "prospect_key" },
    { key: "source", header: "source" },
    { key: "created_at", header: "created_at" },
    { key: "full_name", header: "full_name" },
    { key: "email", header: "email" },
    { key: "phone", header: "phone" },
    { key: "company", header: "company" },
    { key: "sector", header: "sector" },
    { key: "country", header: "country" },
    { key: "fleet_size", header: "fleet_size" },
    { key: "selected_pack", header: "selected_pack" },
    { key: "topic", header: "topic" },
    { key: "status", header: "status" },
    // Lot 1.48 — Activité CRM (date ISO brute + âge lisible). Vide si pas
    // d'annotation ou updated_at invalide. Pas de "—" dans le CSV.
    {
      key: "crm_activity_date",
      header: "Activité CRM — date",
      format: (row) => {
        const raw = annotations.get(row.prospect_key)?.updated_at;
        return typeof raw === "string" && raw ? raw : "";
      },
    },
    {
      key: "crm_activity_age",
      header: "Activité CRM — âge",
      format: (row) => {
        const raw = annotations.get(row.prospect_key)?.updated_at;
        if (typeof raw !== "string" || !raw) return "";
        const ts = Date.parse(raw);
        if (Number.isNaN(ts)) return "";
        const ageMs = Date.now() - ts;
        if (ageMs < 0) return "aujourd'hui";
        const days = Math.floor(ageMs / 86_400_000);
        if (days === 0) return "aujourd'hui";
        if (days === 1) return "il y a 1 j";
        if (days < 30) return `il y a ${days} j`;
        return `il y a ${Math.floor(days / 30)} mois`;
      },
    },
  ];

  const handleExportCsv = () => {
    if (!canExport) return;
    if (loading || sorted.length === 0) return;

    try {
      const csv = buildCsv(sorted, PROSPECTS_CSV_COLUMNS);
      downloadCsv(timestampedCsvName("prospects_ifms"), csv);
      toast.success(
        `Export généré (${sorted.length} prospect${sorted.length > 1 ? "s" : ""})`,
      );
    } catch (e) {
      console.error("[ProspectsPanel] CSV export failed", e);
      toast.error("Échec de l'export CSV.");
    }
  };

  // Lot 1.43 — Sélection multiple de prospects (state local, non persisté).
  // Basée exclusivement sur prospect_key, jamais sur l'index de ligne.
  // Ne touche ni SavedView, ni la signature dirty, ni localStorage.
  const [selectedProspectKeys, setSelectedProspectKeys] = useState<Set<string>>(
    new Set(),
  );

  // Lot 1.49 — Compteurs de sélection.
  // - totalSelectedCount : tous les IDs sélectionnés en mémoire.
  // - exportableSelectedRows / exportableSelectedCount : IDs sélectionnés ET
  //   encore présents dans `sorted` (filtré/trié actuel).
  // - hiddenSelectedCount : sélectionnés mais hors filtre actuel.
  // Calculs inline O(n) — pas de useMemo dédié (cible : 0 nouveau useMemo).
  const totalSelectedCount = selectedProspectKeys.size;
  const exportableSelectedRows = sorted.filter((r) =>
    selectedProspectKeys.has(r.prospect_key),
  );
  const exportableSelectedCount = exportableSelectedRows.length;
  const hiddenSelectedCount = totalSelectedCount - exportableSelectedCount;
  // Lot 1.49 — Tous les résultats filtrés sont-ils déjà sélectionnés ?
  const allFilteredSelected =
    sorted.length > 0 &&
    sorted.every((r) => selectedProspectKeys.has(r.prospect_key));

  // États checkbox d'en-tête, scope = page courante (`paged`). Inchangé.
  const pageSelectedCount = paged.reduce(
    (n, r) => (selectedProspectKeys.has(r.prospect_key) ? n + 1 : n),
    0,
  );
  const headerCheckboxState: boolean | "indeterminate" =
    paged.length > 0 && pageSelectedCount === paged.length
      ? true
      : pageSelectedCount > 0
        ? "indeterminate"
        : false;

  const handleToggleRow = (key: string) => {
    setSelectedProspectKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleToggleAllPage = () => {
    setSelectedProspectKeys((prev) => {
      const next = new Set(prev);
      const allSelected =
        paged.length > 0 && paged.every((r) => next.has(r.prospect_key));
      if (allSelected) {
        for (const r of paged) next.delete(r.prospect_key);
      } else {
        for (const r of paged) next.add(r.prospect_key);
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedProspectKeys(new Set());
  };

  // Lot 1.49 — Sélectionne tous les prospect_key présents dans `sorted`
  // (dataset filtré/trié complet, pas seulement la page courante).
  // Conserve les IDs déjà sélectionnés hors filtre.
  const handleSelectAllFiltered = () => {
    setSelectedProspectKeys((prev) => {
      const next = new Set(prev);
      sorted.forEach((r) => next.add(r.prospect_key));
      return next;
    });
  };

  // Lot 1.49 — Retire de la sélection tous les IDs absents de `sorted`.
  const handleClearHiddenSelection = () => {
    const visibleKeys = new Set(sorted.map((r) => r.prospect_key));
    setSelectedProspectKeys((prev) => {
      const next = new Set<string>();
      prev.forEach((key) => {
        if (visibleKeys.has(key)) next.add(key);
      });
      return next;
    });
  };

  const handleExportSelectionCsv = () => {
    if (!canExport) return;
    if (exportableSelectedRows.length === 0) return;
    try {
      const csv = buildCsv(exportableSelectedRows, PROSPECTS_CSV_COLUMNS);
      const d = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const filename = `ifms-prospects-selection_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`;
      downloadCsv(filename, csv);
    } catch (e) {
      console.error("[ProspectsPanel] CSV selection export failed", e);
      toast.error("Échec de l'export de la sélection");
    }
  };

  // Lot 1.22 — Indicateur visuel des filtres actifs (UX uniquement, aucun appel réseau).
  const SOURCE_LABEL: Record<string, string> = {
    contact: "Contact",
    audit: "Audit",
    demo: "Démo",
  };
  const ASSIGNMENT_LABEL: Record<string, string> = {
    mine: "Assignés à moi",
    unassigned: "Non assignés",
  };
  const crmChipLabel = (v: string) => {
    if (v === "none") return "Sans suivi";
    return (CRM_STATUS_LABELS as Record<string, string>)[v] ?? v;
  };

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (debouncedSearch.trim() !== "") {
    // Lot 1.53 — Troncature visuelle à 30 caractères + … (la valeur stockée reste intacte).
    const rawSearch = debouncedSearch.trim();
    const displaySearch = rawSearch.length > 30 ? `${rawSearch.slice(0, 30)}…` : rawSearch;
    activeChips.push({
      key: "search",
      label: `Recherche : "${displaySearch}"`,
      clear: () => {
        setSearch("");
        setDebouncedSearch("");
        // Lot 1.55 — Suppression du chip Recherche → indicateur disparaît.
        setSearchWasRestored(false);
      },
    });
  }
  if (sourceFilter !== "all") {
    activeChips.push({
      key: "source",
      label: `Source : ${SOURCE_LABEL[sourceFilter] ?? sourceFilter}`,
      clear: () => setSourceFilter("all"),
    });
  }
  if (statusFilter !== "all") {
    activeChips.push({
      key: "status",
      label: `Statut : ${statusFilter}`,
      clear: () => setStatusFilter("all"),
    });
  }
  if (crmFilter !== "all") {
    activeChips.push({
      key: "crm",
      label: `CRM : ${crmChipLabel(crmFilter)}`,
      clear: () => setCrmFilter("all"),
    });
  }
  if (assignmentFilter !== "all") {
    activeChips.push({
      key: "assignment",
      label: `Assignation : ${ASSIGNMENT_LABEL[assignmentFilter] ?? assignmentFilter}`,
      clear: () => setAssignmentFilter("all"),
    });
  }
  // Lot 1.44 — Chip Période (compté comme filtre actif).
  if (dateRange !== "all") {
    activeChips.push({
      key: "dateRange",
      label: `Période : ${DATE_RANGE_LABELS[dateRange]}`,
      clear: () => setDateRange("all"),
    });
  }
  // Lot 1.45 — Chips Secteur et Pays (comptés comme filtres actifs).
  if (sectorFilter !== "all") {
    activeChips.push({
      key: "sector",
      label: `Secteur : ${sectorFilter}`,
      clear: () => setSectorFilter("all"),
    });
  }
  if (countryFilter !== "all") {
    activeChips.push({
      key: "country",
      label: `Pays : ${countryFilter}`,
      clear: () => setCountryFilter("all"),
    });
  }

  // Lot 1.46 — Chips Taille flotte / Pack (comptés comme filtres actifs).
  if (fleetSizeFilter !== "all") {
    activeChips.push({
      key: "fleetSize",
      label: `Taille flotte : ${FLEET_SIZE_LABELS[fleetSizeFilter]}`,
      clear: () => setFleetSizeFilter("all"),
    });
  }
  if (packFilter !== "all") {
    activeChips.push({
      key: "pack",
      label: `Pack : ${packFilter}`,
      clear: () => setPackFilter("all"),
    });
  }
  // Lot 1.47 — Chip Activité CRM (compté comme filtre actif).
  if (crmActivityFilter !== "all") {
    activeChips.push({
      key: "crmActivity",
      label: `Activité CRM : ${CRM_ACTIVITY_LABELS[crmActivityFilter]}`,
      clear: () => setCrmActivityFilter("all"),
    });
  }

  const handleResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    // Lot 1.55 — Reset filtres → indicateur disparaît.
    setSearchWasRestored(false);
    setSourceFilter("all");
    setStatusFilter("all");
    setCrmFilter("all");
    setAssignmentFilter("all");
    // Lot 1.44 — La réinitialisation globale remet aussi la période à "all".
    setDateRange("all");
    // Lot 1.45 — La réinitialisation globale remet aussi Secteur/Pays à "all".
    setSectorFilter("all");
    setCountryFilter("all");
    // Lot 1.46 — La réinitialisation globale remet aussi Taille flotte / Pack à "all".
    setFleetSizeFilter("all");
    setPackFilter("all");
    // Lot 1.47 — Réinitialisation de l'Activité CRM.
    setCrmActivityFilter("all");
  };


  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="w-5 h-5 text-primary" />
          <span>Prospects unifiés</span>
          {/* Lot 1.28-bis — Indicateur "N filtres actifs" (réutilise activeChips.length, masqué si 0 ou loading) */}
          {!loading && activeChips.length > 0 && (
            <Badge
              variant="secondary"
              className="text-xs font-normal"
              aria-live="polite"
            >
              {activeChips.length === 1
                ? "1 filtre actif"
                : `${activeChips.length} filtres actifs`}
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          Vue agrégée lecture seule des soumissions Contact, Audit et Démo.
          Première étape du futur CRM IFMS centralisé.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Lot 1.35 — Bannière "Vue partagée détectée" (non bloquante) */}
        {sharedCandidate && (
          <div
            role="status"
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-md border border-border bg-muted/40 px-3 py-2"
          >
            <div className="flex items-start gap-2 min-w-0">
              <Share2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="text-sm min-w-0">
                <span className="text-muted-foreground">Vue partagée détectée : </span>
                <span className="font-medium text-foreground break-words">
                  « {sharedCandidate.name} »
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button type="button" size="sm" variant="secondary" onClick={handleSharedPreview}>
                Aperçu
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSharedImport}
                disabled={savedViews.length >= SAVED_VIEWS_MAX}
                title={
                  savedViews.length >= SAVED_VIEWS_MAX
                    ? `Limite de ${SAVED_VIEWS_MAX} vues atteinte.`
                    : undefined
                }
              >
                Importer
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={handleSharedIgnore}>
                Ignorer
              </Button>
            </div>
          </div>
        )}
        {/* Lot 1.35 — Bannière d'erreur discrète si payload invalide */}
        {sharedError && !sharedCandidate && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2"
          >
            <div className="flex items-start gap-2 min-w-0">
              <Link2 aria-hidden="true" className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-foreground/80">
                Lien de vue partagée invalide ou corrompu.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleSharedErrorDismiss}
              aria-label="Ignorer"
            >
              <X aria-hidden="true" className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
        {/* Filtres */}
        <div className="flex flex-col md:flex-row md:flex-wrap gap-3">
          <div className="flex flex-col flex-1 gap-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                aria-label="Rechercher un prospect"
                placeholder="Rechercher (nom, email, entreprise)…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  // Lot 1.55 — Saisie manuelle → indicateur disparaît immédiatement.
                  setSearchWasRestored(false);
                }}
                onKeyDown={(e) => {
                  // Lot 1.57 — Raccourci clavier Échap pour effacer la recherche.
                  // N'agit que si le champ contient du texte ; sinon comportement natif préservé.
                  if (e.key === "Escape" && search.length > 0) {
                    e.preventDefault();
                    e.stopPropagation();
                    setSearch("");
                    setDebouncedSearch("");
                    setSearchWasRestored(false);
                  }
                }}
                className="pl-9 pr-9"
              />
              {/* Lot 1.56 — Bouton "Effacer la recherche".
                  Vide search + debouncedSearch et masque l'indicateur de restauration.
                  Ne touche pas à rememberSearch ; la suppression de la clé localStorage
                  est gérée naturellement par le useEffect du Lot 1.54. */}
              {search.length > 0 && (
                <button
                  type="button"
                  aria-label="Effacer la recherche"
                  title="Effacer la recherche (Échap)"
                  onClick={() => {
                    setSearch("");
                    setDebouncedSearch("");
                    setSearchWasRestored(false);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
            {/* Lot 1.55 — Indicateur visuel : recherche restaurée depuis la session précédente.
                Affiché uniquement si une restauration effective a eu lieu au montage. */}
            {searchWasRestored && (
              <div
                className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground"
                title="Recherche restaurée depuis votre dernière session"
              >
                <History aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Recherche restaurée</span>
              </div>
            )}
            {/* Lot 1.61 — Indicateur discret : la vue par défaut est actuellement active.
                Visible uniquement si activeViewId === defaultViewId et que la vue existe.
                Disparait dès que l'utilisateur applique une autre vue, détache la vue
                active, ou si la vue par défaut devient orpheline. */}
            {defaultViewId !== null && activeViewId === defaultViewId && activeView && (
              <div
                className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground"
                title="Vue par défaut appliquée automatiquement"
              >
                <Star aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Vue par défaut appliquée : {activeView.name}</span>
                {/* Lot 1.64 — Indicateur dirty inline. Rendu uniquement si la
                    vue par défaut active est dirty (isActiveViewDirty). Pure
                    UI conditionnelle de lecture : aucun setter, aucune logique
                    métier, calcul isActiveViewDirty déjà disponible. */}
                {isActiveViewDirty && (
                  <span aria-label="Vue modifiée localement">
                    {" · ● modifiée"}
                  </span>
                )}
                {/* Lot 1.63 — Détacher la vue active depuis l'indicateur Lot 1.61.
                    Réutilise strictement la logique de détachement existante
                    (setActiveViewId(null), identique au bouton de détachement
                    déjà présent ailleurs). N'affecte ni les filtres, ni le tri,
                    ni pageSize, ni currentPage, ni search/debouncedSearch, ni
                    savedViews, ni defaultViewId, ni viewsOrder, ni recentViewIds.
                    Hérite de la condition d'affichage de l'indicateur Lot 1.61. */}
                <button
                  type="button"
                  onClick={() => setActiveViewId(null)}
                  title="Détacher la vue active"
                  aria-label="Détacher la vue active"
                  className="inline-flex items-center justify-center rounded-sm hover:bg-muted transition-colors p-0.5 ml-0.5"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {/* Lot 1.54 — Opt-in mémorisation de la dernière recherche.
                Désactivé par défaut. Décoche : la clé dédiée est supprimée
                immédiatement, le champ courant n'est pas vidé. */}
            <div className="flex items-center gap-2 mt-1">
              <Checkbox
                id="prospects-remember-search"
                checked={rememberSearch}
                onCheckedChange={(v) => {
                  const checked = v === true;
                  setRememberSearch(checked);
                  // Lot 1.55 — Décochage → indicateur disparaît.
                  // Cochage en session → ne fait pas apparaître l'indicateur
                  // (searchWasRestored reste false : la recherche n'a pas été restaurée).
                  if (!checked) {
                    setSearchWasRestored(false);
                  }
                }}
              />
              <label
                htmlFor="prospects-remember-search"
                className="text-xs text-muted-foreground cursor-pointer select-none"
              >
                Mémoriser ma recherche
              </label>
            </div>
          </div>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="md:w-40" aria-label="Filtrer par source">
              {/* Lot 1.25 — Trigger affiche uniquement le libellé sélectionné, sans compteur. */}
              <SelectValue placeholder="Source">
                {sourceFilter === "all"
                  ? "Toutes sources"
                  : SOURCE_LABEL[sourceFilter] ?? sourceFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="inline-flex items-center gap-2">
                  <span>Toutes sources</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({sourceCounts.all})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="contact">
                <span className="inline-flex items-center gap-2">
                  <span>Contact</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({sourceCounts.contact ?? 0})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="audit">
                <span className="inline-flex items-center gap-2">
                  <span>Audit</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({sourceCounts.audit ?? 0})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="demo">
                <span className="inline-flex items-center gap-2">
                  <span>Démo</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({sourceCounts.demo ?? 0})</span>
                  )}
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
          {/* Lot 1.45 — Filtre par secteur (côté client uniquement, valeurs dérivées de rows). */}
          <Select value={sectorFilter} onValueChange={setSectorFilter}>
            <SelectTrigger className="md:w-44" aria-label="Filtrer par secteur">
              <SelectValue placeholder="Secteur">
                {sectorFilter === "all" ? "Tous secteurs" : sectorFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous secteurs</SelectItem>
              {sectors.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Lot 1.45 — Filtre par pays (côté client uniquement, valeurs dérivées de rows). */}
          <Select value={countryFilter} onValueChange={setCountryFilter}>
            <SelectTrigger className="md:w-44" aria-label="Filtrer par pays">
              <SelectValue placeholder="Pays">
                {countryFilter === "all" ? "Tous pays" : countryFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous pays</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Lot 1.46 — Filtre par taille de flotte (buckets statiques, côté client). */}
          <Select value={fleetSizeFilter} onValueChange={(v) => setFleetSizeFilter(v as FleetSizeBucket)}>
            <SelectTrigger className="md:w-44" aria-label="Filtrer par taille de flotte">
              <SelectValue placeholder="Taille flotte">
                {fleetSizeFilter === "all" ? "Toutes tailles" : FLEET_SIZE_LABELS[fleetSizeFilter]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes tailles</SelectItem>
              <SelectItem value="lt10">{FLEET_SIZE_LABELS.lt10}</SelectItem>
              <SelectItem value="10_49">{FLEET_SIZE_LABELS["10_49"]}</SelectItem>
              <SelectItem value="50_199">{FLEET_SIZE_LABELS["50_199"]}</SelectItem>
              <SelectItem value="200_plus">{FLEET_SIZE_LABELS["200_plus"]}</SelectItem>
            </SelectContent>
          </Select>
          {/* Lot 1.46 — Filtre par pack sélectionné (valeurs dérivées de rows). */}
          <Select value={packFilter} onValueChange={setPackFilter}>
            <SelectTrigger className="md:w-44" aria-label="Filtrer par pack sélectionné">
              <SelectValue placeholder="Pack">
                {packFilter === "all" ? "Tous packs" : packFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous packs</SelectItem>
              {packs.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="md:w-40" aria-label="Filtrer par statut">
              {/* Lot 1.26 — Trigger affiche uniquement le libellé sélectionné, sans compteur. */}
              <SelectValue placeholder="Statut">
                {statusFilter === "all" ? "Tous statuts" : statusFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="inline-flex items-center gap-2">
                  <span>Tous statuts</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({statusCounts.all})</span>
                  )}
                </span>
              </SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>
                  <span className="inline-flex items-center gap-2">
                    <span>{s}</span>
                    {!loading && (
                      <span className="text-xs text-muted-foreground">({statusCounts[s] ?? 0})</span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={crmFilter} onValueChange={setCrmFilter}>
            <SelectTrigger className="md:w-44" aria-label="Filtrer par statut CRM">
              {/* Lot 1.24 — Trigger affiche uniquement le libellé sélectionné, sans compteur. */}
              <SelectValue placeholder="Statut CRM">
                {crmFilter === "all"
                  ? "Tous (CRM)"
                  : crmFilter === "none"
                    ? "Sans suivi"
                    : (CRM_STATUS_LABELS as Record<string, string>)[crmFilter] ?? crmFilter}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="inline-flex items-center gap-2">
                  <span>Tous (CRM)</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({crmCounts.all})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="none">
                <span className="inline-flex items-center gap-2">
                  <span>Sans suivi</span>
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({crmCounts.none})</span>
                  )}
                </span>
              </SelectItem>
              {CRM_STATUS_VALUES.map((v) => (
                <SelectItem key={v} value={v}>
                  <span className="inline-flex items-center gap-2">
                    <span>{CRM_STATUS_LABELS[v]}</span>
                    {!loading && (
                      <span className="text-xs text-muted-foreground">({crmCounts[v] ?? 0})</span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Lot 1.47 — Filtre par activité CRM (côté client uniquement). */}
          <Select
            value={crmActivityFilter}
            onValueChange={(v) => setCrmActivityFilter(coerceCrmActivity(v))}
          >
            <SelectTrigger className="md:w-44" aria-label="Filtrer par activité CRM">
              <SelectValue placeholder="Activité CRM">
                {CRM_ACTIVITY_LABELS[crmActivityFilter]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {VALID_CRM_ACTIVITY.map((v) => (
                <SelectItem key={v} value={v}>
                  {CRM_ACTIVITY_LABELS[v]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={assignmentFilter}
            onValueChange={(v) => setAssignmentFilter(v as "all" | "mine" | "unassigned")}
          >
            <SelectTrigger className="md:w-44" aria-label="Filtrer par assignation">
              <SelectValue placeholder="Assignation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="inline-flex items-center gap-2">
                  Toutes assignations
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({assignmentCounts.all})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="mine">
                <span className="inline-flex items-center gap-2">
                  Assignés à moi
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({assignmentCounts.mine})</span>
                  )}
                </span>
              </SelectItem>
              <SelectItem value="unassigned">
                <span className="inline-flex items-center gap-2">
                  Non assignés
                  {!loading && (
                    <span className="text-xs text-muted-foreground">({assignmentCounts.unassigned})</span>
                  )}
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
          {/* Lot 1.44 — Filtre par période de création (côté client uniquement). */}
          <Select value={dateRange} onValueChange={(v) => setDateRange(normalizeDateRange(v))}>
            <SelectTrigger
              className="w-[180px]"
              aria-label="Filtrer par période de création"
            >
              <SelectValue placeholder="Période">
                {DATE_RANGE_LABELS[dateRange]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {VALID_DATE_RANGE.map((r) => (
                <SelectItem key={r} value={r}>
                  {DATE_RANGE_LABELS[r]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Lot 1.51 — Bouton de réinitialisation rapide des filtres actifs (UI uniquement). */}
          {/* Lot 1.52 — Indicateur visuel du nombre de filtres actifs (badge inline). */}
          {(() => {
            const activeFiltersCount =
              (debouncedSearch.trim() !== "" ? 1 : 0) +
              (sourceFilter !== "all" ? 1 : 0) +
              (statusFilter !== "all" ? 1 : 0) +
              (crmFilter !== "all" ? 1 : 0) +
              (assignmentFilter !== "all" ? 1 : 0) +
              (dateRange !== "all" ? 1 : 0) +
              (sectorFilter !== "all" ? 1 : 0) +
              (countryFilter !== "all" ? 1 : 0) +
              (fleetSizeFilter !== "all" ? 1 : 0) +
              (packFilter !== "all" ? 1 : 0) +
              (crmActivityFilter !== "all" ? 1 : 0);
            if (activeFiltersCount < 1) return null;
            const resetAriaLabel =
              activeFiltersCount === 1
                ? "Réinitialiser le filtre actif"
                : `Réinitialiser les ${activeFiltersCount} filtres actifs`;
            return (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                aria-label={resetAriaLabel}
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                  // Lot 1.55 — Reset filtres → indicateur disparaît.
                  setSearchWasRestored(false);
                  setSourceFilter("all");
                  setStatusFilter("all");
                  setCrmFilter("all");
                  setAssignmentFilter("all");
                  setDateRange("all");
                  setSectorFilter("all");
                  setCountryFilter("all");
                  setFleetSizeFilter("all");
                  setPackFilter("all");
                  setCrmActivityFilter("all");
                }}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center bg-secondary text-secondary-foreground text-xs font-semibold px-1.5 py-0.5 rounded-full mr-2"
                >
                  {activeFiltersCount}
                </span>
                <X aria-hidden="true" className="w-4 h-4 mr-2" />
                Réinitialiser les filtres
              </Button>
            );
          })()}
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
            <SelectTrigger className="md:w-48" aria-label="Trier les prospects">
              <SelectValue placeholder="Trier par" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Lot 1.68 — Bouton "Réinitialiser le tri" (visible uniquement si tri ≠ created_desc) */}
          {sortBy !== "created_desc" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSortBy("created_desc")}
              aria-label="Réinitialiser le tri"
              title="Réinitialiser le tri : plus récents d'abord"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
          {/* Lot 1.29 — Vues nommées (presets de filtres) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="md:w-auto w-full"
                aria-label="Vues de filtres enregistrées"
              >
                <Bookmark className="w-4 h-4 mr-2" />
                Vues
                {savedViews.length > 0 && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    ({savedViews.length}/{SAVED_VIEWS_MAX})
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              {/* Lot 1.39 — Section "Récentes" en tête du menu Vues.
                  Affichée uniquement si au moins une vue récente valide existe.
                  Items = simple application (mêmes setters que la liste complète),
                  pas de sous-menu ⋯, pas de Renommer/Dupliquer/Supprimer/⭐. */}
              {recentViews.length > 0 && (
                <>
                  <DropdownMenuLabel>Récentes</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {recentViews.map((v) => {
                    const active = activeViewId === v.id;
                    const isDefault = v.id === defaultViewId;
                    const dirty = active && isActiveViewDirty;
                    return (
                      <DropdownMenuItem
                        key={`recent-${v.id}`}
                        onSelect={(e) => {
                          e.preventDefault();
                          handleApplyView(v);
                        }}
                        className="flex items-center gap-2"
                      >
                        {active ? (
                          <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        ) : (
                          <span className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {isDefault && (
                          <Star
                            className="w-3.5 h-3.5 shrink-0 text-secondary fill-secondary"
                            aria-label="Vue par défaut"
                          />
                        )}
                        <span className="truncate flex-1">{v.name}</span>
                        {dirty && (
                          <span className="text-[10px] text-muted-foreground italic shrink-0">
                            ● modifiée
                          </span>
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuLabel>
                Vues enregistrées ({savedViews.length}/{SAVED_VIEWS_MAX})
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {savedViews.length === 0 ? (
                <div className="px-2 py-2 text-xs text-muted-foreground">
                  Aucune vue enregistrée
                </div>
              ) : (
                orderedSavedViews.map((v, idx) => {
                  const active = isViewActive(v);
                  const isDefault = v.id === defaultViewId;
                  const total = orderedSavedViews.length;
                  const isFirst = idx === 0;
                  const isLast = idx === total - 1;
                  return (
                    <DropdownMenuItem
                      key={v.id}
                      onSelect={(e) => {
                        e.preventDefault();
                        handleApplyView(v);
                      }}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 flex-1 min-w-0">
                        {active ? (
                          <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        ) : (
                          <span className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {/* Lot 1.31 — Indicateur ⭐ devant le nom de la vue par défaut. */}
                        {isDefault && (
                          <Star
                            className="w-3.5 h-3.5 shrink-0 text-secondary fill-secondary"
                            aria-label="Vue par défaut"
                          />
                        )}
                        <span className="truncate">{v.name}</span>
                        {/* Lot 1.36 — Badge discret affiché uniquement si la vue
                            est la vue active ET que ses filtres diffèrent de
                            la configuration courante. */}
                        {activeViewId === v.id && isActiveViewDirty && (
                          <span
                            className="text-[10px] text-muted-foreground shrink-0 inline-flex items-center gap-1"
                            aria-label="Vue modifiée"
                            title="Filtres modifiés depuis l'application de cette vue"
                          >
                            <span className="text-secondary leading-none">●</span>
                            modifiée
                          </span>
                        )}
                      </span>
                      {/* Lot 1.30/1.31/1.32 — Sous-menu « ⋯ » : Monter/Descendre + Défaut + Renommer + Supprimer. */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                            }}
                            aria-label={`Actions pour la vue ${v.name}`}
                            className="inline-flex items-center justify-center rounded-sm hover:bg-muted p-1"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          {/* Lot 1.32 — Monter / Descendre */}
                          <DropdownMenuItem
                            disabled={isFirst}
                            onSelect={(e) => {
                              e.preventDefault();
                              if (isFirst) return;
                              handleMoveView(v.id, "up");
                            }}
                          >
                            <ArrowUp className="w-3.5 h-3.5 mr-2" />
                            Monter
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={isLast}
                            onSelect={(e) => {
                              e.preventDefault();
                              if (isLast) return;
                              handleMoveView(v.id, "down");
                            }}
                          >
                            <ArrowDown className="w-3.5 h-3.5 mr-2" />
                            Descendre
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {isDefault ? (
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                handleClearDefaultView();
                              }}
                            >
                              <StarOff className="w-3.5 h-3.5 mr-2" />
                              Retirer par défaut
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                handleSetDefaultView(v);
                              }}
                            >
                              <Star className="w-3.5 h-3.5 mr-2" />
                              Définir par défaut
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              openRenameDialog(v);
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5 mr-2" />
                            Renommer
                          </DropdownMenuItem>
                          {/* Lot 1.33 — Dupliquer */}
                          <DropdownMenuItem
                            disabled={savedViews.length >= SAVED_VIEWS_MAX}
                            onSelect={(e) => {
                              e.preventDefault();
                              if (savedViews.length >= SAVED_VIEWS_MAX) {
                                toast.error("Limite de 10 vues atteinte.");
                                return;
                              }
                              handleDuplicateView(v);
                            }}
                          >
                            <Copy className="w-3.5 h-3.5 mr-2" />
                            Dupliquer
                          </DropdownMenuItem>
                          {/* Lot 1.35 — Copier le lien de partage */}
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              handleCopyShareLink(v);
                            }}
                          >
                            <Link2 className="w-3.5 h-3.5 mr-2" />
                            Copier le lien de partage
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              setViewToDelete(v);
                            }}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </DropdownMenuItem>
                  );
                })
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!hasSavableConfig || savedViews.length >= SAVED_VIEWS_MAX}
                onSelect={(e) => {
                  e.preventDefault();
                  openSaveDialog();
                }}
              >
                + Enregistrer la vue actuelle
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {/* Lot 1.34 — Menu ⋯ global discret : Export / Import des vues (JSON local) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Sauvegarde des vues (export / import)"
                title="Sauvegarde des vues"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Sauvegarde des vues</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {/* Lot 1.36 — Mettre à jour la vue active.
                  Désactivé si aucune vue active OU si elle n'est pas modifiée. */}
              <DropdownMenuItem
                disabled={!activeView || !isActiveViewDirty}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!activeView || !isActiveViewDirty) return;
                  setUpdateConfirmOpen(true);
                }}
                title={
                  !activeView || !isActiveViewDirty
                    ? "Aucune modification à enregistrer"
                    : undefined
                }
              >
                <Check className="w-3.5 h-3.5 mr-2" />
                Mettre à jour la vue active
              </DropdownMenuItem>
              {/* Lot 1.37 — Réinitialiser la vue active à son état enregistré.
                  Activé uniquement si une vue active existe ET qu'elle est dirty. */}
              <DropdownMenuItem
                disabled={!activeView || !isActiveViewDirty}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!activeView || !isActiveViewDirty) return;
                  handleResetActiveView();
                }}
                title={
                  !activeView || !isActiveViewDirty
                    ? "Aucune modification à réinitialiser"
                    : undefined
                }
              >
                <RotateCcw className="w-3.5 h-3.5 mr-2" />
                Réinitialiser la vue active
              </DropdownMenuItem>
              {/* Lot 1.40 — Définir la vue active comme vue par défaut.
                  Réutilise strictement handleSetDefaultView (toast et écriture
                  localStorage existants). Désactivé si aucune vue active ou si
                  la vue active est déjà la vue par défaut. */}
              <DropdownMenuItem
                disabled={!activeView || activeView.id === defaultViewId}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!activeView || activeView.id === defaultViewId) return;
                  handleSetDefaultView(activeView);
                }}
                title={
                  !activeView
                    ? "Aucune vue active"
                    : activeView.id === defaultViewId
                      ? "Cette vue est déjà la vue par défaut"
                      : undefined
                }
              >
                <Star className="w-3.5 h-3.5 mr-2" />
                Définir la vue active comme vue par défaut
              </DropdownMenuItem>
              {/* Lot 1.62 — Réinitialiser à la vue par défaut.
                  Réutilise strictement handleApplyView(defaultView). Aucun
                  setter de filtre/tri/pageSize/activeViewId/currentPage/
                  recentViewIds appelé directement : handleApplyView gère tout
                  (application des filtres, pagination, vues récentes, toast
                  éventuel). Item toujours visible ; désactivé si aucune vue
                  par défaut valide n'existe ou si la vue par défaut est déjà
                  active et non dirty. */}
              {(() => {
                const defaultView =
                  defaultViewId !== null
                    ? savedViews.find((v) => v.id === defaultViewId) ?? null
                    : null;
                const isDefaultActiveAndClean =
                  defaultView !== null &&
                  activeViewId === defaultView.id &&
                  !isActiveViewDirty;
                const canResetToDefault =
                  defaultView !== null && !isDefaultActiveAndClean;
                return (
                  <DropdownMenuItem
                    disabled={!canResetToDefault}
                    onSelect={(e) => {
                      e.preventDefault();
                      if (!canResetToDefault || !defaultView) return;
                      handleApplyView(defaultView);
                    }}
                    title={
                      defaultView === null
                        ? "Aucune vue par défaut définie"
                        : isDefaultActiveAndClean
                          ? "La vue par défaut est déjà active"
                          : "Réinitialiser les filtres, tri et pagination à la vue par défaut"
                    }
                  >
                    <Star className="w-3.5 h-3.5 mr-2" />
                    Réinitialiser à la vue par défaut
                  </DropdownMenuItem>
                );
              })()}
              {/* Lot 1.41 — Dupliquer la vue active depuis le menu global.
                  Réutilise strictement handleDuplicateView (génération d'id,
                  createdAt, nom unique « (copie) », insertion après la source
                  dans viewsOrder, toast existant). Duplique activeView.filters
                  enregistré, jamais les filtres dirty courants. Désactivé si
                  aucune vue active ou si la limite SAVED_VIEWS_MAX est atteinte. */}
              <DropdownMenuItem
                disabled={!activeView || savedViews.length >= SAVED_VIEWS_MAX}
                onSelect={(e) => {
                  e.preventDefault();
                  if (!activeView) return;
                  if (savedViews.length >= SAVED_VIEWS_MAX) return;
                  handleDuplicateView(activeView);
                }}
                title={
                  !activeView
                    ? "Aucune vue active"
                    : savedViews.length >= SAVED_VIEWS_MAX
                      ? `Limite de ${SAVED_VIEWS_MAX} vues atteinte`
                      : undefined
                }
              >
                <Copy className="w-3.5 h-3.5 mr-2" />
                Dupliquer la vue active
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={savedViews.length === 0}
                onSelect={(e) => {
                  e.preventDefault();
                  handleExportViews();
                }}
              >
                <FileDown className="w-3.5 h-3.5 mr-2" />
                Exporter les vues (.json)
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={savedViews.length >= SAVED_VIEWS_MAX}
                onSelect={(e) => {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }}
              >
                <Upload className="w-3.5 h-3.5 mr-2" />
                Importer des vues (.json)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                handleImportFile(file);
              }
              // Reset pour permettre la ré-importation du même fichier.
              e.target.value = "";
            }}
          />
          {canExport && (
            <Button
              type="button"
              variant="outline"
              onClick={handleExportCsv}
              disabled={loading || filtered.length === 0}
              className="md:w-auto w-full"
            >
              <Download aria-hidden="true" className="w-4 h-4 mr-2" />
              Exporter en CSV
            </Button>
          )}
        </div>

        {/* Zone Vue active — affichage indépendant, conservé selon sa logique existante. */}
        {activeView && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Lot 1.38 — Chip "Vue active" (NON compté comme filtre).
                Style distinct via tokens sémantiques (border-primary/40, bg-primary/5,
                text-primary). */}
            <Badge
              variant="outline"
              className="pl-2 pr-1 py-1 gap-1 font-normal border-primary/40 bg-primary/5 text-primary"
            >
              <Bookmark className="w-3 h-3" />
              <span>
                Vue : {activeView.name}
                {isActiveViewDirty && (
                  <span className="ml-1 text-muted-foreground italic">· ● modifiée</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setActiveViewId(null)}
                aria-label="Détacher la vue active"
                className="inline-flex items-center justify-center rounded-sm hover:bg-background/40 transition-colors p-0.5"
              >
                <X aria-hidden="true" className="w-3 h-3" />
              </button>
            </Badge>
          </div>
        )}

        {/* Lot 1.53 — Zone des chips de filtres actifs supprimables.
            Rendue uniquement si activeChips.length > 0 (indépendante de activeView). */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                aria-label={`Retirer le filtre ${chip.label}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2 py-1 text-xs text-foreground hover:bg-muted/80 transition-colors"
              >
                <span>{chip.label}</span>
                <X aria-hidden="true" className="w-3 h-3" />
              </button>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-7 px-2 text-xs"
            >
              <RotateCcw aria-hidden="true" className="w-3 h-3 mr-1" />
              Réinitialiser les filtres
            </Button>
          </div>
        )}

        <div aria-live="polite" aria-atomic="true" className="text-xs text-muted-foreground">
          {loading
            ? "Chargement…"
            : `${sorted.length} prospect${sorted.length > 1 ? "s" : ""} affiché${sorted.length > 1 ? "s" : ""} sur ${rows.length}`}
        </div>

        {!loading && capReached && (
          <div className="text-xs text-muted-foreground bg-muted/50 border border-border rounded-md px-3 py-2">
            Affichage limité aux 1000 prospects les plus récents. L'export CSV portera uniquement sur les prospects chargés.
          </div>
        )}

        {/* Lot 1.49 — Barre d'actions sélection multiple. Visible dès qu'au
            moins un prospect est sélectionné en mémoire (même si tous sont
            actuellement hors filtre), pour permettre nettoyage et lisibilité. */}
        {totalSelectedCount > 0 && (
          <div
            aria-live="polite"
            aria-atomic="true"
            className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm flex-wrap"
          >
            <span className="text-foreground">
              {totalSelectedCount} prospect{totalSelectedCount > 1 ? "s" : ""} sélectionné{totalSelectedCount > 1 ? "s" : ""}
              {hiddenSelectedCount > 0 && (
                <>
                  , dont {hiddenSelectedCount} hors filtre actuel
                </>
              )}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAllFiltered}
                disabled={sorted.length === 0 || allFilteredSelected}
              >
                Sélectionner tous les résultats filtrés
              </Button>
              {hiddenSelectedCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearHiddenSelection}
                >
                  Désélectionner hors filtre
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportSelectionCsv}
                disabled={!canExport || exportableSelectedCount === 0}
                title={
                  exportableSelectedCount === 0
                    ? "Aucun prospect sélectionné dans le filtre actuel"
                    : undefined
                }
              >
                <Download aria-hidden="true" className="w-4 h-4 mr-1" />
                Exporter la sélection
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSelection}
              >
                Désélectionner tout
              </Button>
            </div>
          </div>
        )}

        <ProspectsList
          rows={paged}
          loading={loading}
          error={error}
          onSelect={handleSelect}
          annotations={annotations}
          sortColumn={currentSortColumn?.column ?? null}
          sortDirection={currentSortColumn?.direction ?? null}
          onColumnSort={handleColumnSort}
          selectedProspectKeys={selectedProspectKeys}
          onToggleRow={handleToggleRow}
          onToggleAllPage={handleToggleAllPage}
          headerCheckboxState={headerCheckboxState}
        />

        {!loading && !error && (() => {
          // Lot 1.50 — Indicateur visuel de prospects sélectionnés hors page courante.
          // Calculs strictement inline, sans useMemo dédié.
          const selectedOnCurrentPageCount = paged.reduce(
            (n, r) => (selectedProspectKeys.has(r.prospect_key) ? n + 1 : n),
            0,
          );
          const selectedOnOtherPagesCount =
            exportableSelectedCount - selectedOnCurrentPageCount;
          return (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex-1">
                <ProspectsPagination
                  totalItems={sorted.length}
                  currentPage={safePage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
              {selectedOnOtherPagesCount > 0 && (
                <span className="text-xs text-muted-foreground sm:pl-3">
                  {selectedOnOtherPagesCount} sélectionné(s) sur d'autres pages
                </span>
              )}
            </div>
          );
        })()}

        <ProspectDetailSheet
          prospect={selected}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          onAnnotationSaved={reloadAnnotations}
        />

        {/* Lot 1.29 — Dialog de saisie du nom de la vue */}
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Enregistrer la vue actuelle</DialogTitle>
              <DialogDescription>
                Donnez un nom à cette combinaison de filtres pour la rappeler en un clic.
                La recherche libre n'est pas mémorisée.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                autoFocus
                value={saveDialogName}
                maxLength={SAVED_VIEW_NAME_MAX}
                placeholder="Ex. : Prospects chauds non assignés"
                onChange={(e) => setSaveDialogName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleConfirmSaveView();
                  }
                }}
              />
              <div className="text-xs text-muted-foreground">
                {saveDialogName.trim().length}/{SAVED_VIEW_NAME_MAX} caractères
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSaveDialogOpen(false)}>
                Annuler
              </Button>
              <Button
                type="button"
                onClick={handleConfirmSaveView}
                disabled={!saveDialogName.trim()}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Lot 1.30 — Dialog de renommage d'une vue (id et createdAt préservés). */}
        <Dialog
          open={!!viewToRename}
          onOpenChange={(open) => {
            if (!open) closeRenameDialog();
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Renommer la vue</DialogTitle>
              <DialogDescription>
                Modifiez uniquement le nom de la vue. Les filtres mémorisés ne sont pas affectés.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                autoFocus
                value={renameDialogName}
                maxLength={SAVED_VIEW_NAME_MAX}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => setRenameDialogName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && renameValid) {
                    e.preventDefault();
                    handleConfirmRenameView();
                  }
                }}
              />
              <div className="flex items-center justify-between text-xs">
                <span
                  className={
                    renameDuplicate ? "text-destructive" : "text-muted-foreground"
                  }
                  aria-live="polite"
                >
                  {renameDuplicate
                    ? "Ce nom est déjà utilisé."
                    : "Doit être unique (insensible à la casse)."}
                </span>
                <span className="text-muted-foreground">
                  {renameTrimmed.length}/{SAVED_VIEW_NAME_MAX} caractères
                </span>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeRenameDialog}>
                Annuler
              </Button>
              <Button
                type="button"
                onClick={handleConfirmRenameView}
                disabled={!renameValid}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Lot 1.29 — Confirmation de suppression d'une vue */}
        <AlertDialog open={!!viewToDelete} onOpenChange={(open) => !open && setViewToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer cette vue ?</AlertDialogTitle>
              <AlertDialogDescription>
                {viewToDelete
                  ? `La vue « ${viewToDelete.name} » sera définitivement supprimée. Cette action est irréversible.`
                  : ""}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDeleteView}>
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Lot 1.36 — Confirmation avant écrasement de la vue active. */}
        <AlertDialog
          open={updateConfirmOpen}
          onOpenChange={(open) => {
            if (!open) setUpdateConfirmOpen(false);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {activeView
                  ? `Mettre à jour la vue « ${activeView.name} » ?`
                  : "Mettre à jour la vue active ?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                Les filtres enregistrés pour cette vue seront remplacés par la
                configuration actuelle. Cette action est irréversible.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmUpdateActiveView}>
                Mettre à jour
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
