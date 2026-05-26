import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import DiagnosticFlash from "./pages/DiagnosticFlash";
import AuditComplet from "./pages/AuditComplet";
import AuditContamination from "./pages/AuditContamination";
import Accompagnement from "./pages/Accompagnement";
import Formation from "./pages/Formation";
import Recrutement from "./pages/Recrutement";
import Secteurs from "./pages/Secteurs";
import Methodologie from "./pages/Methodologie";
import NosOutils from "./pages/NosOutils";
import FleetManagement from "./pages/FleetManagement";
import CertificationPage from "./pages/Certification";
import SolutionsComplementaires from "./pages/SolutionsComplementaires";
import About from "./pages/About";
import Contact from "./pages/Contact";
import RequestDemo from "./pages/RequestDemo";
import RequestAudit from "./pages/RequestAudit";
import ServicesMecaniques from "./pages/ServicesMecaniques";
import SpareParts from "./pages/SpareParts";
import Rental from "./pages/Rental";
import Domaines from "./pages/Domaines";
import NotFound from "./pages/NotFound";
import MentionsLegales from "./pages/MentionsLegales";
import PolitiqueConfidentialite from "./pages/PolitiqueConfidentialite";
import CGU from "./pages/CGU";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Forbidden from "./pages/Forbidden";
import Admin from "./pages/Admin";
import { AuthProvider } from "@/hooks/useAuth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Main pages */}
            <Route path="/" element={<Index />} />
            <Route path="/diagnostic-flash" element={<DiagnosticFlash />} />
            <Route path="/audit-complet" element={<AuditComplet />} />
            <Route path="/audit-contamination" element={<AuditContamination />} />
            <Route path="/accompagnement" element={<Accompagnement />} />
            <Route path="/formation" element={<Formation />} />
            <Route path="/recrutement" element={<Recrutement />} />
            <Route path="/secteurs" element={<Secteurs />} />
            <Route path="/methodologie" element={<Methodologie />} />
            <Route path="/nos-outils" element={<NosOutils />} />
            <Route path="/certification" element={<CertificationPage />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/request-demo" element={<RequestDemo />} />
            <Route path="/request-audit" element={<RequestAudit />} />

            {/* Pages conservées hors menu principal */}
            <Route path="/fleet-management" element={<FleetManagement />} />
            <Route path="/services-mecaniques" element={<ServicesMecaniques />} />
            <Route path="/spare-parts" element={<SpareParts />} />
            <Route path="/rental" element={<Rental />} />
            <Route path="/solutions" element={<SolutionsComplementaires />} />
            <Route path="/recrutement-formation" element={<Navigate to="/recrutement" replace />} />
            <Route path="/domaines" element={<Navigate to="/secteurs" replace />} />

            {/* Redirections stratégiques */}
            <Route path="/notre-systeme" element={<Navigate to="/methodologie" replace />} />
            <Route path="/niveaux-intervention" element={<Navigate to="/methodologie" replace />} />
            <Route path="/services" element={<Navigate to="/diagnostic-flash" replace />} />
            <Route path="/consulting" element={<Navigate to="/diagnostic-flash" replace />} />
            <Route path="/why-ifms" element={<Navigate to="/a-propos" replace />} />

            {/* Pages juridiques */}
            <Route path="/mentions-legales" element={<MentionsLegales />} />
            <Route path="/politique-de-confidentialite" element={<PolitiqueConfidentialite />} />
            <Route path="/conditions-generales" element={<CGU />} />

            {/* Espace authentifié */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/forbidden" element={<Forbidden />} />

            {/* Back-office (protégé : admin / supervisor / commercial) */}
            <Route path="/admin" element={<Admin />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
