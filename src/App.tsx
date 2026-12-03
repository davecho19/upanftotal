import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Search, 
  Layers, 
  HelpCircle, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  FileText, 
  Globe, 
  Bookmark, 
  Briefcase, 
  Check,
  Copy,
  AlertCircle,
  Database,
  ArrowRight,
  Sparkles,
  Info,
  User,
  Users,
  FileSpreadsheet,
  Building2,
  DollarSign,
  CreditCard,
  ChevronRight,
  ChevronDown,
  Percent,
  Mail,
  Phone,
  Calculator,
  Download,
  Image,
  Share2,
  Send,
  Sliders,
  Shield,
  FileCheck,
  Palette,
  Key,
  Smartphone,
  Cloud,
  Award,
  Lock,
  ShieldCheck,
  Zap,
  Flame,
  BarChart3,
  Landmark,
  Printer,
  FileDown,
  MessageSquare,
  Youtube,
  Eye,
  X,
  RefreshCw
} from "lucide-react";
import { syncAllGoogleSheetsData } from "./utils/partnersStorage";
import { motion, AnimatePresence } from "motion/react";
import { 
  PLANES_DATA, 
  MODULOS_POR_TIER, 
  DETALLE_SUBMODULOS, 
  NICHOS_DATA, 
  ASESORES_DATA, 
  ADICIONALES_ESTANDAR, 
  ADICIONALES_CONTADOR, 
  COMPROBANTES_ADICIONALES_CONTADOR,
  Plan,
  AsesorInfo,
  FIRMAS_DATA,
  FIRMAS_COTIZADOR_DATA,
  FirmaElectronica
} from "./data";
import { jsPDF } from "jspdf";
import { AdminModuleMockups } from "./components/AdminModuleMockups";
import { ColorPickerDialog } from "./components/ColorPickerDialog";
import { DynamicBrandLogo, UpContaLogo, AnfLogo, CoBrandLogo } from "./components/GodiLogo";
import { VentasModule } from "./components/VentasModule";
import { ContadorModule } from "./components/ContadorModule";
import { DashboardModule } from "./components/DashboardModule";
import { RallyModule } from "./components/RallyModule";
import { LinksModule } from "./components/LinksModule";
import { MensajesModule } from "./components/MensajesModule";
import { UpContaMascot } from "./components/UpContaMascot";
import { CommercialLockScreen } from "./components/CommercialLockScreen";
import { ReporteGerencialModule } from "./components/ReporteGerencialModule";
import { BrochuresModule } from "./components/BrochuresModule";
import { getPlanArte, downloadPlanArte } from "./utils/planArtes";
import { CONTADOR_ARTES } from "./utils/contadorArtes";
import { DEFAULT_UPCONTA_LOGO, getUpContaLogoPngDataUrl, downloadArteImage } from "./utils/logoHelper";

export default function App() {
  // Access control state for multi-company division:
  // - "180890": UpConta + pestaña de reporte
  // - "170622": UpConta SIN pestaña de reporte
  // - "1998": Firmas ANF + pestaña de reporte
  // - "123456" (o "070926"): Firmas ANF SIN pestaña de reporte
  // - "0000" (or alias "D180890S"): Perfil Gerencial (solo se vera el dashboard nada mas)
  // - null: Bloqueado (Home Lock Screen)
  const [accessProfile, setAccessProfile] = useState<"180890" | "170622" | "1998" | "123456" | "0000" | null>(null);
  const [accessCodeInput, setAccessCodeInput] = useState<string>("" );
  const [codeErrorMsg, setCodeErrorMsg] = useState<string>("");

  const isUnlocked = accessProfile !== null;

  const handleUnlockWithCode = (code: string): boolean => {
    const raw = code.trim();
    if (raw === "180890") {
      setAccessProfile("180890");
      setActiveTab("plan");
      return true;
    } else if (raw === "170622") {
      setAccessProfile("170622");
      setActiveTab("plan");
      return true;
    } else if (raw === "1998") {
      setAccessProfile("1998");
      setActiveTab("firmas");
      return true;
    } else if (raw === "123456" || raw === "070926") {
      setAccessProfile("123456");
      setActiveTab("firmas");
      return true;
    } else if (raw === "0000" || raw.toUpperCase() === "D180890S") {
      setAccessProfile("0000");
      setActiveTab("dashboard");
      return true;
    }
    return false;
  };

  const handleUnlock = () => {
    const ok = handleUnlockWithCode(accessCodeInput);
    if (ok) {
      setAccessCodeInput("");
      setCodeErrorMsg("");
    } else {
      setCodeErrorMsg("Código no válido");
      setTimeout(() => setCodeErrorMsg(""), 3000);
    }
  };

  const handleLock = () => {
    setAccessProfile(null);
    setAccessCodeInput("");
    setCodeErrorMsg("");
  };

  // Main Tab State: "plan", "brochures", "explorador", "simulador", "firmas", "cuentas", "ventas", "contador", "dashboard", "rally", "links", "mensajes", "reporte_firmas", "reporte_upconta"
  const [activeTab, setActiveTab] = useState<"plan" | "brochures" | "explorador" | "simulador" | "firmas" | "cuentas" | "ventas" | "contador" | "dashboard" | "rally" | "links" | "mensajes" | "reporte_firmas" | "reporte_upconta">("plan");

  // Sub-menú de la pestaña Plan ("catalogo" | "cuentas")
  const [planSubTab, setPlanSubTab] = useState<"catalogo" | "cuentas">("catalogo");

  // Keep active tab safe based on accessProfile
  useEffect(() => {
    if (accessProfile === "180890") {
      const allowed = ["plan", "brochures", "cuentas", "explorador", "dashboard", "simulador", "contador", "ventas", "links", "mensajes", "reporte_upconta", "rally"];
      if (!allowed.includes(activeTab)) {
        setActiveTab("plan");
      }
    } else if (accessProfile === "170622") {
      // 170622 no tiene pestaña reporte
      const allowed = ["plan", "brochures", "cuentas", "explorador", "dashboard", "simulador", "contador", "ventas", "links", "mensajes", "rally"];
      if (!allowed.includes(activeTab)) {
        setActiveTab("plan");
      }
    } else if (accessProfile === "1998") {
      const allowed = ["firmas", "cuentas", "dashboard", "ventas", "reporte_firmas"];
      if (!allowed.includes(activeTab)) {
        setActiveTab("firmas");
      }
    } else if (accessProfile === "123456") {
      // 123456 no tiene pestaña reporte
      const allowed = ["firmas", "cuentas", "dashboard", "ventas"];
      if (!allowed.includes(activeTab)) {
        setActiveTab("firmas");
      }
    } else if (accessProfile === "0000") {
      // En el perfil gerencial 0000 solo se vera el dashboard nada mas
      if (activeTab !== "dashboard") {
        setActiveTab("dashboard");
      }
    }
  }, [accessProfile, activeTab]);

  const companyMode: "all" | "upconta" | "firmas" | "locked" = 
    accessProfile === "180890" || accessProfile === "170622"
      ? "upconta"
      : accessProfile === "1998" || accessProfile === "123456"
      ? "firmas"
      : accessProfile === "0000"
      ? "all"
      : "locked";

  // Category tab state
  const [tipoPlan, setTipoPlan] = useState<"facturacion" | "erp" | "contador">("facturacion");
  
  // Selected plan inside active category
  const [selectedPlanName, setSelectedPlanName] = useState<string>("");

  // Selected electronic signatures in quoter
  const [selectedSignatures, setSelectedSignatures] = useState<Array<{
    tipo: string;
    vigencia: string;
    precio: number;
    cantidad: number;
  }>>([]);

  // Billing Cycle: monthly or annual (annual gets a 10% discount)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  // Selected administrative module in showcase list
  const [selectedAdminModule, setSelectedAdminModule] = useState<string>("Punto de venta");

  // Active module for deep technical breakdown (drill-down list)
  const [activeModule, setActiveModule] = useState<string>("ADMINISTRATIVO");

  // Search filter for modules or features
  const [moduleSearchQuery, setModuleSearchQuery] = useState<string>("");

  // Default proposal notes requested by user
  const DEFAULT_CLIENT_NOTES = "Nuestra solución se adapta a las necesidades de su empresa, integrando únicamente los módulos que aportan valor a su operación. De esta manera, podrá administrar todos sus procesos desde una única plataforma, optimizando tiempo, recursos y productividad.";

  // Special proposal notes when PLAN CONTADOR FULL X10 is selected
  const CONTADOR_FULL_X10_NOTES = `PLAN PREFERENCIAL PARA CONTADORES

Una solución integral diseñada especialmente para profesionales Contables que administran múltiples empresas.

Acceda a una plataforma que le permite gestionar hasta 10 empresas, con 6 módulos, 2.000 comprobantes anuales y 20 usuarios, centralizando el control de facturación, servicios, inventarios, nómina, activos fijos, impuestos y contabilidad. Optimice su tiempo, simplifique la gestión de sus clientes y amplíe su capacidad de atención desde un solo lugar, con todas las herramientas que necesita para potenciar su ejercicio profesional.

El costo por usuario adicional es de $25 + IVA al año. El costo por empresa de un sistema contable full sale alrededor de $92 por empresa al año en esta propuesta.

Adicional se entrega como beneficio bajo este plan, la distribución de firmas electrónicas con nuestra certificadora ANF, plataforma y precio de distribuidor completamente GRATIS, y cada adicional al plan contador contará con un 30% de descuento o comisión que se podrá cobrar a fin de mes.`;

  // Live Calculator States
  const [clientName, setClientName] = useState<string>("");
  const [clientRuc, setClientRuc] = useState<string>("");
  const [clientNotes, setClientNotes] = useState<string>(DEFAULT_CLIENT_NOTES);
  const [calcQuantity, setCalcQuantity] = useState<number>(1);
  
  // Advisor States (with dropdown selection & manual edit)
  const [selectedAdvisorKey, setSelectedAdvisorKey] = useState<string>("david");
  const [advisorName, setAdvisorName] = useState<string>(ASESORES_DATA.david.nombre);
  const [advisorEmail, setAdvisorEmail] = useState<string>(ASESORES_DATA.david.correo);
  const [advisorPhone, setAdvisorPhone] = useState<string>("0980690459");

  const handleSelectAdvisorKey = (key: string) => {
    setSelectedAdvisorKey(key);
    if (key && ASESORES_DATA[key]) {
      const info = ASESORES_DATA[key];
      setAdvisorName(info.nombre);
      setAdvisorEmail(info.correo);
      const digits = info.telefono.replace(/\D/g, "");
      const cleanDigits = digits.startsWith("593") ? "0" + digits.slice(3) : digits.slice(0, 10);
      setAdvisorPhone(cleanDigits);
    }
  };

  // Selected electronic signature type tab state
  const [selectedSigType, setSelectedSigType] = useState<"PERSONA NATURAL" | "PERSONA NATURAL RUC" | "PERSONA JURIDICA" | "PROMO EMPRENDE">("PERSONA NATURAL");

  // Custom Client Logo - UpConta logo is default and always present unless custom logo uploaded
  const [customLogo, setCustomLogo] = useState<string>(DEFAULT_UPCONTA_LOGO);
  const [customLogoName, setCustomLogoName] = useState<string>("Logo UpConta Principal");
  const [isCustomLogoActive, setIsCustomLogoActive] = useState<boolean>(false);
  const [customPlanPrice, setCustomPlanPrice] = useState<number | null>(null);
  const [logoDimensions, setLogoDimensions] = useState<{ width: number; height: number } | null>(null);

  // Modal for previewing official flyer images
  const [previewImageModal, setPreviewImageModal] = useState<{ url: string; title: string; downloadFileName?: string } | null>(null);

  // Google Sheets global synchronization state
  const [isSyncingSheets, setIsSyncingSheets] = useState<boolean>(false);
  const [syncToastMessage, setSyncToastMessage] = useState<string | null>(null);

  const handleSyncGoogleSheets = async () => {
    setIsSyncingSheets(true);
    try {
      const result = await syncAllGoogleSheetsData();
      setSyncToastMessage(`¡Google Sheets sincronizado! (${result.sociosCount} socios, ${result.distCount} distribuidores y ventas al día)`);
      setTimeout(() => setSyncToastMessage(null), 4000);
    } catch (err) {
      setSyncToastMessage("Error al conectar con Google Sheets. Intenta nuevamente.");
      setTimeout(() => setSyncToastMessage(null), 4000);
    } finally {
      setIsSyncingSheets(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewImageModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Custom PDF Background Image (Watermark)
  const [pdfBgImage, setPdfBgImage] = useState<string>("");
  const [pdfBgImageName, setPdfBgImageName] = useState<string>("");
  const [pdfBgOpacity, setPdfBgOpacity] = useState<number>(0.15); // Default 15% watermark opacity

  // Customizable PDF Colors & Titles
  const [pdfBgColor, setPdfBgColor] = useState<string>("#0b2545");
  const [pdfTitleColor, setPdfTitleColor] = useState<string>("#0b2545");
  const [pdfSubtitleColor, setPdfSubtitleColor] = useState<string>("#475569");

  // State for Color Picker Dialog ("Abanico de Colores")
  const [colorPickerTarget, setColorPickerTarget] = useState<"bg" | "title" | "sub" | null>(null);

  // State for Firmas Electrónicas Tab Widget
  const [firmaTypeSelect, setFirmaTypeSelect] = useState<string>("PERSONA NATURAL");
  const [selectedVigencias, setSelectedVigencias] = useState<string[]>(["2 AÑOS"]);
  const firmaVigenciaSelect = selectedVigencias[0] || "1 AÑO";
  const [firmaQtySelect, setFirmaQtySelect] = useState<number>(1);

  const handleToggleVigencia = (v: string) => {
    if (selectedVigencias.includes(v)) {
      if (selectedVigencias.length > 1) {
        setSelectedVigencias(selectedVigencias.filter(item => item !== v));
      } else {
        setSelectedVigencias([v]);
      }
    } else {
      if (selectedVigencias.length === 1) {
        setSelectedVigencias([...selectedVigencias, v]);
      } else {
        setSelectedVigencias([selectedVigencias[1] || selectedVigencias[0], v]);
      }
    }
  };
  const [copiedRequirements, setCopiedRequirements] = useState<boolean>(false);
  const [copiedBankText, setCopiedBankText] = useState<boolean>(false);
  const [copiedBankImage, setCopiedBankImage] = useState<boolean>(false);
  const [copiedUpContaBankText, setCopiedUpContaBankText] = useState<boolean>(false);
  const [copiedUpContaBankImage, setCopiedUpContaBankImage] = useState<boolean>(false);
  const [copiedPitch, setCopiedPitch] = useState<boolean>(false);

  const handleCopyRequirements = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRequirements(true);
    setTimeout(() => setCopiedRequirements(false), 2500);
  };

  const handleCopyPitch = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2500);
  };

  const handleCopyBankText = () => {
    const bankText = `🏦 *DATOS BANCARIOS OFICIALES PARA TRANSFERENCIA* 🏦\n\n• *Razón Social:* ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A.\n• *RUC:* 1792601215001\n• *Banco:* Banco Internacional\n• *Tipo de Cuenta:* Cuenta Corriente\n• *Número de Cuenta:* 0700626089\n• *Correo:* info@anf.ac\n• *Teléfono:* 02 3826877\n• *Dirección:* Av. 12 de Octubre N24-739 y av. Colón. Edif. Torre Boreal, Torre A, Piso 6 Of. 603\n\n📌 *Por favor envíanos el comprobante de transferencia a este chat para procesar tu firma de inmediato.*`;
    navigator.clipboard.writeText(bankText);
    setCopiedBankText(true);
    setTimeout(() => setCopiedBankText(false), 2500);
  };

  const handleCopyBankImage = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 850;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        handleCopyBankText();
        return;
      }

      // Card Background
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(0, 0, 850, 420, 16);
      ctx.fill();

      // Border (Yellow/Gold)
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#eab308";
      ctx.stroke();

      // Header Banner (Dark Blue)
      ctx.fillStyle = "#0B2545";
      ctx.beginPath();
      ctx.roundRect(0, 0, 850, 70, [16, 16, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DATOS PARA PAGO - DEPÓSITO O TRANSFERENCIA", 35, 42);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("ANF AC", 815, 42);

      // Details (Full width layout starting at X=45)
      ctx.textAlign = "left";
      const startX = 45;
      let currY = 110;

      ctx.fillStyle = "#ca8a04";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("▶ Razón Social:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A.", startX + 155, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("▶ RUC:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("1792601215001", startX + 80, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.fillText("▶ Banco:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("Banco Internacional", startX + 100, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.fillText("▶ Tipo de cuenta:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("Cuenta Corriente", startX + 175, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.fillText("▶ Número de Cuenta:", startX, currY);
      ctx.fillStyle = "#0284c7";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("0700626089", startX + 200, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("▶ Correo electrónico:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("info@anf.ac", startX + 200, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.fillText("▶ Teléfono:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("02 3826877", startX + 110, currY);

      currY += 38;
      ctx.fillStyle = "#ca8a04";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("▶ Dirección:", startX, currY);
      ctx.fillStyle = "#334155";
      ctx.font = "14px sans-serif";
      ctx.fillText("Av. 12 de Octubre N24-739 y av. Colón. Edif. Torre Boreal, Torre A, Piso 6 Of. 603", startX + 110, currY);

      // Bottom Bar (Dark Blue with Yellow text)
      ctx.fillStyle = "#0B2545";
      ctx.fillRect(0, 380, 850, 40);
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A. • www.anf.ac", 425, 405);

      canvas.toBlob(async (blob) => {
        if (blob && navigator.clipboard && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": blob })
            ]);
            setCopiedBankImage(true);
            setTimeout(() => setCopiedBankImage(false), 2500);
          } catch {
            handleCopyBankText();
          }
        } else {
          handleCopyBankText();
        }
      });
    } catch {
      handleCopyBankText();
    }
  };

  const handleCopyUpContaBankText = () => {
    const bankText = `🏦 *DATOS BANCARIOS OFICIALES UPCONTA S.A.S.* 🏦\n\n• *Razón Social:* UPCONTA S.A.S.\n• *RUC:* 1793221216001\n• *Banco:* Banco Pichincha\n• *Tipo de Cuenta:* Ahorros\n• *Número de Cuenta:* 2212935613\n• *Correo:* tesoreria@upconta.com\n• *Teléfono:* 02 382 6772\n• *Sitio Web:* www.upconta.com\n\n📌 *Por favor envíanos el comprobante de pago a este chat para procesar tu activación de inmediato.*`;
    navigator.clipboard.writeText(bankText);
    setCopiedUpContaBankText(true);
    setTimeout(() => setCopiedUpContaBankText(false), 2500);
  };

  const handleCopyUpContaBankImage = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 850;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        handleCopyUpContaBankText();
        return;
      }

      // Card Background
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(0, 0, 850, 420, 16);
      ctx.fill();

      // Border
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#f97316";
      ctx.stroke();

      // Header Banner
      ctx.fillStyle = "#0B2545";
      ctx.beginPath();
      ctx.roundRect(0, 0, 850, 70, [16, 16, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("DATOS PARA PAGO - DEPÓSITO O TRANSFERENCIA", 35, 42);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("UPCONTA S.A.S.", 815, 42);

      // Details (Full width layout starting at X=45)
      ctx.textAlign = "left";
      const startX = 45;
      let currY = 115;

      ctx.fillStyle = "#ea580c";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("▶ Razón Social:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("UPCONTA S.A.S.", startX + 155, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.fillText("▶ RUC:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("1793221216001", startX + 80, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.fillText("▶ Banco:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("Banco Pichincha", startX + 100, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.fillText("▶ Tipo de cuenta:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("Ahorros", startX + 175, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.fillText("▶ Número de Cuenta:", startX, currY);
      ctx.fillStyle = "#0284c7";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("2212935613", startX + 200, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("▶ Correo electrónico:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("tesoreria@upconta.com", startX + 200, currY);

      currY += 40;
      ctx.fillStyle = "#ea580c";
      ctx.fillText("▶ Teléfono:", startX, currY);
      ctx.fillStyle = "#0B2545";
      ctx.fillText("02 382 6772", startX + 110, currY);

      // Bottom Bar
      ctx.fillStyle = "#0B2545";
      ctx.fillRect(0, 380, 850, 40);
      ctx.fillStyle = "#f97316";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("UPCONTA S.A.S. • www.upconta.com", 425, 405);

      canvas.toBlob(async (blob) => {
        if (blob && navigator.clipboard && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": blob })
            ]);
            setCopiedUpContaBankImage(true);
            setTimeout(() => setCopiedUpContaBankImage(false), 2500);
          } catch {
            handleCopyUpContaBankText();
          }
        } else {
          handleCopyUpContaBankText();
        }
      });
    } catch {
      handleCopyUpContaBankText();
    }
  };

  const handleAddSignatureDirect = (tipo: string, vigencia: string, precio: number, qty: number = 1) => {
    const existingIndex = selectedSignatures.findIndex(s => s.tipo === tipo && s.vigencia === vigencia);
    if (existingIndex > -1) {
      const updated = [...selectedSignatures];
      updated[existingIndex].cantidad += qty;
      setSelectedSignatures(updated);
    } else {
      setSelectedSignatures([...selectedSignatures, { tipo, vigencia, precio, cantidad: qty }]);
    }
  };

  // Extra modules / Add-ons added to quotation
  const [selectedAddons, setSelectedAddons] = useState<Array<{
    nombre: string;
    precio: number;
    cantidad: number;
    observaciones?: string;
    isOtro?: boolean;
  }>>([]);

  // Custom "OTRO" add-on form state (Cotizador)
  const [otroAddonActive, setOtroAddonActive] = useState<boolean>(false);
  const [otroAddonNombre, setOtroAddonNombre] = useState<string>("");
  const [otroAddonValor, setOtroAddonValor] = useState<string>("");
  const [otroAddonObservaciones, setOtroAddonObservaciones] = useState<string>("");

  // Formas de Pago state (Simulador / Cotizador)
  const CARD_BRAND_OPTIONS = ["Visa", "Mastercard", "Diners Club", "American Express", "Discover"];
  const [payCashEnabled, setPayCashEnabled] = useState<boolean>(false);
  const [payCashDiscountPct, setPayCashDiscountPct] = useState<number>(0);

  const [payCardEnabled, setPayCardEnabled] = useState<boolean>(false);
  const [payCardOptions, setPayCardOptions] = useState<string[]>(["Visa", "Mastercard", "Diners Club"]);
  const [payCardCustomNote, setPayCardCustomNote] = useState<string>("");

  const [payDirectEnabled, setPayDirectEnabled] = useState<boolean>(false);
  const [payDirectMonths, setPayDirectMonths] = useState<number>(3);
  const [payDirectInterestPct, setPayDirectInterestPct] = useState<number>(0);

  const [payAbonoEnabled, setPayAbonoEnabled] = useState<boolean>(false);
  const [payAbonoMode, setPayAbonoMode] = useState<"pct" | "value">("pct");
  const [payAbonoPct, setPayAbonoPct] = useState<number>(0);
  const [payAbonoValue, setPayAbonoValue] = useState<number>(0);
  const [payAbonoMonths, setPayAbonoMonths] = useState<number>(3);

  const togglePayCardOption = (brand: string) => {
    setPayCardOptions(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const [selectedProposalPlans, setSelectedProposalPlans] = useState<Array<{
    id: string;
    tipoPlan: "facturacion" | "erp" | "contador" | "cloud";
    nombre: string;
    precioBase: number;
    precioPersonalizado: number | null;
    cantidad: number;
    billingCycle: "monthly" | "annual";
    cycleLabel: string;
  }>>([]);

  const [planDiscountPct, setPlanDiscountPct] = useState<number>(0);
  const [quoteCopied, setQuoteCopied] = useState<boolean>(false);
  const [quoteShared, setQuoteShared] = useState<boolean>(false);
  const [pdfSuccess, setPdfSuccess] = useState<boolean>(false);

  // Auto-select first plan when category changes - disabled by user request so no plan is selected by default
  useEffect(() => {
    if (tipoPlan !== "erp") {
      setBillingCycle("annual");
    }
  }, [tipoPlan]);

  // Reset custom plan price whenever plan selection or cycle changes
  useEffect(() => {
    setCustomPlanPrice(null);
  }, [selectedPlanName, billingCycle, tipoPlan]);

  // Auto-update Notas o Condiciones Especiales when PLAN CONTADOR FULL X10 is chosen in Simulador
  useEffect(() => {
    if (selectedPlanName === "PLAN CONTADOR FULL X10") {
      setClientNotes(CONTADOR_FULL_X10_NOTES);
    } else if (clientNotes === CONTADOR_FULL_X10_NOTES) {
      const hasContadorFullInList = selectedProposalPlans.some(p => p.nombre === "PLAN CONTADOR FULL X10");
      if (!hasContadorFullInList) {
        setClientNotes(DEFAULT_CLIENT_NOTES);
      }
    }
  }, [selectedPlanName, tipoPlan, selectedProposalPlans]);

  const activePlanList = PLANES_DATA[tipoPlan] || [];
  const viewedPlanObj = (selectedPlanName && activePlanList.find(p => p.nombre === selectedPlanName)) || activePlanList[0] || null;

  const [arteFeedback, setArteFeedback] = useState<string | null>(null);

  const handleDescargarArte = async (planName: string) => {
    const res = await downloadPlanArte(planName);
    if (res.success) {
      setArteFeedback(`Arte descargado: ${res.fileName}`);
      setTimeout(() => setArteFeedback(null), 4000);
    }
  };

  // Sync active module when plan changes based on its tier modules
  useEffect(() => {
    if (viewedPlanObj) {
      const tierModules = MODULOS_POR_TIER[viewedPlanObj.tier] || [];
      if (tierModules.length > 0 && !tierModules.includes(activeModule)) {
        setActiveModule(tierModules[0]);
      }
    }
  }, [viewedPlanObj]);

  // Extract components like Users count and Vouchers count from the modulos list
  const extractQuickMetrics = (modulosList: string[]) => {
    const userItem = modulosList.find(m => /usuario/i.test(m)) || "Usuarios Ilimitados";
    let voucherItem = modulosList.find(m => /comprobante/i.test(m));
    if (!voucherItem) {
      voucherItem = tipoPlan === "contador" ? "No incluye comprobantes" : "Comprobantes Ilimitados";
    }
    const companyItem = modulosList.find(m => /empresa/i.test(m) && !/comprobante/i.test(m)) || "";
    
    return {
      usuarios: userItem,
      comprobantes: voucherItem,
      empresas: companyItem
    };
  };

  // Default base price calculation for currently selected dropdown plan
  let defaultBasePrice = 0;
  let cycleLabel = "/anual";
  if (viewedPlanObj) {
    if (tipoPlan === "erp") {
      if (billingCycle === "annual") {
        defaultBasePrice = viewedPlanObj.precioAnual || (viewedPlanObj.precio * 12);
        cycleLabel = "/anual";
      } else {
        defaultBasePrice = viewedPlanObj.precio;
        cycleLabel = "/mes";
      }
    } else if (tipoPlan === "cloud") {
      defaultBasePrice = viewedPlanObj.precioAnual || viewedPlanObj.precio;
      cycleLabel = "/anual";
    } else {
      defaultBasePrice = viewedPlanObj.precio;
      cycleLabel = "/anual";
    }
  }

  // Handle Proposal Plans Management
  const handleAddProposalPlan = (overridePlanObj?: typeof viewedPlanObj) => {
    const planToUse = overridePlanObj || viewedPlanObj;
    if (!planToUse) return;

    let defaultPrice = planToUse.precio;
    let cycleLbl = "/anual";
    if (tipoPlan === "erp") {
      if (billingCycle === "annual") {
        defaultPrice = planToUse.precioAnual || (planToUse.precio * 12);
        cycleLbl = "/anual";
      } else {
        defaultPrice = planToUse.precio;
        cycleLbl = "/mes";
      }
    } else if (tipoPlan === "cloud") {
      defaultPrice = planToUse.precioAnual || planToUse.precio;
      cycleLbl = "/anual";
    } else {
      defaultPrice = planToUse.precio;
      cycleLbl = "/anual";
    }

    const priceToUse = customPlanPrice !== null ? customPlanPrice : defaultPrice;
    const qtyToUse = calcQuantity || 1;

    const existingIndex = selectedProposalPlans.findIndex(
      p => p.tipoPlan === tipoPlan && p.nombre === planToUse.nombre && p.billingCycle === billingCycle
    );

    if (existingIndex >= 0) {
      setSelectedProposalPlans(prev => prev.map((item, idx) => 
        idx === existingIndex ? { ...item, cantidad: item.cantidad + qtyToUse } : item
      ));
    } else {
      setSelectedProposalPlans(prev => [
        ...prev,
        {
          id: `${tipoPlan}-${planToUse.nombre}-${billingCycle}-${Date.now()}`,
          tipoPlan,
          nombre: planToUse.nombre,
          precioBase: defaultPrice,
          precioPersonalizado: customPlanPrice !== null ? customPlanPrice : null,
          cantidad: qtyToUse,
          billingCycle,
          cycleLabel: cycleLbl
        }
      ]);
    }
  };

  const handleRemoveProposalPlan = (id: string) => {
    setSelectedProposalPlans(prev => prev.filter(p => p.id !== id));
  };

  const handleUpdateProposalPlanQty = (id: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveProposalPlan(id);
    } else {
      setSelectedProposalPlans(prev => prev.map(p => p.id === id ? { ...p, cantidad: qty } : p));
    }
  };

  const handleUpdateProposalPlanPrice = (id: string, newPrice: number) => {
    setSelectedProposalPlans(prev => prev.map(p => p.id === id ? { ...p, precioPersonalizado: newPrice } : p));
  };

  // Financial calculations
  const planSubtotal = selectedProposalPlans.reduce((sum, item) => {
    const unitPrice = item.precioPersonalizado !== null ? item.precioPersonalizado : item.precioBase;
    return sum + (unitPrice * item.cantidad);
  }, 0);

  const planDiscountAmount = planSubtotal * (planDiscountPct / 100);
  const planNetTotal = planSubtotal - planDiscountAmount;

  // Addons subtotal fixed price (includes active "OTRO" custom add-on draft)
  const isErpAnnual = tipoPlan === "erp" && billingCycle === "annual";
  const parsedOtroValor = parseFloat(otroAddonValor);
  const hasDraftOtroAddon =
    otroAddonActive &&
    (otroAddonNombre.trim().length > 0 ||
      (!isNaN(parsedOtroValor) && parsedOtroValor > 0) ||
      otroAddonObservaciones.trim().length > 0);
  const allSelectedAddons: Array<{
    nombre: string;
    precio: number;
    cantidad: number;
    observaciones?: string;
    isOtro?: boolean;
    isDraftOtro?: boolean;
  }> = hasDraftOtroAddon
    ? [
        ...selectedAddons,
        {
          nombre: otroAddonNombre.trim() || "OTRO",
          precio: !isNaN(parsedOtroValor) && parsedOtroValor > 0 ? parsedOtroValor : 0,
          cantidad: 1,
          observaciones: otroAddonObservaciones.trim(),
          isOtro: true,
          isDraftOtro: true
        }
      ]
    : selectedAddons;

  const addonsSubtotal = allSelectedAddons.reduce((acc, addon) => acc + (addon.precio * addon.cantidad), 0);
  const addonsNetTotal = addonsSubtotal;

  const signaturesSubtotal = selectedSignatures.reduce((acc, sig) => acc + (sig.precio * sig.cantidad), 0);

  // Calculate 15% IVA on all plans & add-ons
  const planTaxable = planNetTotal;
  const addonsTaxable = addonsNetTotal;
  const signaturesTaxable = 0; // Firmas electrónicas exentas de IVA 15%

  const preTaxTotal = planNetTotal + addonsNetTotal + signaturesSubtotal;
  const taxableBase = planTaxable + addonsTaxable;
  const taxAmount = taxableBase * 0.15; // 15% VAT
  const grandTotal = preTaxTotal + taxAmount;

  // Payment methods live calculations
  const cashDiscountAmount = grandTotal * (payCashDiscountPct / 100);
  const cashFinalTotal = Math.max(0, grandTotal - cashDiscountAmount);
  const cardOptionsLabel = [
    ...payCardOptions,
    ...(payCardCustomNote.trim() ? [payCardCustomNote.trim()] : [])
  ].join(", ");
  const directInterestAmount = grandTotal * (payDirectInterestPct / 100);
  const directTotalWithInterest = grandTotal + directInterestAmount;
  const directMonthlyInstallment = payDirectMonths > 0 ? directTotalWithInterest / payDirectMonths : directTotalWithInterest;

  const abonoEffectiveValue = payAbonoMode === "pct"
    ? grandTotal * (payAbonoPct / 100)
    : payAbonoValue;
  const abonoEffectivePct = payAbonoMode === "pct"
    ? payAbonoPct
    : (grandTotal > 0 ? (payAbonoValue / grandTotal) * 100 : 0);
  const abonoRemaining = Math.max(0, grandTotal - abonoEffectiveValue);
  const abonoMonthlyInstallment = payAbonoMonths > 0 ? abonoRemaining / payAbonoMonths : abonoRemaining;

  const hasAnyPaymentMethod = payCashEnabled || payCardEnabled || payDirectEnabled || payAbonoEnabled;

  // Handle Addon Management
  const handleAddAddon = (addonName: string, price: number) => {
    const existing = selectedAddons.find(a => a.nombre === addonName);
    if (existing) {
      setSelectedAddons(selectedAddons.map(a => 
        a.nombre === addonName ? { ...a, cantidad: a.cantidad + 1 } : a
      ));
    } else {
      setSelectedAddons([...selectedAddons, { nombre: addonName, precio: price, cantidad: 1 }]);
    }
  };

  const handleCommitOtroAddon = () => {
    if (!hasDraftOtroAddon) return;
    const label = otroAddonNombre.trim() || "OTRO";
    const price = !isNaN(parsedOtroValor) && parsedOtroValor > 0 ? parsedOtroValor : 0;
    const obs = otroAddonObservaciones.trim();
    const existing = selectedAddons.find(a => a.nombre.toLowerCase() === label.toLowerCase());
    if (existing) {
      setSelectedAddons(selectedAddons.map(a =>
        a.nombre.toLowerCase() === label.toLowerCase()
          ? { ...a, precio: price, observaciones: obs || a.observaciones, cantidad: a.cantidad + 1, isOtro: true }
          : a
      ));
    } else {
      setSelectedAddons([...selectedAddons, { nombre: label, precio: price, cantidad: 1, observaciones: obs, isOtro: true }]);
    }
    setOtroAddonNombre("");
    setOtroAddonValor("");
    setOtroAddonObservaciones("");
  };

  const handleRemoveAddon = (addonName: string) => {
    setSelectedAddons(selectedAddons.filter(a => a.nombre !== addonName));
  };

  const handleUpdateAddonQty = (addonName: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveAddon(addonName);
    } else {
      setSelectedAddons(selectedAddons.map(a => 
        a.nombre === addonName ? { ...a, cantidad: qty } : a
      ));
    }
  };

  const handleUpdateAddonPrice = (addonName: string, price: number) => {
    setSelectedAddons(selectedAddons.map(a => 
      a.nombre === addonName ? { ...a, precio: price } : a
    ));
  };

  // Handle Electronic Signatures Management
  const handleAddSignature = (tipo: string, vigencia: string, precio: number) => {
    const existing = selectedSignatures.find(s => s.tipo === tipo && s.vigencia === vigencia);
    if (existing) {
      setSelectedSignatures(selectedSignatures.map(s => 
        (s.tipo === tipo && s.vigencia === vigencia) ? { ...s, cantidad: s.cantidad + 1 } : s
      ));
    } else {
      setSelectedSignatures([...selectedSignatures, { tipo, vigencia, precio, cantidad: 1 }]);
    }
  };

  const handleRemoveSignature = (tipo: string, vigencia: string) => {
    setSelectedSignatures(selectedSignatures.filter(s => !(s.tipo === tipo && s.vigencia === vigencia)));
  };

  const handleUpdateSignatureQty = (tipo: string, vigencia: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveSignature(tipo, vigencia);
    } else {
      setSelectedSignatures(selectedSignatures.map(s => 
        (s.tipo === tipo && s.vigencia === vigencia) ? { ...s, cantidad: qty } : s
      ));
    }
  };

  const handleUpdateSignaturePrice = (tipo: string, vigencia: string, price: number) => {
    setSelectedSignatures(selectedSignatures.map(s => 
      (s.tipo === tipo && s.vigencia === vigencia) ? { ...s, precio: price } : s
    ));
  };

  const hexToRgb = (hex: string): [number, number, number] => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result 
      ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
      : [11, 60, 93];
  };

  // Generate clean textual proposal for clipboard
  const generateProposalText = () => {
    let text = `PROPUESTA COMERCIAL\n\n`;
    text += `CLIENTE: ${clientName ? clientName.toUpperCase() : "ESTIMADO CLIENTE"}\n`;
    if (clientRuc) text += `RUC / C.I: ${clientRuc}\n`;
    const today = new Date();
    const dateStr = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
    text += `FECHA DE EMISIÓN: ${dateStr}\n`;
    text += `MODALIDAD DE COBRO: ${billingCycle === "annual" ? "Anual" : "Mensual"}\n\n`;
    
    if (selectedProposalPlans.length > 0) {
      text += `DETALLE DE PLANES SELECCIONADOS:\n`;
      selectedProposalPlans.forEach(plan => {
        text += `* Plan: ${plan.nombre.toUpperCase()} (${plan.tipoPlan.toUpperCase()})\n`;
      });
    } else if (viewedPlanObj) {
      text += `DETALLE DE PLANES SELECCIONADOS:\n`;
      text += `* Plan: ${viewedPlanObj.nombre.toUpperCase()} (${tipoPlan.toUpperCase()})\n`;
    }

    if (allSelectedAddons.length > 0) {
      text += `MÓDULOS ADICIONALES :\n`;
      allSelectedAddons.forEach(addon => {
        const addonTotal = addon.precio * addon.cantidad;
        const cleanName = addon.nombre.replace(/^ADD-ON:\s*/i, '').toUpperCase();
        text += `* ${cleanName} x${addon.cantidad}: $${addonTotal.toFixed(2)}\n`;
        if (addon.observaciones) {
          text += `  Obs: ${addon.observaciones}\n`;
        }
      });
    }

    if (selectedSignatures.length > 0) {
      text += `FIRMAS ELECTRÓNICAS (SRI):\n`;
      selectedSignatures.forEach(sig => {
        const sigTotal = sig.precio * sig.cantidad;
        const sigName = `${sig.tipo} (${sig.vigencia})`.toUpperCase();
        text += `* Firma: ${sigName} x${sig.cantidad}: $${sigTotal.toFixed(2)}\n`;
      });
    }

    text += `\nRESUMEN FINANCIERO:\n`;
    text += `* Valor a cancelar con impuestos: $${grandTotal.toFixed(2)} USD\n`;

    if (hasAnyPaymentMethod) {
      text += `\nFORMAS DE PAGO:\n`;
      if (payCashEnabled) {
        text += `* Efectivo o Transferencia: $${cashFinalTotal.toFixed(2)} USD${payCashDiscountPct > 0 ? ` (Desc. ${payCashDiscountPct}%: -$${cashDiscountAmount.toFixed(2)})` : ""}\n`;
      }
      if (payCardEnabled) {
        text += `* Tarjeta de Crédito al Corriente: $${grandTotal.toFixed(2)} USD${cardOptionsLabel ? ` (${cardOptionsLabel})` : ""}\n`;
      }
      if (payDirectEnabled) {
        text += `* Crédito Directo (${payDirectMonths} ${payDirectMonths === 1 ? "mes" : "meses"}): ${payDirectMonths} ${payDirectMonths === 1 ? "cuota" : "cuotas"} de $${directMonthlyInstallment.toFixed(2)} USD — Total: $${directTotalWithInterest.toFixed(2)} USD${payDirectInterestPct > 0 ? ` (Interés extra: ${payDirectInterestPct}%)` : ""}\n`;
      }
      if (payAbonoEnabled) {
        const pctLabel = abonoEffectivePct > 0 ? ` (${abonoEffectivePct % 1 === 0 ? abonoEffectivePct.toFixed(0) : abonoEffectivePct.toFixed(1)}%)` : "";
        text += `* Abono inicial${pctLabel}: $${abonoEffectiveValue.toFixed(2)} USD — Saldo restante: $${abonoRemaining.toFixed(2)} USD en ${payAbonoMonths} ${payAbonoMonths === 1 ? "mes adicional" : "meses adicionales"} de $${abonoMonthlyInstallment.toFixed(2)} USD/mes\n`;
      }
    }

    text += `Quedamos a su entera disposición para cualquier inquietud.`;
    
    return text;
  };

  const copyToClipboard = () => {
    const text = generateProposalText();
    navigator.clipboard.writeText(text);
    setQuoteCopied(true);
    setTimeout(() => setQuoteCopied(false), 3000);
  };

  const shareOnWhatsApp = () => {
    const text = generateProposalText();
    const cleanPhone = advisorPhone.replace(/[\s+]/g, "");
    const encodedText = encodeURIComponent(text);
    const url = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    window.open(url, "_blank");
    setQuoteShared(true);
    setTimeout(() => setQuoteShared(false), 3000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Str = reader.result as string;
        setCustomLogo(base64Str);
        setCustomLogoName(file.name);
        setIsCustomLogoActive(true);
        
        const img = new window.Image();
        img.onload = () => {
          setLogoDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.src = base64Str;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetToDefaultLogo = () => {
    setCustomLogo(DEFAULT_UPCONTA_LOGO);
    setCustomLogoName("Logo UpConta Principal");
    setIsCustomLogoActive(false);
    setLogoDimensions(null);
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Str = reader.result as string;
        setPdfBgImage(base64Str);
        setPdfBgImageName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  // OFFICIAL TECHNICAL SHEET PDF GENERATION (FICHA TÉCNICA OFICIAL DE PLAN - UPCONTA)
  const handleGenerarFichaPlanPDF = (planToPrint?: Plan | null, conPrecio: boolean = true) => {
    const plan = planToPrint || viewedPlanObj;
    if (!plan) return;

    const pdf = new jsPDF("p", "mm", "a4");
    const PAGE_W = 210;
    const PAGE_H = 297;
    const MX = 14;
    const CONTENT_W = PAGE_W - (MX * 2); // 182mm

    // Draw clean white background
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

    // Top Header: UpConta Logo on Left
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 520;
      canvas.height = 130;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 520, 130);
        ctx.font = "900 102px system-ui, -apple-system, BlinkMacSystemFont, 'Montserrat', sans-serif";
        ctx.fillStyle = "#FF5500";
        ctx.fillText("Up", 10, 92);

        ctx.fillStyle = "#0B2545";
        ctx.fillText("Conta", 152, 92);

        ctx.save();
        ctx.translate(426, 12);
        ctx.strokeStyle = "#FF5500";
        ctx.lineWidth = 18;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.moveTo(12, 50);
        ctx.lineTo(52, 50);
        ctx.arcTo(68, 50, 68, 34, 16);
        ctx.lineTo(68, 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(50, 22);
        ctx.lineTo(68, 4);
        ctx.lineTo(86, 22);
        ctx.stroke();
        ctx.restore();

        const logoData = canvas.toDataURL("image/png");
        pdf.addImage(logoData, "PNG", MX, 11, 48, 12);
      }
    } catch (e) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(22);
      pdf.setTextColor(255, 85, 0);
      pdf.text("Up", MX, 21);
      pdf.setTextColor(11, 37, 69);
      pdf.text("Conta", MX + 12, 21);
    }

    // Top Header: Right aligned Official Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(11, 37, 69);
    pdf.text("FICHA TÉCNICA OFICIAL DE PLAN", PAGE_W - MX, 14, { align: "right" });

    pdf.setFontSize(15);
    pdf.setTextColor(11, 37, 69);
    pdf.text(plan.nombre.toUpperCase(), PAGE_W - MX, 20.5, { align: "right" });

    const todayFormatted = new Date().toLocaleDateString("es-EC", { day: "2-digit", month: "2-digit", year: "numeric" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`UPCONTA • ECUADOR • ${todayFormatted}`, PAGE_W - MX, 25.5, { align: "right" });

    // Blue Accent separator line
    pdf.setDrawColor(11, 37, 69);
    pdf.setLineWidth(0.7);
    pdf.line(MX, 28.5, PAGE_W - MX, 28.5);

    // ==========================================
    // 2 TOP BOXES SIDE BY SIDE (y = 32)
    // ==========================================
    const boxTopY = 32;
    const boxW = (CONTENT_W - 6) / 2; // 88mm
    const boxH = 43;
    const box1X = MX;
    const box2X = MX + boxW + 6;

    const metrics = extractQuickMetrics(plan.modulos);

    // BOX 1: ESPECIFICACIONES & LÍMITES
    pdf.setFillColor(11, 37, 69);
    pdf.rect(box1X, boxTopY, boxW, 6.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text("ESPECIFICACIONES & LÍMITES", box1X + (boxW / 2), boxTopY + 4.5, { align: "center" });

    // Border
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.rect(box1X, boxTopY, boxW, boxH, "S");

    // Spec Rows
    const specRows = [
      { label: "Plan:", value: plan.nombre },
      { label: "Categoría / Tier:", value: plan.tier.toUpperCase() },
      { label: "Comprobantes SRI:", value: metrics.comprobantes || (plan.comprobantes || "Comprobantes Ilimitados") },
      { label: "Usuarios Habilitados:", value: metrics.usuarios || (plan.usuarios || "1 Usuario") },
      { label: "Límite Empresas / RUC:", value: plan.ruc ? `${plan.ruc} Empresas` : (metrics.empresas || "1 Empresa") }
    ];

    let rowY = boxTopY + 11.5;
    specRows.forEach((r, idx) => {
      if (idx % 2 === 1) {
        pdf.setFillColor(248, 250, 252);
        pdf.rect(box1X + 0.5, rowY - 3.5, boxW - 1, 6.8, "F");
      }
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(11, 37, 69);
      pdf.text(r.label, box1X + 3.5, rowY);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(30, 41, 59);
      pdf.text(r.value, box1X + boxW - 3.5, rowY, { align: "right" });

      rowY += 7;
    });

    // BOX 2: DESGLOSE FINANCIERO OFICIAL (or COMERCIAL)
    pdf.setFillColor(11, 37, 69);
    pdf.rect(box2X, boxTopY, boxW, 6.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text(conPrecio ? "DESGLOSE FINANCIERO OFICIAL" : "DESGLOSE COMERCIAL OFICIAL", box2X + (boxW / 2), boxTopY + 4.5, { align: "center" });

    // Border
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.rect(box2X, boxTopY, boxW, boxH, "S");

    const isMonthly = tipoPlan === "erp" && billingCycle === "monthly";
    const basePrice = isMonthly ? plan.precio : (tipoPlan === "erp" ? (plan.precioAnual || plan.precio * 12) : (plan.precioAnual || plan.precio));
    const modalidad = isMonthly ? "Pago Mensual" : "Pago Anual";
    const iva = basePrice * 0.15;
    const total = basePrice + iva;

    if (conPrecio) {
      const finRows = [
        { label: "Precio Base Plan:", value: `$${basePrice.toFixed(2)} USD` },
        { label: "Modalidad de Pago:", value: modalidad },
        { label: "IVA Ecuador (15%):", value: `$${iva.toFixed(2)} USD` }
      ];

      let finY = boxTopY + 13;
      finRows.forEach((r, idx) => {
        if (idx % 2 === 1) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(box2X + 0.5, finY - 3.5, boxW - 1, 7.5, "F");
        }
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7.5);
        pdf.setTextColor(11, 37, 69);
        pdf.text(r.label, box2X + 3.5, finY);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7.5);
        pdf.setTextColor(30, 41, 59);
        pdf.text(r.value, box2X + boxW - 3.5, finY, { align: "right" });

        finY += 7.5;
      });

      // Highlight Total Bar at bottom of box 2
      const totalBarY = boxTopY + boxH - 7.5;
      pdf.setFillColor(11, 37, 69);
      pdf.rect(box2X, totalBarY, boxW, 7.5, "F");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(255, 255, 255);
      pdf.text("TOTAL ESTIMADO CON IVA", box2X + 3.5, totalBarY + 5);

      pdf.setFontSize(9.5);
      pdf.setTextColor(251, 191, 36); // Yellow accent
      pdf.text(`$${total.toFixed(2)} USD`, box2X + boxW - 3.5, totalBarY + 5, { align: "right" });
    } else {
      const comRows = [
        { label: "Modalidad de Pago:", value: modalidad },
        { label: "Disponibilidad:", value: "Inmediata (100% Cloud)" },
        { label: "Cotización Comercial:", value: "Consultar con Asesor" }
      ];

      let finY = boxTopY + 13;
      comRows.forEach((r, idx) => {
        if (idx % 2 === 1) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(box2X + 0.5, finY - 3.5, boxW - 1, 7.5, "F");
        }
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7.5);
        pdf.setTextColor(11, 37, 69);
        pdf.text(r.label, box2X + 3.5, finY);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7.5);
        pdf.setTextColor(30, 41, 59);
        pdf.text(r.value, box2X + boxW - 3.5, finY, { align: "right" });

        finY += 7.5;
      });

      const totalBarY = boxTopY + boxH - 7.5;
      pdf.setFillColor(11, 37, 69);
      pdf.rect(box2X, totalBarY, boxW, 7.5, "F");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(255, 255, 255);
      pdf.text("ALCANCE Y COBERTURA", box2X + 3.5, totalBarY + 5);

      pdf.setFontSize(8.5);
      pdf.setTextColor(251, 191, 36);
      pdf.text("UPCONTA ECUADOR", box2X + boxW - 3.5, totalBarY + 5, { align: "right" });
    }

    // ==========================================
    // SECTION BELOW: DESGLOSE DE MÓDULOS TRONCALES
    // ==========================================
    const modSectionY = boxTopY + boxH + 5; // ~80mm
    pdf.setFillColor(11, 37, 69);
    pdf.rect(MX, modSectionY, CONTENT_W, 6.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text(`DESGLOSE DE MÓDULOS TRONCALES INCLUIDOS EN EL PLAN (${plan.nombre.toUpperCase()})`, PAGE_W / 2, modSectionY + 4.5, { align: "center" });

    const modulosList = MODULOS_POR_TIER[plan.tier] || ["ADMINISTRATIVO", "PRODUCCIÓN"];
    const contentStartY = modSectionY + 9;

    if (modulosList.length <= 2) {
      // 2 Wide Columns
      const colW = (CONTENT_W - 5) / 2; // ~88.5mm
      modulosList.forEach((modName, idx) => {
        const colX = MX + (idx * (colW + 5));
        const subList = DETALLE_SUBMODULOS[modName] || [];

        // Header pill
        pdf.setFillColor(11, 37, 69);
        pdf.rect(colX, contentStartY, colW, 5.5, "F");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);
        pdf.text(`MÓDULO: ${modName.toUpperCase()}`, colX + (colW / 2), contentStartY + 3.8, { align: "center" });

        // Items container
        let subY = contentStartY + 9.5;
        subList.forEach((subItem) => {
          const cleanItem = subItem.replace(/^##/, "").trim();
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(6.8);
          pdf.setTextColor(30, 41, 59);
          pdf.text(`• ${cleanItem}`, colX + 3, subY);
          subY += 4.5;
        });

          const totalBoxH = 142;
          pdf.setDrawColor(203, 213, 225);
          pdf.setLineWidth(0.3);
          pdf.rect(colX, contentStartY, colW, totalBoxH, "S");
        });
      } else if (modulosList.length === 3) {
        // 3 Columns
        const colW = (CONTENT_W - 6) / 3; // ~58mm
        modulosList.forEach((modName, idx) => {
          const colX = MX + (idx * (colW + 3));
          const subList = DETALLE_SUBMODULOS[modName] || [];

          pdf.setFillColor(11, 37, 69);
          pdf.rect(colX, contentStartY, colW, 5.5, "F");
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(6.8);
          pdf.setTextColor(255, 255, 255);
          pdf.text(`MÓDULO: ${modName.toUpperCase()}`, colX + (colW / 2), contentStartY + 3.8, { align: "center" });

          let subY = contentStartY + 9.5;
          subList.forEach((subItem) => {
            const cleanItem = subItem.replace(/^##/, "").trim();
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(6.5);
            pdf.setTextColor(30, 41, 59);
            pdf.text(`• ${cleanItem}`, colX + 2.5, subY);
            subY += 4.2;
          });

          const totalBoxH = 142;
          pdf.setDrawColor(203, 213, 225);
          pdf.setLineWidth(0.3);
          pdf.rect(colX, contentStartY, colW, totalBoxH, "S");
        });
      } else {
        // 4 or more modules: 3 Columns Grid with vertical packing
        const colW = (CONTENT_W - 6) / 3;
        const colPositions = [MX, MX + colW + 3, MX + (colW * 2) + 6];
        const colYTracker = [contentStartY, contentStartY, contentStartY];

        modulosList.forEach((modName) => {
          let targetCol = 0;
          if (colYTracker[1] < colYTracker[targetCol]) targetCol = 1;
          if (colYTracker[2] < colYTracker[targetCol]) targetCol = 2;

          const colX = colPositions[targetCol];
          const cardStartY = colYTracker[targetCol];
          const subList = DETALLE_SUBMODULOS[modName] || [];

          pdf.setFillColor(11, 37, 69);
          pdf.rect(colX, cardStartY, colW, 5, "F");
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(6.5);
          pdf.setTextColor(255, 255, 255);
          pdf.text(`MÓDULO: ${modName.toUpperCase()}`, colX + (colW / 2), cardStartY + 3.5, { align: "center" });

          let subY = cardStartY + 8.5;
          subList.forEach((subItem) => {
            const cleanItem = subItem.replace(/^##/, "").trim();
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(6);
            pdf.setTextColor(30, 41, 59);
            pdf.text(`• ${cleanItem}`, colX + 2, subY);
            subY += 3.4;
          });

          const cardH = subY - cardStartY + 1.5;
          pdf.setDrawColor(203, 213, 225);
          pdf.setLineWidth(0.3);
          pdf.rect(colX, cardStartY, colW, cardH, "S");

          colYTracker[targetCol] = cardStartY + cardH + 3;
        });
      }

      // ==========================================
      // SECCIÓN OFICIAL DE DATOS DEL ASESOR ASIGNADO (y = 241)
      // ==========================================
      const asesorBoxY = 241;
      const asesorBoxH = 34;

      pdf.setFillColor(11, 37, 69);
      pdf.rect(MX, asesorBoxY, CONTENT_W, 6.5, "F");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(255, 255, 255);
      pdf.text("DATOS DEL ASESOR COMERCIAL ASIGNADO — UPCONTA ECUADOR", PAGE_W / 2, asesorBoxY + 4.5, { align: "center" });

      pdf.setFillColor(248, 250, 252);
      pdf.rect(MX, asesorBoxY + 6.5, CONTENT_W, asesorBoxH - 6.5, "F");
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.3);
      pdf.rect(MX, asesorBoxY, CONTENT_W, asesorBoxH, "S");

      const colAsesorW = (CONTENT_W - 4) / 3;

      // Columna 1: Asesor y Cargo
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(11, 37, 69);
      pdf.text("Asesor Comercial:", MX + 4, asesorBoxY + 12);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(234, 88, 12);
      pdf.text(advisorName || "Equipo Comercial UpConta", MX + 4, asesorBoxY + 17);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(100, 116, 139);
      pdf.text("Especialista en Soluciones Contables y ERP", MX + 4, asesorBoxY + 22);
      pdf.text("UpConta Software Cloud Ecuador", MX + 4, asesorBoxY + 26);

      // Columna 2: Contacto & WhatsApp
      const colA2X = MX + colAsesorW + 2;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(11, 37, 69);
      pdf.text("Contacto & WhatsApp:", colA2X + 2, asesorBoxY + 12);

      let displayPhone = advisorPhone || "+593 99 038 8493";
      const rawDigits = displayPhone.replace(/\D/g, "");
      if (rawDigits.length >= 9) {
        const formattedNumber = rawDigits.startsWith("593") 
          ? `+${rawDigits.replace(/(\d{3})(\d{2})(\d{3})(\d{4})/, "$1 $2 $3 $4")}`
          : `+593 ${rawDigits.replace(/^0/, "").replace(/(\d{2})(\d{3})(\d{4})/, "$1 $2 $3")}`;
        displayPhone = formattedNumber;
      }
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.5);
      pdf.setTextColor(15, 23, 42);
      pdf.text(displayPhone, colA2X + 2, asesorBoxY + 17);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(100, 116, 139);
      pdf.text(advisorEmail ? `Email: ${advisorEmail}` : "Horario: Lunes a Viernes 08:30 - 18:00", colA2X + 2, asesorBoxY + 22);
      pdf.text("Atención personalizada y soporte continuo", colA2X + 2, asesorBoxY + 26);

      // Columna 3: Soporte & Garantía
      const colA3X = MX + (colAsesorW * 2) + 4;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(11, 37, 69);
      pdf.text("Soporte & Garantía:", colA3X + 2, asesorBoxY + 12);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(30, 41, 59);
      pdf.text("• www.upconta.com", colA3X + 2, asesorBoxY + 16.5);
      pdf.text("• Soporte técnico incluido 100% Cloud", colA3X + 2, asesorBoxY + 20.5);
      pdf.text("• Actualizaciones tributarias SRI garantizadas", colA3X + 2, asesorBoxY + 24.5);
      pdf.text("• Validez de cotización: 15 días calendario", colA3X + 2, asesorBoxY + 28.5);

      // ==========================================
      // FOOTER
      // ==========================================
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.4);
      pdf.line(MX, 280, PAGE_W - MX, 280);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(11, 37, 69);
      pdf.text("UPCONTA — PLATAFORMA INTEGRAL DE SOFTWARE CONTABLE Y ERP", PAGE_W / 2, 284.5, { align: "center" });

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text("Documento oficial emitido por UpConta para distribución y demostración técnica", PAGE_W / 2, 288.5, { align: "center" });

    const safePlanName = plan.nombre.replace(/[^a-zA-Z0-9]/g, "-");
    const priceSuffix = conPrecio ? "ConPrecio" : "SinPrecio";
    pdf.save(`Ficha-Tecnica-${safePlanName}-${priceSuffix}.pdf`);
  };

  // COMPLETE MULTI-PLAN BROCHURE PDF GENERATION (BROCHURE OFICIAL POR CATEGORÍA)
  const handleGenerarBrochurePDF = (targetCategory?: "facturacion" | "erp" | "contador" | "cloud" | string) => {
    const categoryKey = (targetCategory || tipoPlan) as "facturacion" | "erp" | "contador" | "cloud";
    const plansToInclude = PLANES_DATA[categoryKey] || [];
    if (plansToInclude.length === 0) {
      alert("No se encontraron planes disponibles para esta categoría.");
      return;
    }

    const pdf = new jsPDF("p", "mm", "a4");
    const PAGE_W = 210;
    const PAGE_H = 297;
    const MX = 14;
    const CONTENT_W = PAGE_W - (MX * 2); // 182mm
    const todayFormatted = new Date().toLocaleDateString("es-EC", { day: "2-digit", month: "2-digit", year: "numeric" });
    const totalPages = 1;

    // Helper: Draw UpConta Vector/Canvas Logo
    const drawUpContaLogo = (doc: jsPDF, x: number = MX, y: number = 11) => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 520;
        canvas.height = 130;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, 520, 130);
          ctx.font = "900 102px system-ui, -apple-system, BlinkMacSystemFont, 'Montserrat', sans-serif";
          ctx.fillStyle = "#FF5500";
          ctx.fillText("Up", 10, 92);

          ctx.fillStyle = "#0B2545";
          ctx.fillText("Conta", 152, 92);

          ctx.save();
          ctx.translate(426, 12);
          ctx.strokeStyle = "#FF5500";
          ctx.lineWidth = 18;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          ctx.beginPath();
          ctx.moveTo(12, 50);
          ctx.lineTo(52, 50);
          ctx.arcTo(68, 50, 68, 34, 16);
          ctx.lineTo(68, 10);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(50, 22);
          ctx.lineTo(68, 4);
          ctx.lineTo(86, 22);
          ctx.stroke();
          ctx.restore();

          const logoData = canvas.toDataURL("image/png");
          doc.addImage(logoData, "PNG", x, y, 48, 12);
        }
      } catch {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(255, 85, 0);
        doc.text("Up", x, y + 10);
        doc.setTextColor(11, 37, 69);
        doc.text("Conta", x + 12, y + 10);
      }
    };

    // Helper: Draw Advisor and Bottom Official Footer
    const drawAdvisorAndFooter = (doc: jsPDF, pageNum: number) => {
      const asesorBoxY = 241;
      const asesorBoxH = 34;

      doc.setFillColor(11, 37, 69);
      doc.rect(MX, asesorBoxY, CONTENT_W, 6.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text("DATOS DEL ASESOR COMERCIAL ASIGNADO — UPCONTA ECUADOR", PAGE_W / 2, asesorBoxY + 4.5, { align: "center" });

      doc.setFillColor(248, 250, 252);
      doc.rect(MX, asesorBoxY + 6.5, CONTENT_W, asesorBoxH - 6.5, "F");
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.rect(MX, asesorBoxY, CONTENT_W, asesorBoxH, "S");

      const colAsesorW = (CONTENT_W - 4) / 3;

      // Col 1: Asesor y Cargo
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(11, 37, 69);
      doc.text("Asesor Comercial:", MX + 4, asesorBoxY + 12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(234, 88, 12);
      doc.text(advisorName || "Equipo Comercial UpConta", MX + 4, asesorBoxY + 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text("Especialista en Soluciones Contables y ERP", MX + 4, asesorBoxY + 22);
      doc.text("UpConta Software Cloud Ecuador", MX + 4, asesorBoxY + 26);

      // Col 2: Contacto & WhatsApp
      const colA2X = MX + colAsesorW + 2;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(11, 37, 69);
      doc.text("Contacto & WhatsApp:", colA2X + 2, asesorBoxY + 12);

      let displayPhone = advisorPhone || "+593 99 038 8493";
      const rawDigits = displayPhone.replace(/\D/g, "");
      if (rawDigits.length >= 9) {
        const formattedNumber = rawDigits.startsWith("593") 
          ? `+${rawDigits.replace(/(\d{3})(\d{2})(\d{3})(\d{4})/, "$1 $2 $3 $4")}`
          : `+593 ${rawDigits.replace(/^0/, "").replace(/(\d{2})(\d{3})(\d{4})/, "$1 $2 $3")}`;
        displayPhone = formattedNumber;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(displayPhone, colA2X + 2, asesorBoxY + 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(advisorEmail ? `Email: ${advisorEmail}` : "Horario: Lunes a Viernes 08:30 - 18:00", colA2X + 2, asesorBoxY + 22);
      doc.text("Atención personalizada y soporte continuo", colA2X + 2, asesorBoxY + 26);

      // Col 3: Soporte & Garantía
      const colA3X = MX + (colAsesorW * 2) + 4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(11, 37, 69);
      doc.text("Soporte & Garantía:", colA3X + 2, asesorBoxY + 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(30, 41, 59);
      doc.text("• www.upconta.com", colA3X + 2, asesorBoxY + 16.5);
      doc.text("• Soporte técnico incluido 100% Cloud", colA3X + 2, asesorBoxY + 20.5);
      doc.text("• Actualizaciones tributarias SRI garantizadas", colA3X + 2, asesorBoxY + 24.5);
      doc.text("• Validez de cotización: 15 días calendario", colA3X + 2, asesorBoxY + 28.5);

      // Bottom official footer
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.4);
      doc.line(MX, 280, PAGE_W - MX, 280);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(11, 37, 69);
      doc.text("UPCONTA — PLATAFORMA INTEGRAL DE SOFTWARE CONTABLE Y ERP", PAGE_W / 2, 284.5, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Documento oficial emitido por UpConta • Pág. ${pageNum} de ${totalPages}`, PAGE_W / 2, 288.5, { align: "center" });
    };

    // Category Titles & Info
    let catTitle = "FACTURACIÓN ELECTRÓNICA & COMPROBANTES SRI";
    let catFileTitle = "Facturacion-Electronica";
    let catDesc = "Planes de facturación electrónica inmediata autorizada por el SRI, proformas, cotizaciones, notas de crédito, guías de remisión, catálogo de productos y app móvil.";

    if (categoryKey === "erp") {
      catTitle = "SISTEMAS ERP ADMINISTRATIVO COMPLETO";
      catFileTitle = "ERP-Administrativo";
      catDesc = "Soluciones ERP 100% Cloud: contabilidad bajo NIIF, nómina ecuatoriana, inventarios multibodega, tesorería, conciliaciones bancarias, punto de venta y restaurantes.";
    } else if (categoryKey === "contador") {
      catTitle = "PLANES PARA CONTADORES & ESTUDIOS CONTABLES";
      catFileTitle = "Planes-Contadores";
      catDesc = "Planes multi-empresa y multi-RUC para profesionales y firmas contables. Gestión tributaria automatizada (ATS, 103, 104), balances consolidados y estados financieros.";
    } else if (categoryKey === "cloud") {
      catTitle = "SERVIDORES ERP VPS CLOUD ENTERPRISE";
      catFileTitle = "ERP-Cloud-Enterprise";
      catDesc = "Infraestructura dedicada en la nube con base de datos independiente, alta transaccionalidad, multi-RUC y soporte prioritario especializado.";
    }

    // ==========================================
    // PAGE 1: RESUMEN EJECUTIVO & MATRIZ COMPARATIVA
    // ==========================================
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

    drawUpContaLogo(pdf, MX, 11);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text("BROCHURE OFICIAL DE PLANES & SERVICIOS", PAGE_W - MX, 14, { align: "right" });

    pdf.setFontSize(13);
    pdf.setTextColor(11, 37, 69);
    pdf.text(catTitle, PAGE_W - MX, 20.5, { align: "right" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`UPCONTA • ECUADOR • ${todayFormatted}`, PAGE_W - MX, 25.5, { align: "right" });

    // Separator line
    pdf.setDrawColor(11, 37, 69);
    pdf.setLineWidth(0.7);
    pdf.line(MX, 28.5, PAGE_W - MX, 28.5);

    // Intro Banner Card
    pdf.setFillColor(241, 245, 249);
    pdf.roundedRect(MX, 32, CONTENT_W, 16, 2, 2, "F");
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(MX, 32, CONTENT_W, 16, 2, 2, "S");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text(`ALCANCE Y COBERTURA OFICIAL: ${catTitle}`, MX + 4, 37.5);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(6.8);
    pdf.setTextColor(71, 85, 105);
    const descLines = pdf.splitTextToSize(catDesc, CONTENT_W - 8);
    pdf.text(descLines, MX + 4, 42.5);

    // Comparative Table Title Header
    const tableStartY = 51.5;
    pdf.setFillColor(11, 37, 69);
    pdf.rect(MX, tableStartY, CONTENT_W, 6.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text("MATRIZ COMPARATIVA Y LISTA OFICIAL DE PRECIOS", PAGE_W / 2, tableStartY + 4.5, { align: "center" });

    // Table Column Headers
    const colH = 6;
    const thY = tableStartY + 6.5;
    pdf.setFillColor(226, 232, 240);
    pdf.rect(MX, thY, CONTENT_W, colH, "F");
    pdf.setDrawColor(203, 213, 225);
    pdf.rect(MX, thY, CONTENT_W, colH, "S");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(6.5);
    pdf.setTextColor(15, 23, 42);

    const cX_Plan = MX + 3;
    const cX_Tier = MX + 42;
    const cX_Comp = MX + 76;
    const cX_User = MX + 108;
    const cX_Ruc = MX + 128;
    const cX_Base = MX + 148;
    const cX_Total = MX + CONTENT_W - 3;

    pdf.text("PLAN / MODELO", cX_Plan, thY + 4.2);
    pdf.text("TIER", cX_Tier, thY + 4.2);
    pdf.text("COMPROBANTES SRI", cX_Comp, thY + 4.2);
    pdf.text("USUARIOS", cX_User, thY + 4.2);
    pdf.text("RUCs", cX_Ruc, thY + 4.2);
    pdf.text("PRECIO BASE", cX_Base, thY + 4.2);
    pdf.text("TOTAL C/IVA (15%)", cX_Total, thY + 4.2, { align: "right" });

    // Render Table Rows
    let currentTrY = thY + colH;
    const rowHeight = plansToInclude.length > 6 ? 10.5 : 12;

    plansToInclude.forEach((p, idx) => {
      if (idx % 2 === 1) {
        pdf.setFillColor(248, 250, 252);
        pdf.rect(MX, currentTrY, CONTENT_W, rowHeight, "F");
      }
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.rect(MX, currentTrY, CONTENT_W, rowHeight, "S");

      const metrics = extractQuickMetrics(p.modulos);

      // Plan Name
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.setTextColor(11, 37, 69);
      pdf.text(p.nombre, cX_Plan, currentTrY + 4.5);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(5.8);
      pdf.setTextColor(100, 116, 139);
      const modCount = p.modulos.length;
      pdf.text(`${modCount} módulos incluidos`, cX_Plan, currentTrY + 8);

      // Tier
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.2);
      pdf.setTextColor(51, 65, 85);
      pdf.text(p.tier.replace(/_/g, " ").toUpperCase(), cX_Tier, currentTrY + 6);

      // Comprobantes
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.2);
      pdf.setTextColor(30, 41, 59);
      const compLabel = categoryKey === "contador" 
        ? (p.tier === "contador_tax" ? "Tax Ilimitado SRI" : (p.comprobantes || "Opcional / SRI")) 
        : (metrics.comprobantes || (p.comprobantes || "Ilimitados"));
      pdf.text(compLabel, cX_Comp, currentTrY + 6);

      // Usuarios
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6.2);
      pdf.setTextColor(30, 41, 59);
      pdf.text(metrics.usuarios || (p.usuarios || "1 Usuario"), cX_User, currentTrY + 6);

      // Empresas / RUCs
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(6.2);
      pdf.setTextColor(11, 37, 69);
      const rucLabel = p.ruc ? `${p.ruc}` : (p.valor === "ilimitadas" || p.valor === "tax_ilimitado" ? "Ilimitadas" : (p.valor ? `${p.valor} RUC` : (metrics.empresas || "1 RUC")));
      pdf.text(rucLabel, cX_Ruc, currentTrY + 6);

      // Precios
      if (categoryKey === "erp") {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(6.2);
        pdf.setTextColor(30, 41, 59);
        pdf.text(`$${p.precio.toFixed(2)}/m`, cX_Base, currentTrY + 4.5);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(5.8);
        pdf.setTextColor(100, 116, 139);
        const anualBase = p.precioAnual || (p.precio * 12);
        pdf.text(`($${anualBase.toFixed(2)}/año)`, cX_Base, currentTrY + 8.2);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7.2);
        pdf.setTextColor(234, 88, 12);
        pdf.text(`$${(anualBase * 1.15).toFixed(2)} USD`, cX_Total, currentTrY + 6, { align: "right" });
      } else {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(6.5);
        pdf.setTextColor(30, 41, 59);
        pdf.text(`$${p.precio.toFixed(2)} USD`, cX_Base, currentTrY + 6);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7.2);
        pdf.setTextColor(234, 88, 12);
        const totalConIva = p.precio * 1.15;
        pdf.text(`$${totalConIva.toFixed(2)} USD`, cX_Total, currentTrY + 6, { align: "right" });
      }

      currentTrY += rowHeight;
    });

    // 3 Feature Cards under table
    const cardY = currentTrY + 3.5;
    const cardW = (CONTENT_W - 6) / 3;
    const cardH = 22;

    const cards = [
      {
        title: "INFRAESTRUCTURA 100% CLOUD",
        desc: "Acceso seguro 24/7 sin instalaciones locales. Respaldo automático y disponibilidad de datos garantizada."
      },
      {
        title: "NORMATIVA SRI ACTUALIZADA",
        desc: "Cumplimiento tributario vigente en Ecuador con soporte permanente para cambios en leyes y formatos."
      },
      {
        title: "SOPORTE Y CAPACITACIÓN",
        desc: "Acompañamiento especializado, asistencia técnica por WhatsApp y entrenamientos continuos incluidos."
      }
    ];

    cards.forEach((c, cIdx) => {
      const cX = MX + (cIdx * (cardW + 3));
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(cX, cardY, cardW, cardH, 1.5, 1.5, "F");
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.3);
      pdf.roundedRect(cX, cardY, cardW, cardH, 1.5, 1.5, "S");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(6.2);
      pdf.setTextColor(11, 37, 69);
      pdf.text(c.title, cX + 2.5, cardY + 5);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(5.5);
      pdf.setTextColor(71, 85, 105);
      const lines = pdf.splitTextToSize(c.desc, cardW - 5);
      pdf.text(lines, cX + 2.5, cardY + 9.5);
    });

    drawAdvisorAndFooter(pdf, 1);

    pdf.save(`Brochure-UpConta-${catFileTitle}.pdf`);
  };

  // HIGH-FIDELITY PDF PROPOSAL GENERATION (jsPDF)
  const handleGenerarPDF = () => {
    if (!clientName.trim()) {
      alert("Por favor ingrese el Nombre o Empresa del cliente.");
      return;
    }

    const pdf = new jsPDF("p", "mm", "a4");
    const PAGE_W = 210;
    const PAGE_H = 297;
    const MX = 14;

    // Retrieve customized colors or fallback to UpConta theme
    const C_PRIMARY: [number, number, number] = hexToRgb(pdfBgColor);
    const C_SECONDARY: [number, number, number] = hexToRgb(pdfTitleColor);
    const C_TEXT_DIM: [number, number, number] = hexToRgb(pdfSubtitleColor);
    const C_LIGHT_ROW: [number, number, number] = [245, 248, 251];
    const C_WHITE: [number, number, number] = [255, 255, 255];
    const C_BORDER: [number, number, number] = [180, 198, 211];
    const C_GRID_BORDER: [number, number, number] = [203, 213, 225];
    const C_DARK_TEXT: [number, number, number] = [15, 23, 42]; // Deep slate for 100% legibility on light fills

    // Compute contrast for dark vs light header fills to guarantee 100% legibility
    const primaryLuma = 0.299 * C_PRIMARY[0] + 0.587 * C_PRIMARY[1] + 0.114 * C_PRIMARY[2];
    const C_HEADER_TEXT: [number, number, number] = primaryLuma < 165 ? [255, 255, 255] : [15, 23, 42];
    const C_BANNER_PRICE: [number, number, number] = primaryLuma < 165 ? [255, 255, 255] : [11, 37, 69];

    // Frame/Border & Background Drawing helper
    const drawPageStructure = () => {
      // Clean background
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

      // Custom Background Watermark Image covering both pages if configured
      if (pdfBgImage) {
        try {
          (pdf as any).setGState(new (pdf as any).GState({ opacity: pdfBgOpacity }));
          pdf.addImage(pdfBgImage, "JPEG", 0, 0, PAGE_W, PAGE_H);
          (pdf as any).setGState(new (pdf as any).GState({ opacity: 1.0 }));
        } catch (err) {
          console.error("Error drawing background image watermark:", err);
          try {
            (pdf as any).setGState(new (pdf as any).GState({ opacity: 1.0 }));
          } catch (e) {}
        }
      }

      // Draw elegant subtle border frame
      pdf.setDrawColor(...C_BORDER);
      pdf.setLineWidth(0.4);
      pdf.roundedRect(6, 6, PAGE_W - 12, PAGE_H - 12, 4, 4, "S");

      // Corner accent highlight boxes (Premium UpConta editorial look)
      pdf.setDrawColor(...C_SECONDARY);
      pdf.setLineWidth(1.4);
      const s = 12;
      // Top-right corner highlight
      pdf.line(PAGE_W - 10 - s, 10, PAGE_W - 10, 10);
      pdf.line(PAGE_W - 10, 10, PAGE_W - 10, 10 + s);
      // Bottom-left corner highlight
      pdf.line(10, PAGE_H - 10, 10 + s, PAGE_H - 10);
      pdf.line(10, PAGE_H - 10 - s, 10, PAGE_H - 10);
    };

    // Helper: Draw list key-values in summary
    const drawMetaItem = (lbl: string, val: string, x: number, y: number) => {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10.5);
      pdf.setTextColor(...C_DARK_TEXT);
      pdf.text(lbl, x, y);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10.5);
      pdf.setTextColor(51, 65, 85);
      pdf.text(val, x + pdf.getTextWidth(lbl) + 1.5, y);
    };

    // ----------------- PAGE 1 -----------------
    drawPageStructure();

    // 1. Brand Logo Header Area (Larger size on Page 1)
    let logoH = 0;
    if (customLogo) {
      try {
        let logoData = customLogo;
        if (customLogo === DEFAULT_UPCONTA_LOGO || customLogo.endsWith(".svg")) {
          logoData = getUpContaLogoPngDataUrl();
        }
        let logoW = 65; // enlarged default (was 45)
        logoH = 32; // enlarged default (was 22)
        if (logoDimensions) {
          const aspect = logoDimensions.width / logoDimensions.height;
          // Bound within max-width 78mm and max-height 38mm (was 55 / 26)
          if (aspect > 78 / 38) {
            logoW = 78;
            logoH = 78 / aspect;
          } else {
            logoH = 38;
            logoW = 38 * aspect;
          }
        }
        // Embed the base64 custom client logo keeping its aspect ratio
        pdf.addImage(logoData, "PNG", MX, 8, logoW, logoH);
      } catch (e) {
        logoH = 16;
      }
    } else {
      logoH = 16;
    }

    // Right-aligned Proposal Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.setTextColor(...C_PRIMARY);
    pdf.text("PROPUESTA COMERCIAL", PAGE_W - MX, 22, { align: "right" });

    // Dynamic Header divider line ALWAYS positioned strictly below the logo
    const logoBottomY = customLogo ? (8 + logoH) : 22;
    const lineY = Math.max(30, logoBottomY + 4);

    pdf.setDrawColor(...C_PRIMARY);
    pdf.setLineWidth(0.8);
    pdf.line(MX, lineY, PAGE_W - MX, lineY);

    // 2. Client Identity Header Block
    const clientText = clientRuc ? `${clientName.toUpperCase()} - RUC ${clientRuc}` : clientName.toUpperCase();
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11.5);
    pdf.setTextColor(...C_PRIMARY);
    pdf.text(clientText, PAGE_W / 2, lineY + 8, { align: "center" });

    // Secondary spacer line
    pdf.setDrawColor(...C_BORDER);
    pdf.setLineWidth(0.3);
    pdf.line(MX, lineY + 12, PAGE_W - MX, lineY + 12);

    // 3. Technical Metadata Column Left
    let dy = lineY + 19;
    const colLeftX = MX;

    const formattedDate = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

    const hasPromoEmprendeSig = selectedSignatures.some(s => s.tipo.toUpperCase().includes("PROMO EMPRENDE"));

    const planNameText = selectedProposalPlans.length > 0 
      ? selectedProposalPlans.map(p => `${p.nombre} (${p.tipoPlan.toUpperCase()})`).join(", ")
      : hasPromoEmprendeSig
      ? "PROMO EMPRENDE (PLAN UP LIGHT + FIRMA ELECTRÓNICA)"
      : viewedPlanObj ? `${viewedPlanObj.nombre} (${tipoPlan.toUpperCase()})` : "COTIZACIÓN BASE";
    drawMetaItem("Planes Seleccionados: ", planNameText, colLeftX, dy);
    dy += 7;

    let primaryPlanObj: Plan | null = viewedPlanObj;
    if (selectedProposalPlans.length > 0) {
      const firstSelected = selectedProposalPlans[0];
      const foundInCat = (PLANES_DATA[firstSelected.tipoPlan] || []).find(
        item => item.nombre.toLowerCase() === firstSelected.nombre.toLowerCase()
      );
      if (foundInCat) {
        primaryPlanObj = foundInCat;
      }
    }
    let metrics = primaryPlanObj ? extractQuickMetrics(primaryPlanObj.modulos) : { comprobantes: "Ilimitados", usuarios: "Ilimitados", empresas: "" };
    if (hasPromoEmprendeSig && selectedProposalPlans.length === 0) {
      metrics = { comprobantes: "70 Comprobantes al año", usuarios: "1 Usuario", empresas: "" };
    }

    drawMetaItem("Comprobantes: ", metrics.comprobantes, colLeftX, dy);
    dy += 7;
    drawMetaItem("Usuarios: ", metrics.usuarios, colLeftX, dy);
    dy += 7;

    if (metrics.empresas) {
      drawMetaItem("Límite de Empresas: ", metrics.empresas, colLeftX, dy);
      dy += 7;
    }

    drawMetaItem("Fecha Emisión: ", formattedDate, colLeftX, dy);
    dy += 7;

    // 4. Detailed Line Items Table
    let tableY = dy + 5;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...C_PRIMARY);
    pdf.text("DETALLE DE LA PROPUESTA ECONÓMICA", MX, tableY);
    tableY += 4.5;

    // Columns: DESCRIPTION (80), QUANTITY (18), PRICE (20)
    const colWidths = [80, 18, 20];
    const colTitles = ["DESCRIPCIÓN", "CANTIDAD", "PRECIO UNIT."];
    let colX = MX;

    // Draw header row
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);
    colWidths.forEach((w, idx) => {
      pdf.setFillColor(...C_PRIMARY);
      pdf.setDrawColor(...C_PRIMARY);
      pdf.rect(colX, tableY, w, 7, "FD");
      pdf.setTextColor(...C_HEADER_TEXT);
      pdf.text(colTitles[idx], colX + w / 2, tableY + 4.5, { align: "center" });
      colX += w;
    });
    tableY += 7;

    // Effective plans for PDF table (also supports PLAN CONTADOR FULL X10 when selected directly in Simulador)
    const fallbackFullX10Plan =
      selectedProposalPlans.length === 0 &&
      !hasPromoEmprendeSig &&
      viewedPlanObj?.tier === "contador_full_x10"
        ? [{
            id: "fallback-full-x10",
            tipoPlan: "contador" as const,
            nombre: viewedPlanObj.nombre,
            precioBase: viewedPlanObj.precio,
            precioPersonalizado: customPlanPrice,
            cantidad: calcQuantity || 1,
            billingCycle,
            cycleLabel: "/anual"
          }]
        : [];
    const pdfProposalPlans = selectedProposalPlans.length > 0 ? selectedProposalPlans : fallbackFullX10Plan;

    const pdfPlanSubtotal = pdfProposalPlans.reduce((sum, item) => {
      const uPrice = item.precioPersonalizado !== null ? item.precioPersonalizado : item.precioBase;
      return sum + (uPrice * item.cantidad);
    }, 0);
    const pdfPlanDiscountAmount = pdfPlanSubtotal * (planDiscountPct / 100);
    const pdfPlanNetTotal = pdfPlanSubtotal - pdfPlanDiscountAmount;
    const pdfPreTaxTotal = pdfPlanNetTotal + addonsNetTotal + signaturesSubtotal;
    const pdfTaxAmount = (pdfPlanNetTotal + addonsTaxable) * 0.15;
    const pdfGrandTotal = pdfPreTaxTotal + pdfTaxAmount;

    // Print active proposal plans
    if (pdfProposalPlans.length > 0) {
      pdfProposalPlans.forEach((p, idx) => {
        let cellX = MX;
        const unitPrice = p.precioPersonalizado !== null ? p.precioPersonalizado : p.precioBase;
        const planPrefix = p.nombre.toUpperCase().startsWith("PLAN ") ? "" : "PLAN ";
        const isFullX10 = p.nombre.toUpperCase().includes("FULL X10");
        const rowH = isFullX10 ? 11.5 : 7.5;
        const cells = [
          { text: `${planPrefix}${p.nombre.toUpperCase()} (${p.tipoPlan.toUpperCase()})`, align: "left" },
          { text: String(p.cantidad), align: "center" },
          { text: `$${unitPrice.toFixed(2)}`, align: "center" }
        ];

        cells.forEach((cell, cellIdx) => {
          pdf.setFillColor(...(idx % 2 === 1 ? C_LIGHT_ROW : C_WHITE));
          pdf.setDrawColor(...C_GRID_BORDER);
          pdf.setLineWidth(0.2);
          const cw = colWidths[cellIdx];
          pdf.rect(cellX, tableY, cw, rowH, "FD");

          pdf.setTextColor(...C_DARK_TEXT);
          pdf.setFont("helvetica", cellIdx === 0 ? "bold" : "normal");
          const textW = pdf.getTextWidth(cell.text);
          pdf.setFontSize(cellIdx === 0 && textW > cw - 4 ? 7 : 8);
          const tX = cell.align === "right" ? cellX + cw - 2.5 : cell.align === "center" ? cellX + cw / 2 : cellX + 3;
          const textY = isFullX10 && cellIdx === 0 ? tableY + 4.4 : tableY + (rowH / 2) + 1.1;
          pdf.text(cell.text, tX, textY, { align: cell.align as "left" | "center" | "right" });

          if (isFullX10 && cellIdx === 0) {
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(6.5);
            pdf.setTextColor(71, 85, 105);
            pdf.text("10 Empresas | 20 Usuarios | 2000 Comprobantes x empresa", cellX + 3, tableY + 8.9, { align: "left" });
          }
          cellX += cw;
        });
        tableY += rowH;
      });

      // Plan discount row if applicable
      if (planDiscountPct > 0) {
        let cellX = MX;
        const discountCells = [
          `DESCUENTO ESPECIAL PLAN BASE (${planDiscountPct}%)`,
          "",
          `-$${pdfPlanDiscountAmount.toFixed(2)}`
        ];
        discountCells.forEach((text, cellIdx) => {
          pdf.setFillColor(254, 242, 242); // soft red bg
          pdf.setDrawColor(252, 165, 165);
          pdf.setLineWidth(0.2);
          const cw = colWidths[cellIdx];
          pdf.rect(cellX, tableY, cw, 7, "FD");

          pdf.setTextColor(185, 28, 28); // deep red text
          pdf.setFont("helvetica", cellIdx === 0 ? "bolditalic" : "bold");
          pdf.setFontSize(8);
          const tX = cellIdx === 0 ? cellX + 3 : cellX + cw / 2;
          pdf.text(text, tX, tableY + 4.5, { align: cellIdx === 0 ? "left" : "center" });
          cellX += cw;
        });
        tableY += 7;
      }
    }

    // Addons table rows (includes custom "OTRO" add-on with description & observations)
    if (allSelectedAddons.length > 0) {
      allSelectedAddons.forEach((addon, idx) => {
        let cellX = MX;
        let cleanAddonName = addon.nombre.replace(/^ADD-ON:\s*/i, '').trim().toUpperCase();
        
        // Detailed voucher info for contador additional plans (Light, Base, Power)
        if (!addon.isOtro) {
          if (cleanAddonName === "UP LIGHT" || cleanAddonName.includes("LIGHT")) {
            cleanAddonName = "UP LIGHT (70 COMPROBANTES)";
          } else if (cleanAddonName === "UP BASE" || cleanAddonName.includes("BASE")) {
            cleanAddonName = "UP BASE (500 COMPROBANTES)";
          } else if (cleanAddonName === "UP POWER" || cleanAddonName.includes("POWER")) {
            cleanAddonName = "UP POWER (COMPROBANTES ILIMITADOS)";
          }
        }

        const obsText = addon.observaciones?.trim() ? `Observaciones: ${addon.observaciones.trim()}` : "";
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        const titleLines: string[] = pdf.splitTextToSize(cleanAddonName, colWidths[0] - 6);
        let obsLines: string[] = [];
        if (obsText) {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(6.5);
          obsLines = pdf.splitTextToSize(obsText, colWidths[0] - 6);
        }

        const isMultiline = titleLines.length > 1 || obsLines.length > 0;
        const rowH = isMultiline
          ? Math.max(9.5, 4.2 + titleLines.length * 3.8 + (obsLines.length > 0 ? 1.4 + obsLines.length * 3.1 : 0) + 2)
          : 7.5;

        const cells = [
          { text: cleanAddonName, align: "left" },
          { text: String(addon.cantidad), align: "center" },
          { text: `$${addon.precio.toFixed(2)}`, align: "center" }
        ];

        cells.forEach((cell, cellIdx) => {
          const isOdd = idx % 2 === 1;
          pdf.setFillColor(...(isOdd ? C_LIGHT_ROW : C_WHITE));
          pdf.setDrawColor(...C_GRID_BORDER);
          pdf.setLineWidth(0.2);
          const cw = colWidths[cellIdx];
          pdf.rect(cellX, tableY, cw, rowH, "FD");

          if (cellIdx === 0 && isMultiline) {
            pdf.setTextColor(...C_DARK_TEXT);
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(8);
            let innerY = tableY + 4.5;
            titleLines.forEach((line) => {
              pdf.text(line, cellX + 3, innerY, { align: "left" });
              innerY += 3.8;
            });
            if (obsLines.length > 0) {
              innerY += 0.6;
              pdf.setFont("helvetica", "normal");
              pdf.setFontSize(6.5);
              pdf.setTextColor(71, 85, 105);
              obsLines.forEach((line) => {
                pdf.text(line, cellX + 3, innerY, { align: "left" });
                innerY += 3.1;
              });
            }
          } else {
            pdf.setTextColor(...C_DARK_TEXT);
            pdf.setFont("helvetica", cellIdx === 0 ? "bold" : "normal");
            const textW = pdf.getTextWidth(cell.text);
            pdf.setFontSize(cellIdx === 0 && textW > cw - 4 ? 7 : 8);
            const tX = cell.align === "right" ? cellX + cw - 2.5 : cell.align === "center" ? cellX + cw / 2 : cellX + 3;
            const tY = isMultiline ? tableY + 5.2 : tableY + 4.8;
            pdf.text(cell.text, tX, tY, { align: cell.align as "left" | "center" | "right" });
          }
          cellX += cw;
        });
        tableY += rowH;
      });
    }

    // Signatures table rows
    if (selectedSignatures.length > 0) {
      selectedSignatures.forEach((sig, idx) => {
        let cellX = MX;
        const isPromo = sig.tipo.toUpperCase().includes("PROMO EMPRENDE");
        const cleanSigName = isPromo 
          ? `PROMO EMPRENDE (${sig.vigencia} - FIRMA ELECTRÓNICA + PLAN LIGHT)`
          : `${sig.tipo} (${sig.vigencia})`.replace(/^FIRMA:\s*/i, '').toUpperCase();
        const cells = [
          { text: cleanSigName, align: "left" },
          { text: String(sig.cantidad), align: "center" },
          { text: `$${sig.precio.toFixed(2)}`, align: "center" }
        ];

        cells.forEach((cell, cellIdx) => {
          const isOdd = idx % 2 === 1;
          pdf.setFillColor(...(isOdd ? C_LIGHT_ROW : C_WHITE));
          pdf.setDrawColor(...C_GRID_BORDER);
          pdf.setLineWidth(0.2);
          const cw = colWidths[cellIdx];
          pdf.rect(cellX, tableY, cw, 7.5, "FD");

          pdf.setTextColor(...C_DARK_TEXT);
          pdf.setFont("helvetica", cellIdx === 0 ? "bold" : "normal");
          const textW = pdf.getTextWidth(cell.text);
          pdf.setFontSize(cellIdx === 0 && textW > cw - 4 ? 7 : 8);
          const tX = cell.align === "right" ? cellX + cw - 2.5 : cell.align === "center" ? cellX + cw / 2 : cellX + 3;
          pdf.text(cell.text, tX, tableY + 4.8, { align: cell.align as "left" | "center" | "right" });
          cellX += cw;
        });
        tableY += 7.5;
      });
    }

    // 5. Side-by-Side Financial Summary Card (Right column on Page 1)
    const boxX = MX + 118 + 5;
    const boxW = PAGE_W - MX - boxX;
    const boxY = Math.max(54, lineY + 14);
    const boxH = Math.max(tableY - boxY, 48);
    const boxBottomY = boxY + boxH;

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(...C_PRIMARY);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(boxX, boxY, boxW, boxH, 2, 2, "FD");

    // Title inside box
    pdf.setFillColor(...C_PRIMARY);
    pdf.rect(boxX + 0.2, boxY + 0.2, boxW - 0.4, 7.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(...C_HEADER_TEXT);
    pdf.text("RESUMEN DE INVERSIÓN", boxX + boxW / 2, boxY + 5.2, { align: "center" });

    // Financial line items inside box
    let boxLineY = boxY + 14;
    const drawBoxLine = (label: string, value: string, isTotal = false) => {
      pdf.setFont("helvetica", isTotal ? "bold" : "normal");
      pdf.setFontSize(isTotal ? 9.5 : 8);
      pdf.setTextColor(...(isTotal ? C_DARK_TEXT : [51, 65, 85] as [number, number, number]));
      pdf.text(label, boxX + 3, boxLineY);
      
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(isTotal ? 10.5 : 8.5);
      pdf.setTextColor(...C_DARK_TEXT);
      pdf.text(value, boxX + boxW - 3, boxLineY, { align: "right" });
      boxLineY += 5.5;
    };

    if (pdfPlanSubtotal > 0) {
      drawBoxLine("Subtotal Plan:", `$${pdfPlanSubtotal.toFixed(2)}`);
      if (planDiscountPct > 0) drawBoxLine(`Desc. Plan (${planDiscountPct}%):`, `-$${pdfPlanDiscountAmount.toFixed(2)}`);
    }
    
    if (allSelectedAddons.length > 0) {
      drawBoxLine("Subtotal Adicionales:", `$${addonsSubtotal.toFixed(2)}`);
    }

    if (selectedSignatures.length > 0) {
      drawBoxLine("Subtotal Firmas SRI:", `$${signaturesSubtotal.toFixed(2)}`);
    }

    pdf.setDrawColor(...C_BORDER);
    pdf.setLineWidth(0.2);
    pdf.line(boxX + 2, boxLineY - 2, boxX + boxW - 2, boxLineY - 2);
    boxLineY += 1.5;

    drawBoxLine("Subtotal Neto:", `$${pdfPreTaxTotal.toFixed(2)}`);
    drawBoxLine("IVA (15%):", `$${pdfTaxAmount.toFixed(2)}`);
    
    pdf.setDrawColor(...C_PRIMARY);
    pdf.setLineWidth(0.4);
    pdf.line(boxX + 1.5, boxLineY - 2.5, boxX + boxW - 1.5, boxLineY - 2.5);
    boxLineY += 2;

    // Large banner total at the bottom of the card
    pdf.setFillColor(...C_PRIMARY);
    pdf.rect(boxX + 0.2, boxBottomY - 10, boxW - 0.4, 9.8, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(...C_HEADER_TEXT);
    pdf.text("TOTAL USD", boxX + 4, boxBottomY - 4);
    
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(...C_BANNER_PRICE);
    pdf.text(`$${pdfGrandTotal.toFixed(2)}`, boxX + boxW - 4, boxBottomY - 4, { align: "right" });

    // 5.5. Formas de Pago block if any option is enabled
    const contentBottomY = Math.max(tableY, boxBottomY);
    let nextY = contentBottomY + 6;

    if (hasAnyPaymentMethod) {
      const pdfCashDiscount = pdfGrandTotal * (payCashDiscountPct / 100);
      const pdfCashFinal = Math.max(0, pdfGrandTotal - pdfCashDiscount);
      const pdfDirectInterest = pdfGrandTotal * (payDirectInterestPct / 100);
      const pdfDirectTotal = pdfGrandTotal + pdfDirectInterest;
      const pdfDirectQuota = payDirectMonths > 0 ? pdfDirectTotal / payDirectMonths : pdfDirectTotal;
      const pdfAbonoVal = payAbonoMode === "pct"
        ? pdfGrandTotal * (payAbonoPct / 100)
        : payAbonoValue;
      const pdfAbonoPct = payAbonoMode === "pct"
        ? payAbonoPct
        : (pdfGrandTotal > 0 ? (payAbonoValue / pdfGrandTotal) * 100 : 0);
      const pdfAbonoRemaining = Math.max(0, pdfGrandTotal - pdfAbonoVal);
      const pdfAbonoQuota = payAbonoMonths > 0 ? pdfAbonoRemaining / payAbonoMonths : pdfAbonoRemaining;

      const paymentRows: Array<{ title: string; detail: string; amount: string }> = [];
      if (payCashEnabled) {
        paymentRows.push({
          title: "EFECTIVO O TRANSFERENCIA",
          detail: payCashDiscountPct > 0
            ? `Descuento especial del ${payCashDiscountPct}% (-$${pdfCashDiscount.toFixed(2)} USD)`
            : "Pago de contado o transferencia bancaria directa",
          amount: `$${pdfCashFinal.toFixed(2)} USD`
        });
      }
      if (payCardEnabled) {
        paymentRows.push({
          title: "TARJETA DE CRÉDITO (AL CORRIENTE)",
          detail: cardOptionsLabel ? `Tarjetas aceptadas: ${cardOptionsLabel}` : "Pago corriente con tarjeta de crédito",
          amount: `$${pdfGrandTotal.toFixed(2)} USD`
        });
      }
      if (payDirectEnabled) {
        paymentRows.push({
          title: `CRÉDITO DIRECTO (${payDirectMonths} ${payDirectMonths === 1 ? "MES" : "MESES"})`,
          detail: `${payDirectMonths} ${payDirectMonths === 1 ? "cuota mensual" : "cuotas mensuales"} de $${pdfDirectQuota.toFixed(2)} USD${payDirectInterestPct > 0 ? ` • Interés extra ${payDirectInterestPct}% (+$${pdfDirectInterest.toFixed(2)})` : " • Sin interés"}`,
          amount: `$${pdfDirectTotal.toFixed(2)} USD`
        });
      }
      if (payAbonoEnabled) {
        const pctStr = pdfAbonoPct > 0 ? ` (${pdfAbonoPct % 1 === 0 ? pdfAbonoPct.toFixed(0) : pdfAbonoPct.toFixed(1)}%)` : "";
        paymentRows.push({
          title: `ABONO${pctStr} + ${payAbonoMonths} ${payAbonoMonths === 1 ? "MES ADICIONAL" : "MESES ADICIONALES"}`,
          detail: `Abono inicial: $${pdfAbonoVal.toFixed(2)} USD • Saldo: $${pdfAbonoRemaining.toFixed(2)} USD en ${payAbonoMonths} ${payAbonoMonths === 1 ? "cuota" : "cuotas"} de $${pdfAbonoQuota.toFixed(2)} USD`,
          amount: `$${pdfAbonoQuota.toFixed(2)}/mes`
        });
      }

      const payHeaderH = 6;
      const payRowH = paymentRows.length >= 4 ? 7.4 : 8.2;
      const payBoxH = payHeaderH + paymentRows.length * payRowH;

      if (nextY + payBoxH <= 239.5) {
        const fullW = PAGE_W - 2 * MX;
        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(...C_PRIMARY);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(MX, nextY, fullW, payBoxH, 1.5, 1.5, "FD");

        pdf.setFillColor(...C_PRIMARY);
        pdf.rect(MX + 0.2, nextY + 0.2, fullW - 0.4, payHeaderH, "F");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(...C_HEADER_TEXT);
        pdf.text("FORMAS DE PAGO", MX + 4, nextY + 4.2);

        let pRowY = nextY + payHeaderH;
        const titleOffsetY = payRowH >= 8 ? 3.4 : 3.0;
        const detailOffsetY = payRowH >= 8 ? 6.8 : 6.1;
        const amountOffsetY = payRowH >= 8 ? 5.2 : 4.7;
        paymentRows.forEach((pRow, pIdx) => {
          if (pIdx % 2 === 1) {
            pdf.setFillColor(...C_LIGHT_ROW);
            pdf.rect(MX + 0.3, pRowY, fullW - 0.6, payRowH - 0.2, "F");
          }
          if (pIdx > 0) {
            pdf.setDrawColor(...C_GRID_BORDER);
            pdf.setLineWidth(0.15);
            pdf.line(MX + 1, pRowY, PAGE_W - MX - 1, pRowY);
          }

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(7.5);
          pdf.setTextColor(...C_PRIMARY);
          pdf.text(pRow.title, MX + 3.5, pRowY + titleOffsetY);

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(6.8);
          pdf.setTextColor(71, 85, 105);
          const maxDetailW = fullW - 42;
          const detailLines = pdf.splitTextToSize(pRow.detail, maxDetailW);
          pdf.text(detailLines[0] || pRow.detail, MX + 3.5, pRowY + detailOffsetY);

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(8.5);
          pdf.setTextColor(...C_DARK_TEXT);
          pdf.text(pRow.amount, PAGE_W - MX - 3.5, pRowY + amountOffsetY, { align: "right" });

          pRowY += payRowH;
        });

        nextY += payBoxH + 5;
      }
    } else {
      nextY = contentBottomY + 11;
    }

    // (Client Notes / Condiciones Especiales moved to Page 2 — Ficha Técnica, before modules)

    // 7. Signature Footer Executive Section - Formato Oficial Datos del Asesor Asignado
    const asesorBoxY = 241;
    const asesorBoxH = 34;
    const CONTENT_W = PAGE_W - (MX * 2);

    pdf.setFillColor(11, 37, 69);
    pdf.rect(MX, asesorBoxY, CONTENT_W, 6.5, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text("DATOS DEL ASESOR COMERCIAL ASIGNADO — UPCONTA ECUADOR", PAGE_W / 2, asesorBoxY + 4.5, { align: "center" });

    pdf.setFillColor(248, 250, 252);
    pdf.rect(MX, asesorBoxY + 6.5, CONTENT_W, asesorBoxH - 6.5, "F");
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.3);
    pdf.rect(MX, asesorBoxY, CONTENT_W, asesorBoxH, "S");

    const colAsesorW = (CONTENT_W - 4) / 3;

    // Asesor Column 1: Asesor y Cargo
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text("Asesor Comercial:", MX + 4, asesorBoxY + 12);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(234, 88, 12); // Orange
    pdf.text(advisorName || "Equipo Comercial UpConta", MX + 4, asesorBoxY + 17);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Especialista en Soluciones Contables y ERP", MX + 4, asesorBoxY + 22);
    pdf.text("UpConta Software Cloud Ecuador", MX + 4, asesorBoxY + 26);

    // Asesor Column 2: WhatsApp y Atención
    const colA2X = MX + colAsesorW + 2;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text("Contacto & WhatsApp:", colA2X + 2, asesorBoxY + 12);

    let displayPhone = advisorPhone || "+593 99 038 8493";
    const rawDigits = displayPhone.replace(/\D/g, "");
    if (rawDigits.length >= 9) {
      const formattedNumber = rawDigits.startsWith("593") 
        ? `+${rawDigits.replace(/(\d{3})(\d{2})(\d{3})(\d{4})/, "$1 $2 $3 $4")}`
        : `+593 ${rawDigits.replace(/^0/, "").replace(/(\d{2})(\d{3})(\d{4})/, "$1 $2 $3")}`;
      displayPhone = formattedNumber;
    }
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(15, 23, 42);
    pdf.text(displayPhone, colA2X + 2, asesorBoxY + 17);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(100, 116, 139);
    pdf.text(advisorEmail ? `Email: ${advisorEmail}` : "Horario: Lunes a Viernes 08:30 - 18:00", colA2X + 2, asesorBoxY + 22);
    pdf.text("Atención personalizada y soporte continuo", colA2X + 2, asesorBoxY + 26);

    // Asesor Column 3: Garantía y Emisión
    const colA3X = MX + (colAsesorW * 2) + 4;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text("Soporte & Garantía:", colA3X + 2, asesorBoxY + 12);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(30, 41, 59);
    pdf.text("• www.upconta.com", colA3X + 2, asesorBoxY + 16.5);
    pdf.text("• Soporte técnico incluido 100% Cloud", colA3X + 2, asesorBoxY + 20.5);
    pdf.text("• Actualizaciones tributarias SRI garantizadas", colA3X + 2, asesorBoxY + 24.5);
    pdf.text("• Validez de cotización: 15 días calendario", colA3X + 2, asesorBoxY + 28.5);

    // Bottom official statement
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.4);
    pdf.line(MX, 280, PAGE_W - MX, 280);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);
    pdf.setTextColor(11, 37, 69);
    pdf.text("UPCONTA — PLATAFORMA INTEGRAL DE SOFTWARE CONTABLE Y ERP", PAGE_W / 2, 285, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(6.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Documento oficial emitido por UpConta para distribución y demostración técnica", PAGE_W / 2, 289, { align: "center" });

    // ----------------- PAGE 2: TECHNICAL DETAILS -----------------
    pdf.addPage();
    drawPageStructure();

    // Logo on secondary page (checks for customLogo) - enlarged size
    let p2LogoH = 0;
    if (customLogo) {
      try {
        let logoData = customLogo;
        if (customLogo === DEFAULT_UPCONTA_LOGO || customLogo.endsWith(".svg")) {
          logoData = getUpContaLogoPngDataUrl();
        }
        let logoW = 55; // enlarged default (was 38)
        p2LogoH = 25; // enlarged default (was 18)
        if (logoDimensions) {
          const aspect = logoDimensions.width / logoDimensions.height;
          // Bound within max-width 65mm and max-height 30mm (was 45 / 22)
          if (aspect > 65 / 30) {
            logoW = 65;
            p2LogoH = 65 / aspect;
          } else {
            p2LogoH = 30;
            logoW = 30 * aspect;
          }
        }
        pdf.addImage(logoData, "PNG", MX, 8, logoW, p2LogoH);
      } catch (e) {
        p2LogoH = 16;
      }
    } else {
      p2LogoH = 16;
    }

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);
    pdf.setTextColor(...C_PRIMARY);
    pdf.text("FICHA TÉCNICA Y COBERTURA DE MÓDULOS", PAGE_W - MX, 17, { align: "right" });

    // Dynamic Header divider line ALWAYS positioned strictly below the logo on Page 2
    const p2LogoBottomY = customLogo ? (8 + p2LogoH) : 18;
    const p2LineY = Math.max(25, p2LogoBottomY + 4);

    pdf.setDrawColor(...C_PRIMARY);
    pdf.setLineWidth(0.5);
    pdf.line(MX, p2LineY, PAGE_W - MX, p2LineY);

    // Grid layout for 3 columns on Page 2
    const numCols = 3;
    const colW = (PAGE_W - 2 * MX - 8) / numCols;
    const colGap = 4;
    let cardY = p2LineY + 7;

    // Notas o Condiciones Especiales on Page 2 (Ficha Técnica, before modules) - Font size 12, up to 1500 chars
    if (clientNotes.trim()) {
      const noteText = clientNotes.trim().slice(0, 1500);
      const noteMaxWidth = PAGE_W - 2 * MX - 10;
      const noteFontSize = 12;
      const noteLineHeight = 5.4;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(noteFontSize);
      const allNoteLines: string[] = pdf.splitTextToSize(noteText, noteMaxWidth);

      let lineIdx = 0;
      let isFirstChunk = true;

      while (lineIdx < allNoteLines.length) {
        const headerOffset = isFirstChunk ? 10 : 5;
        const availableH = (PAGE_H - 14) - cardY - headerOffset - 4;
        const maxLinesHere = Math.max(1, Math.floor(availableH / noteLineHeight));
        const chunkLines = allNoteLines.slice(lineIdx, lineIdx + maxLinesHere);
        const boxHeight = headerOffset + (chunkLines.length * noteLineHeight) + 3.5;

        pdf.setFillColor(254, 252, 232); // light cream background
        pdf.setDrawColor(234, 179, 8); // amber border
        pdf.setLineWidth(0.4);
        pdf.roundedRect(MX, cardY, PAGE_W - 2 * MX, boxHeight, 2, 2, "FD");

        if (isFirstChunk) {
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(noteFontSize);
          pdf.setTextColor(15, 23, 42);
          pdf.text("NOTAS O CONDICIONES ESPECIALES:", MX + 5, cardY + 7);
        }

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(noteFontSize);
        pdf.setTextColor(30, 41, 59);
        let textY = cardY + (isFirstChunk ? 13.5 : 7.5);
        chunkLines.forEach((line) => {
          pdf.text(line, MX + 5, textY, { align: "left" });
          textY += noteLineHeight;
        });

        cardY += boxHeight + 7;
        lineIdx += chunkLines.length;
        isFirstChunk = false;

        if (lineIdx < allNoteLines.length) {
          pdf.addPage();
          drawPageStructure();

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(14);
          pdf.setTextColor(...C_PRIMARY);
          pdf.text("FICHA TÉCNICA Y COBERTURA DE MÓDULOS", PAGE_W - MX, 17, { align: "right" });

          const contLineY = 25;
          pdf.setDrawColor(...C_PRIMARY);
          pdf.setLineWidth(0.5);
          pdf.line(MX, contLineY, PAGE_W - MX, contLineY);
          cardY = contLineY + 7;
        }
      }
    }

    // Collect unique modules to display technical cards on Page 2
    const moduleSet = new Set<string>();

    // 1. From selected proposal plans (or viewed plan if none selected)
    if (selectedProposalPlans.length > 0) {
      selectedProposalPlans.forEach(p => {
        let planObj: Plan | undefined;
        Object.values(PLANES_DATA).forEach(planList => {
          const found = planList.find(item => item.nombre.toLowerCase() === p.nombre.toLowerCase());
          if (found) planObj = found;
        });
        const tier = planObj?.tier || (p.tipoPlan === "erp" ? "erp_start" : "basico");
        const mods = MODULOS_POR_TIER[tier] || [];
        mods.forEach(m => moduleSet.add(m));
      });
    } else if (hasPromoEmprendeSig) {
      // Include Plan Light modules (70 comprobantes, 1 usuario) + Impuestos
      const mods = MODULOS_POR_TIER["basico_sin_impuestos"] || [];
      mods.forEach(m => moduleSet.add(m));
      moduleSet.add("IMPUESTOS");
    } else if (viewedPlanObj) {
      const mods = MODULOS_POR_TIER[viewedPlanObj.tier] || [];
      mods.forEach(m => moduleSet.add(m));
    } else {
      (MODULOS_POR_TIER["basico"] || []).forEach(m => moduleSet.add(m));
    }

    if (hasPromoEmprendeSig) {
      const mods = MODULOS_POR_TIER["basico_sin_impuestos"] || [];
      mods.forEach(m => moduleSet.add(m));
      moduleSet.add("IMPUESTOS");
    }

    // 2. From selected add-ons (Módulos Adicionales)
    selectedAddons.forEach(addon => {
      const cleanName = addon.nombre.replace(/^ADD-ON:\s*/i, '').trim().toUpperCase();
      
      if (DETALLE_SUBMODULOS[cleanName]) {
        moduleSet.add(cleanName);
      } else {
        const matchedKey = Object.keys(DETALLE_SUBMODULOS).find(
          k => k.toUpperCase() === cleanName || cleanName.includes(k.toUpperCase())
        );
        if (matchedKey) {
          moduleSet.add(matchedKey);
        } else if (cleanName.includes("LIGHT") || cleanName.includes("BASE") || cleanName.includes("POWER")) {
          const mods = MODULOS_POR_TIER["basico_sin_impuestos"] || [];
          mods.forEach(m => moduleSet.add(m));
        }
      }
    });

    const tierModules = Array.from(moduleSet);

    tierModules.forEach((modName, mIdx) => {
      const colIdx = mIdx % numCols;
      if (mIdx > 0 && colIdx === 0) {
        cardY += 66; // advance to next row height
      }

      // Check if row exceeds page height and needs a new page
      if (colIdx === 0 && cardY + 68 > PAGE_H - 10) {
        pdf.addPage();
        drawPageStructure();

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.setTextColor(...C_PRIMARY);
        pdf.text("FICHA TÉCNICA Y COBERTURA DE MÓDULOS", PAGE_W - MX, 17, { align: "right" });

        const newP2LineY = 25;
        pdf.setDrawColor(...C_PRIMARY);
        pdf.setLineWidth(0.5);
        pdf.line(MX, newP2LineY, PAGE_W - MX, newP2LineY);

        cardY = newP2LineY + 7;
      }

      const x = MX + colIdx * (colW + colGap);

      // Submodules list inside card
      const subList = DETALLE_SUBMODULOS[modName] || [];
      const itemSpacing = subList.length > 11 ? 3.6 : 4.1;
      const fontSize = subList.length > 11 ? 6.2 : 6.8;
      const calculatedCardH = Math.max(60, 11 + subList.length * itemSpacing + 2);

      // Draw single module card
      pdf.setDrawColor(...C_GRID_BORDER);
      pdf.setLineWidth(0.25);
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(x, cardY, colW, calculatedCardH, 1.5, 1.5, "FD");

      // Module header
      pdf.setFillColor(...C_PRIMARY);
      pdf.rect(x + 0.2, cardY + 0.2, colW - 0.4, 6.5, "F");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(...C_HEADER_TEXT);
      pdf.text(`MÓDULO ${modName}`, x + colW / 2, cardY + 4.5, { align: "center" });

      let itemY = cardY + 11;

      subList.forEach((itemText) => {
        if (itemText.startsWith("##")) {
          // Section header inside card
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(subList.length > 11 ? 6.5 : 7);
          pdf.setTextColor(...C_PRIMARY);
          pdf.text(itemText.replace("##", "").toUpperCase(), x + 3, itemY);
        } else {
          // Bullet point
          pdf.setFillColor(...C_PRIMARY);
          pdf.circle(x + 3.5, itemY - 1, 0.4, "F");
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(fontSize);
          pdf.setTextColor(30, 41, 59); // Crisp dark text
          pdf.text(itemText, x + 5.5, itemY);
        }
        itemY += itemSpacing;
      });
    });

    // Page 2 bottom footer block removed (does not say anything about upconta)

    // Save PDF
    const safeClientName = clientName.trim().toUpperCase().replace(/\s+/g, "-") || "CLIENTE";
    pdf.save(`Propuesta-UpConta-${safeClientName}.pdf`);
    setPdfSuccess(true);
    setTimeout(() => setPdfSuccess(false), 5000);
  };

  // Helper to filter submodules or features based on user search
  const getFilteredSubmodules = (moduleName: string) => {
    const rawList = DETALLE_SUBMODULOS[moduleName] || [];
    if (!moduleSearchQuery.trim()) return rawList;
    return rawList.filter(item => 
      item.toLowerCase().includes(moduleSearchQuery.toLowerCase())
    );
  };

  if (accessProfile === null) {
    return <CommercialLockScreen onUnlock={handleUnlockWithCode} />;
  }

  return (
    <div id="app-root" className="min-h-screen bg-[#f4f6f9] text-slate-800 font-sans selection:bg-[#0B2545]/20 antialiased pb-20">
      
      {/* Top Header Navigation */}
      <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-2.5">
          
          {/* Top Row: Logo & Platform Name + Top Right Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            
            {/* Logo & Platform Name */}
            <div className="flex items-center gap-3 shrink-0">
              <DynamicBrandLogo activeTab={activeTab} accessProfile={accessProfile} size="lg" className="shrink-0" />
              <div className="hidden sm:block h-8 w-[1px] bg-slate-200"></div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full animate-pulse ${
                    accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456" || activeTab === "firmas" ? "bg-amber-500" : "bg-orange-500"
                  }`}></span>
                  <span className="uppercase tracking-widest text-[9.5px] font-black text-[#0B2545]">
                    {accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456"
                      ? (activeTab === "firmas"
                          ? "Firmas Electrónicas.ec by: anf"
                          : activeTab === "cuentas"
                          ? "Cuenta Bancaria Oficial ANFAC Ecuador"
                          : activeTab === "dashboard"
                          ? "Dashboard Métricas Firmas ANF"
                          : activeTab === "ventas"
                          ? "Ventas Firmas Electrónicas (ANF AC)"
                          : activeTab === "reporte_firmas"
                          ? "Reporte Comercial Firmas Electrónicas (ANF AC)"
                          : "Firmas Electrónicas ANFAC")
                      : accessProfile === "180890" || accessProfile === "170622"
                      ? (activeTab === "cuentas"
                          ? "Cuenta Bancaria Oficial UpConta S.A.S."
                          : activeTab === "dashboard"
                          ? "Dashboard Comercial UpConta"
                          : activeTab === "ventas"
                          ? "Registro de Ventas UpConta S.A.S."
                          : activeTab === "reporte_upconta"
                          ? "Reporte Comercial UpConta Ecuador"
                          : activeTab === "simulador"
                          ? "Cotizador Empresarial UpConta"
                          : activeTab === "contador"
                          ? "Calculadora Plan Contador UpConta"
                          : activeTab === "links"
                          ? "Tutoriales & Enlaces UpConta"
                          : activeTab === "mensajes"
                          ? "Respuestas Rápidas Comerciales"
                          : activeTab === "brochures"
                          ? "Brochures Oficiales para Descarga"
                          : "Plataforma Empresarial UpConta")
                      : (activeTab === "dashboard"
                          ? "Dashboard General Consolidado (UpConta & ANF)"
                          : activeTab === "reporte_upconta"
                          ? "Reporte Comercial UpConta Ecuador"
                          : activeTab === "reporte_firmas"
                          ? "Reporte Comercial Firmas Electrónicas (ANF AC)"
                          : activeTab === "firmas"
                          ? "Firmas Electrónicas.ec by: anf"
                          : activeTab === "cuentas"
                          ? "Cuentas Bancarias Oficiales ANF & UpConta"
                          : activeTab === "brochures"
                          ? "Brochures Oficiales para Descarga"
                          : activeTab === "simulador"
                          ? "Cotizador Empresarial UpConta & ANF"
                          : activeTab === "contador"
                          ? "Calculadora Plan Contador UpConta"
                          : activeTab === "ventas"
                          ? "Ventas UpConta & ANF AC"
                          : activeTab === "rally"
                          ? "Rally Dakar de Ventas UpConta & ANF"
                          : activeTab === "links"
                          ? "Tutoriales & Enlaces UpConta"
                          : activeTab === "mensajes"
                          ? "Respuestas Rápidas Comerciales"
                          : "Dashboard General Consolidado UpConta & ANF")}
                  </span>
                </div>
                <h1 className="text-xs font-bold tracking-tight text-slate-600 mt-0.5">
                  {accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456"
                    ? (activeTab === "firmas"
                        ? "Certificación Digital & Firmas SRI"
                        : activeTab === "cuentas"
                        ? "Datos Oficiales para Depósito o Transferencia"
                        : activeTab === "dashboard"
                        ? "Métricas Estadísticas & Comisiones Firmas"
                        : activeTab === "ventas"
                        ? "Registro Oficial de Ventas Firmas"
                        : activeTab === "reporte_firmas"
                        ? "Presentación Ejecutiva y Embudo Comercial ANF AC"
                        : "Certificación Digital & Firmas SRI")
                    : activeTab === "firmas"
                    ? "Certificación Digital & Firmas SRI"
                    : activeTab === "cuentas"
                    ? "Datos Oficiales para Depósito o Transferencia"
                    : activeTab === "simulador"
                    ? "Simulador Interactivo de Precios"
                    : activeTab === "contador"
                    ? "Calculadora Entorno UpConta"
                    : activeTab === "ventas"
                    ? "Registro Oficial de Ventas"
                    : activeTab === "dashboard"
                    ? "Métricas Estadísticas & Comisiones"
                    : activeTab === "reporte_upconta"
                    ? "Presentación Ejecutiva y Embudo Comercial UpConta"
                    : activeTab === "reporte_firmas"
                    ? "Presentación Ejecutiva y Embudo Comercial ANF AC"
                    : activeTab === "rally"
                    ? "Ruta de Carrera & Metas de Vendedores"
                    : activeTab === "links"
                    ? "Biblioteca Oficial de Videos de Soporte y Capacitación"
                    : activeTab === "mensajes"
                    ? "Plantillas y Respuestas Rápidas para Clientes"
                    : activeTab === "brochures"
                    ? "Descarga de Brochures PDF Oficiales"
                    : "Fichas Técnicas & Cotizador"}
                </h1>
              </div>
            </div>

            {/* Top Right Controls: Billing toggle + Profile Badge + Unlock Input with OK Button */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
              {/* Active Profile Badge (Discrete, no raw codes visible) */}
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black tracking-wide border shadow-2xs">
                {accessProfile === "180890" || accessProfile === "170622" ? (
                  <span className="bg-orange-100 text-orange-800 border border-orange-300 px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-orange-600" />
                    <span>Perfil UpConta</span>
                  </span>
                ) : accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456" ? (
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <FileCheck className="w-3 h-3 text-amber-600" />
                    <span>Perfil Firmas ANF</span>
                  </span>
                ) : accessProfile === "0000" ? (
                  <span className="bg-blue-100 text-[#0B2545] border border-blue-300 px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-blue-600" />
                    <span>Perfil Gerencial</span>
                  </span>
                ) : null}
              </div>

              {/* Quick billing cycle toggle - only shown when on Plan tab and ERP plan selected */}
              {isUnlocked && activeTab === "plan" && tipoPlan === "erp" && (
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-2xs shrink-0">
                  <button
                    onClick={() => setBillingCycle("monthly")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      billingCycle === "monthly" 
                        ? "bg-[#0B2545] text-white shadow" 
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Pago Mensual
                  </button>
                  <button
                    onClick={() => setBillingCycle("annual")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                      billingCycle === "annual" 
                        ? "bg-[#0B2545] text-white shadow" 
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>Pago Anual</span>
                    <span className="bg-blue-100 text-[#0B2545] border border-blue-200 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                      Anual
                    </span>
                  </button>
                </div>
              )}

              {/* Botón de sincronización con Google Sheets al lado del perfil */}
              <button
                onClick={handleSyncGoogleSheets}
                disabled={isSyncingSheets}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black transition-all shadow-2xs cursor-pointer disabled:opacity-50 shrink-0"
                title="Sincronizar toda la data de Google Sheets (Socios, Distribuidores y Ventas)"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isSyncingSheets ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">{isSyncingSheets ? "Sincronizando..." : "Sincronizar Sheets"}</span>
              </button>

              {/* Toast de confirmación de sincronización */}
              {syncToastMessage && (
                <div className="fixed top-20 right-4 z-50 bg-slate-900 text-emerald-400 px-4 py-2.5 rounded-2xl shadow-2xl border border-emerald-500/50 text-xs font-bold flex items-center gap-2 animate-fade-in backdrop-blur-sm">
                  <span className="text-emerald-400">✓</span>
                  <span className="text-white">{syncToastMessage}</span>
                </div>
              )}

              {/* Unlock / Switch profile input and Lock button */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-2xs relative">
                <input
                  type="password"
                  value={accessCodeInput}
                  onChange={(e) => {
                    setAccessCodeInput(e.target.value);
                    if (codeErrorMsg) setCodeErrorMsg("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleUnlock();
                  }}
                  placeholder="Código..."
                  className="w-24 sm:w-28 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 uppercase font-mono font-bold tracking-wider focus:outline-none focus:border-[#0B2545] focus:ring-1 focus:ring-[#0B2545] placeholder:text-slate-400 placeholder:normal-case placeholder:font-sans"
                />
                <button
                  onClick={handleUnlock}
                  className="px-3 py-1 bg-[#0B2545] hover:bg-[#003566] text-white text-xs font-black rounded-lg transition-all cursor-pointer shadow-xs uppercase tracking-wider"
                  title="Cambiar perfil"
                >
                  OK
                </button>
                <button
                  onClick={handleLock}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-rose-600 text-white text-xs font-black rounded-lg transition-all cursor-pointer shadow-xs uppercase tracking-wider flex items-center justify-center"
                  title="Cerrar sesión y bloquear"
                >
                  X
                </button>

                {codeErrorMsg && (
                  <div className="absolute top-full right-0 mt-1 bg-rose-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg z-50 whitespace-nowrap">
                    {codeErrorMsg}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Underneath Logo: Tabs Header Multi-Company (NO TELEPROMPTER) */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 sm:gap-3 overflow-x-auto scrollbar-none flex-nowrap w-full">
            
            {/* PROFILE 1: 180890 (UPCONTA) */}
            {(accessProfile === "180890" || accessProfile === "170622") && (
              <>
                {/* GROUP 1: OPERATIVO */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-orange-200/80 shadow-2xs gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setActiveTab("plan");
                      setPlanSubTab("catalogo");
                    }}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "plan"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-orange-400" />
                    <span>Plan</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("brochures")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "brochures"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <FileDown className="w-3.5 h-3.5 text-orange-400" />
                    <span>Brochures</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("explorador")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "explorador"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5 text-purple-400" />
                    <span>Explorador</span>
                  </button>

                  {/* Pestaña de Reporte SOLO habilitada para la clave 180890 (no visible en 170622) */}
                  {accessProfile === "180890" && (
                    <button
                      onClick={() => setActiveTab("reporte_upconta")}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        activeTab === "reporte_upconta"
                          ? "bg-[#0B2545] text-white shadow-xs font-extrabold border border-orange-400 ring-1 ring-orange-400/50"
                          : "text-slate-700 hover:text-slate-950 hover:bg-orange-100/70"
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 text-orange-500" />
                      <span>Reporte</span>
                    </button>
                  )}
                </div>

                {/* DASHBOARD CENTER BUTTON */}
                <div className="flex items-center justify-center gap-2 shrink-0 mx-auto px-2">
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer shadow-md border-2 whitespace-nowrap ${
                      activeTab === "dashboard"
                        ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white border-amber-300 ring-2 ring-orange-400/50 scale-[1.03]"
                        : "bg-gradient-to-r from-[#0B2545] via-[#103460] to-[#0B2545] text-amber-300 hover:text-white border-orange-500/70 hover:border-orange-400 hover:scale-[1.02]"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 text-orange-400 fill-orange-400" />
                    <span className="uppercase tracking-wider font-black">Dashboard</span>
                  </button>
                </div>

                {/* GROUP 2: HERRAMIENTAS */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-2xs gap-1 shrink-0">
                  <button
                    onClick={() => setActiveTab("simulador")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "simulador"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Calculator className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Simulador</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("contador")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "contador"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                    <span>Contador</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("ventas")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "ventas"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Ventas</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("links")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "links"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Youtube className="w-3.5 h-3.5 text-rose-500" />
                    <span>Links</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("mensajes")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "mensajes"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                    <span>Mensajes</span>
                  </button>
                </div>
              </>
            )}

            {/* PROFILE 2: 1998 (FIRMAS ANF AC) */}
            {(accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456") && (
              <>
                {/* GROUP 1: OPERATIVO */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-amber-200/80 shadow-2xs gap-1 shrink-0">
                  <button
                    onClick={() => setActiveTab("firmas")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "firmas"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <FileCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Firmas</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("cuentas")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "cuentas"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <Landmark className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cuentas</span>
                  </button>

                  {/* Pestaña de Reporte SOLO habilitada para la clave 1998 (no visible en 123456) */}
                  {accessProfile === "1998" && (
                    <button
                      onClick={() => setActiveTab("reporte_firmas")}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        activeTab === "reporte_firmas"
                          ? "bg-[#0B2545] text-white shadow-xs font-extrabold border border-amber-400 ring-1 ring-amber-400/50"
                          : "text-slate-700 hover:text-slate-950 hover:bg-amber-100/70"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                      <span>Reporte</span>
                    </button>
                  )}
                </div>

                {/* DASHBOARD CENTER BUTTON */}
                <div className="flex items-center justify-center gap-2 shrink-0 mx-auto px-2">
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer shadow-md border-2 whitespace-nowrap ${
                      activeTab === "dashboard"
                        ? "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 border-amber-300 ring-2 ring-amber-400/50 scale-[1.03]"
                        : "bg-gradient-to-r from-[#0B2545] via-[#103460] to-[#0B2545] text-amber-300 hover:text-white border-amber-500/70 hover:border-amber-400 hover:scale-[1.02]"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="uppercase tracking-wider font-black">Dashboard</span>
                  </button>
                </div>

                {/* GROUP 2: VENTAS */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-2xs gap-1 shrink-0">
                  <button
                    onClick={() => setActiveTab("ventas")}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeTab === "ventas"
                        ? "bg-[#0B2545] text-white shadow-xs font-extrabold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Ventas</span>
                  </button>
                </div>
              </>
            )}

            {/* PROFILE 3: 0000 (PERFIL GERENCIAL - SOLO SE VERA EL DASHBOARD NADA MAS) */}
            {accessProfile === "0000" && (
              <div className="flex items-center justify-center gap-2 shrink-0 mx-auto px-2">
                <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-blue-200/80 shadow-xs gap-2">
                  {/* Única pestaña visible: Dashboard */}
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer shadow-xs bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white border-2 border-amber-300 ring-2 ring-orange-400/50 scale-[1.02]"
                  >
                    <BarChart3 className="w-4 h-4 text-amber-200 fill-amber-200" />
                    <span className="uppercase tracking-wider font-black">Dashboard</span>
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-6 mt-8 space-y-8">
        
        {/* ==================================== TABS: PLAN (CATALOGUE & DETAILS) ==================================== */}
        {/* ==================================== TABS: PLAN (CATALOGUE & DETAILS) ==================================== */}
        {activeTab === "plan" && (
          <div className="space-y-6 animate-fade-in">
            {/* Mini Menú de Navegación del Plan: Categorías y Sub-menú Cuentas */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-2.5 rounded-2xl shadow-xs">
              {/* Selector compacto de Tipo de Plan en una sola línea */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setPlanSubTab("catalogo");
                    setTipoPlan("facturacion");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-2xs ${
                    planSubTab === "catalogo" && tipoPlan === "facturacion"
                      ? "bg-[#0B2545] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 border border-slate-200/60"
                  }`}
                >
                  <FileText className={`w-4 h-4 ${planSubTab === "catalogo" && tipoPlan === "facturacion" ? "text-orange-400" : "text-slate-500"}`} />
                  <span>Facturación</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlanSubTab("catalogo");
                    setTipoPlan("erp");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-2xs ${
                    planSubTab === "catalogo" && tipoPlan === "erp"
                      ? "bg-[#0B2545] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 border border-slate-200/60"
                  }`}
                >
                  <Database className={`w-4 h-4 ${planSubTab === "catalogo" && tipoPlan === "erp" ? "text-orange-400" : "text-slate-500"}`} />
                  <span>ERP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlanSubTab("catalogo");
                    setTipoPlan("contador");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-2xs ${
                    planSubTab === "catalogo" && tipoPlan === "contador"
                      ? "bg-[#0B2545] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 border border-slate-200/60"
                  }`}
                >
                  <Users className={`w-4 h-4 ${planSubTab === "catalogo" && tipoPlan === "contador" ? "text-orange-400" : "text-slate-500"}`} />
                  <span>Contadores</span>
                </button>

                <div className="h-6 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>

                {/* Sub-menú Cuentas dentro de Plan */}
                <button
                  type="button"
                  onClick={() => setPlanSubTab("cuentas")}
                  className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-2xs ${
                    planSubTab === "cuentas"
                      ? "bg-[#0B2545] text-white shadow-xs"
                      : "bg-orange-50 text-orange-950 hover:bg-orange-100 border border-orange-200"
                  }`}
                >
                  <Landmark className={`w-4 h-4 ${planSubTab === "cuentas" ? "text-orange-400" : "text-orange-600"}`} />
                  <span>Cuentas Bancarias</span>
                </button>
              </div>
            </div>

            {/* VISTA 1: SUB-MENÚ CUENTAS */}
            {planSubTab === "cuentas" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-[#0B2545] via-[#003566] to-[#0B2545] text-white p-5 rounded-2xl shadow-md border border-slate-700 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl font-black shadow-sm bg-orange-500 text-white">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                        <span>Cuenta Bancaria Oficial UpConta S.A.S.</span>
                      </h2>
                      <p className="text-xs text-slate-300 font-medium">
                        Datos bancarios de Banco Pichincha para el pago de Planes Facturación, ERP Contable y Plan Contador UpConta. Copia los datos o la imagen para enviar al cliente por WhatsApp.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="max-w-2xl mx-auto">
                  <div className="bg-white border-2 border-orange-200 rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between relative overflow-hidden">
                    <div className="space-y-4">
                      <div className="bg-[#0B2545] text-white p-4 rounded-xl flex items-center justify-between border border-orange-500/30">
                        <div>
                          <h3 className="text-base font-black text-white uppercase tracking-wide flex items-center gap-2">
                            <span>Datos para pago</span>
                          </h3>
                          <span className="text-[11px] font-extrabold text-orange-400 uppercase tracking-wider block mt-0.5">
                            DEPÓSITO O TRANSFERENCIA
                          </span>
                        </div>
                        <span className="bg-orange-500 text-white font-black text-xs px-2.5 py-1 rounded-lg uppercase shadow-2xs">
                          UPCONTA S.A.S.
                        </span>
                      </div>

                      <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-200/60 space-y-2.5 text-xs text-slate-800 font-semibold">
                        <div className="flex items-start gap-1.5">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Razón Social:</span>
                            <span className="font-extrabold text-slate-900 text-sm">UPCONTA S.A.S.</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">RUC:</span>
                            <span className="font-extrabold text-slate-800">1793221216001</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Banco:</span>
                            <span className="font-extrabold text-slate-800">Banco Pichincha</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Tipo de cuenta:</span>
                            <span className="font-extrabold text-slate-800">Ahorros</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Número de Cuenta:</span>
                            <span className="font-black text-sky-700 text-base">2212935613</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Correo electrónico:</span>
                            <span className="font-bold text-slate-800">tesoreria@upconta.com</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                          <span className="text-orange-500 font-black">▶</span>
                          <div>
                            <span className="text-[11px] text-slate-500 font-bold block">Teléfono:</span>
                            <span className="font-bold text-slate-800">02 382 6772</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#0B2545] text-orange-400 text-center py-2 px-4 rounded-xl text-xs font-black tracking-wider">
                        UPCONTA S.A.S. • www.upconta.com
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleCopyUpContaBankImage}
                        className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white font-black text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-orange-400"
                      >
                        {copiedUpContaBankImage ? (
                          <>
                            <Check className="w-4 h-4 text-white" />
                            <span>¡Imagen Copiada al Portapapeles!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-white" />
                            <span>Copiar Imagen para Pegar en WhatsApp</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyUpContaBankText}
                        className="w-full py-2 px-4 bg-white hover:bg-slate-100 active:scale-98 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        {copiedUpContaBankText ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600" />
                            <span>¡Texto de Cuenta Copiado!</span>
                          </>
                        ) : (
                          <>
                            <FileText className="w-4 h-4 text-slate-600" />
                            <span>Copiar Texto de Cuenta Bancaria</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* VISTA 2: CATÁLOGO DE PLANES (Facturación, ERP, Contadores) */}
            {planSubTab === "catalogo" && (
              <>

        {/* 4 Artes Oficiales para Plan Contador (Misma estructura visual que Imagen 2 adjunta) */}
        {tipoPlan === "contador" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
            {CONTADOR_ARTES.map((arte) => (
              <div
                key={arte.id}
                className="bg-white border border-slate-200 rounded-2xl p-3 shadow-xs flex items-center justify-between gap-2.5 hover:border-slate-300 transition-colors"
              >
                {/* Thumbnail con clic para previsualizar */}
                <button
                  type="button"
                  onClick={() => setPreviewImageModal({
                    url: arte.imageUrl,
                    title: arte.title,
                    downloadFileName: arte.downloadFileName
                  })}
                  className="shrink-0 relative group cursor-pointer focus:outline-hidden"
                  title={`Previsualizar ${arte.title}`}
                >
                  <img
                    src={arte.imageUrl}
                    alt={arte.title}
                    className="w-12 h-16 sm:w-14 sm:h-18 object-contain rounded-xl border border-amber-300 bg-white p-0.5 shadow-2xs group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                    <Eye className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 drop-shadow-md transition-opacity" />
                  </span>
                </button>

                {/* Badge y título truncado limpio */}
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="inline-block bg-[#FFB703] text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {arte.badge}
                  </span>
                  <h5 className="text-xs font-black text-slate-900 truncate" title={arte.title}>
                    {arte.shortTitle}
                  </h5>
                </div>

                {/* Botón Descargar Naranja alado */}
                <button
                  type="button"
                  onClick={() => downloadArteImage(arte.imageUrl, arte.downloadFileName)}
                  className="bg-[#FF9100] hover:bg-[#F77F00] text-slate-950 font-black text-[11px] px-3 py-2 rounded-xl flex items-center gap-1 shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0 active:scale-95"
                  title={`Descargar ${arte.title}`}
                >
                  <Download className="w-3.5 h-3.5 text-slate-950" />
                  <span>Descargar</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Catalog & Explorer Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Plan Grid (5/12 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Catálogo de Planes Disponibles
              </h3>
              <span className="text-[11px] bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md">
                {activePlanList.length} Modelos
              </span>
            </div>

            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {activePlanList.map((p) => {
                  const isSelected = selectedPlanName === p.nombre;
                  
                  let cyclePrice = p.precio;
                  let itemCycleLabel = "/anual";
                  if (tipoPlan === "erp") {
                    if (billingCycle === "annual") {
                      cyclePrice = p.precioAnual || (p.precio * 12);
                      itemCycleLabel = "/anual";
                    } else {
                      cyclePrice = p.precio;
                      itemCycleLabel = "/mes";
                    }
                  } else if (tipoPlan === "cloud") {
                    cyclePrice = p.precioAnual || p.precio;
                    itemCycleLabel = "/anual";
                  } else {
                    cyclePrice = p.precio;
                    itemCycleLabel = "/anual";
                  }

                  const isCloud = tipoPlan === "cloud";

                  return (
                    <motion.div
                      key={p.nombre}
                      layoutId={`plan-card-${p.nombre}`}
                      onClick={() => setSelectedPlanName(p.nombre)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? isCloud 
                            ? "bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-purple-400 shadow-md ring-2 ring-purple-500/40"
                            : "bg-white border-[#0B2545] shadow-md ring-1 ring-[#0B2545]"
                          : isCloud
                            ? "bg-purple-900/10 border-purple-200 hover:border-purple-300 hover:bg-purple-900/20"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {/* Left color bar for active status */}
                      {isSelected && (
                        <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${isCloud ? "bg-amber-400" : "bg-[#0B2545]"}`} />
                      )}

                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h4 className={`text-sm font-bold tracking-tight flex items-center gap-2 ${isSelected && isCloud ? "text-amber-300" : "text-slate-800"}`}>
                            {p.nombre}
                            {isSelected && <CheckCircle2 className={`w-3.5 h-3.5 ${isCloud ? "text-amber-300" : "text-[#0B2545]"}`} />}
                          </h4>
                          {isCloud && (
                            <span className="inline-block text-[9px] bg-purple-100 text-purple-900 font-extrabold px-1.5 py-0.5 rounded mt-1 border border-purple-200">
                              👑 Multiempresa (3 o más RUCs) • IaaS Dedicado
                            </span>
                          )}
                        </div>
                        <div className="text-right flex items-baseline gap-1 shrink-0">
                          <span className={`text-sm font-extrabold ${isSelected && isCloud ? "text-white" : "text-slate-900"}`}>
                            ${cyclePrice.toFixed(2)}
                          </span>
                          <span className={`text-[10px] font-bold ${isSelected && isCloud ? "text-purple-200" : "text-slate-500"}`}>
                            {itemCycleLabel}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT: Selected Plan Ficha Técnica & Interactive Tree (7/12 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {viewedPlanObj ? (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-md">
                
                {/* Banner Header */}
                <div className={`p-6 border-b relative ${
                  tipoPlan === "cloud"
                    ? "bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-900 text-white border-purple-500/30"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#0B2545]/5 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md uppercase border ${
                        tipoPlan === "cloud"
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-blue-100 text-[#0B2545] border-blue-200"
                      }`}>
                        {tipoPlan === "cloud" ? "👑 PREFERENCIAL CLOUD" : tipoPlan}
                      </span>
                      <h3 className={`text-xl font-black mt-2 tracking-tight ${tipoPlan === "cloud" ? "text-amber-300" : "text-slate-850"}`}>
                        Ficha Técnica: {viewedPlanObj.nombre}
                      </h3>
                      <p className={`text-xs mt-1 ${tipoPlan === "cloud" ? "text-purple-200" : "text-slate-500"}`}>
                        {tipoPlan === "cloud" 
                          ? "Solución Multiempresa a la medida con infraestructura IaaS Cloud dedicada."
                          : "Estructura modular del plan y catálogo de submódulos normativos habilitados."
                        }
                      </p>

                      {/* Botones Imprimir Ficha Oficial UpConta (Sin botón de arte alado) */}
                      <div className="flex flex-wrap items-center gap-2 mt-3.5">
                        <button
                          type="button"
                          onClick={() => handleGenerarFichaPlanPDF(viewedPlanObj, true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B2545] hover:bg-[#003566] text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer"
                          title="Descargar Ficha Técnica Oficial con desglose financiero e IVA"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimir Ficha (Con Precio)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGenerarFichaPlanPDF(viewedPlanObj, false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer"
                          title="Descargar Ficha Técnica Oficial sin valores económicos"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-600" />
                          <span>Imprimir Ficha (Sin Precio)</span>
                        </button>
                        {arteFeedback && (
                          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            {arteFeedback}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right sm:self-start shrink-0">
                      <div className={`text-2xl font-black ${tipoPlan === "cloud" ? "text-white" : "text-[#0B2545]"}`}>
                        ${(() => {
                          let displayPrice = viewedPlanObj.precio;
                          if (tipoPlan === "erp") {
                            if (billingCycle === "annual") {
                              displayPrice = viewedPlanObj.precioAnual || (viewedPlanObj.precio * 12);
                            }
                          } else if (tipoPlan === "cloud") {
                            displayPrice = viewedPlanObj.precioAnual || viewedPlanObj.precio;
                          }
                          return displayPrice.toFixed(2);
                        })()}
                      </div>
                      <span className={`text-xs font-bold block mt-0.5 ${tipoPlan === "cloud" ? "text-purple-200" : "text-slate-500"}`}>
                        {(() => {
                          if (tipoPlan === "erp") {
                            return billingCycle === "annual" ? "/anual" : "/mes";
                          }
                          return "/anual";
                        })()}
                      </span>
                    </div>
                  </div>

                  {/* Previsualización del Arte Oficial tal cual la imagen adjunta */}
                  {getPlanArte(viewedPlanObj.nombre) && (() => {
                    const planArte = getPlanArte(viewedPlanObj.nombre)!;
                    return (
                      <div className="mt-4 bg-[#FFFDF7] border border-amber-300/80 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
                        <div className="flex items-center gap-3.5 w-full sm:w-auto">
                          {/* Miniatura cliqueable para previsualizar */}
                          <button
                            type="button"
                            onClick={() => setPreviewImageModal({
                              url: planArte.imageUrl,
                              title: `Flyer Publicitario de ${viewedPlanObj.nombre}`,
                              downloadFileName: planArte.downloadFileName
                            })}
                            className="shrink-0 relative group cursor-pointer focus:outline-hidden"
                            title="Haz clic para previsualizar el flyer en tamaño completo"
                          >
                            <img
                              src={planArte.imageUrl}
                              alt={`Arte ${viewedPlanObj.nombre}`}
                              className="w-14 h-18 sm:w-16 sm:h-20 object-contain rounded-xl border-2 border-amber-400 bg-white shadow-2xs group-hover:scale-105 group-hover:shadow-md transition-all"
                            />
                            <span className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                              <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 drop-shadow-md transition-opacity" />
                            </span>
                          </button>

                          {/* Badge y Título */}
                          <div className="space-y-1 min-w-0">
                            <span className="inline-block bg-[#FFB703] text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-2xs">
                              ARTE COMERCIAL OFICIAL
                            </span>
                            <h4 className="text-sm sm:text-base font-black text-slate-900 truncate">
                              Flyer Publicitario de {viewedPlanObj.nombre}
                            </h4>
                          </div>
                        </div>

                        {/* Botón Descargar Naranja */}
                        <button
                          type="button"
                          onClick={() => handleDescargarArte(viewedPlanObj.nombre)}
                          className="w-full sm:w-auto bg-[#FF9100] hover:bg-[#F77F00] text-slate-950 font-black text-xs px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer shrink-0 active:scale-95"
                          title={`Descargar arte visual oficial (${planArte.downloadFileName})`}
                        >
                          <Download className="w-4 h-4 text-slate-950" />
                          <span>Descargar</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>

                {/* Cloud Specific Detailed Specifications Badge Card */}
                {tipoPlan === "cloud" && (
                  <div className="p-5 bg-gradient-to-br from-purple-950/20 via-slate-900/10 to-indigo-950/20 border-b border-purple-200 space-y-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-black uppercase tracking-wider text-purple-950">
                        Especificaciones Preferenciales Multiempresa (Cloud IaaS)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="bg-white p-2.5 rounded-lg border border-purple-200 shadow-2xs">
                        <span className="text-[9.5px] font-bold text-slate-500 uppercase block">Empresas / RUCs</span>
                        <span className="text-xs font-black text-purple-950 block mt-0.5">3 Incluidos</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-purple-200 shadow-2xs">
                        <span className="text-[9.5px] font-bold text-slate-500 uppercase block">IaaS Dedicado</span>
                        <span className="text-xs font-black text-emerald-700 block mt-0.5">SI (VPS Exclusivo)</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-purple-200 shadow-2xs">
                        <span className="text-[9.5px] font-bold text-slate-500 uppercase block">Perfil Comercial</span>
                        <span className="text-xs font-black text-purple-950 block mt-0.5">Mayor a $1M USD</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-purple-200 shadow-2xs">
                        <span className="text-[9.5px] font-bold text-slate-500 uppercase block">Capacitación</span>
                        <span className="text-xs font-black text-purple-950 block mt-0.5">Personalizada 1 a 1</span>
                      </div>
                    </div>

                    <div className="bg-purple-900/10 p-3 rounded-lg border border-purple-300/60 text-[11px] text-purple-950 leading-relaxed font-medium">
                      ✨ <strong>Adicionales Incluidos:</strong> Base de Datos Dedicada + App Móvil + Plugin WooCommerce + Soporte Personalizado Prioritario.
                    </div>
                  </div>
                )}

                {/* Technical stats blocks */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 border-b border-slate-200">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Comprobantes</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1">
                      {extractQuickMetrics(viewedPlanObj.modulos).comprobantes}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Usuarios</span>
                    <span className="text-xs font-bold text-slate-800 block mt-1">
                      {extractQuickMetrics(viewedPlanObj.modulos).usuarios}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 col-span-2 md:col-span-1">
                    <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Límite Empresas</span>
                    <span className="text-xs font-bold text-[#0B2545] block mt-1">
                      {tipoPlan === "cloud" ? "3 o más Empresas" : (extractQuickMetrics(viewedPlanObj.modulos).empresas || "1 Empresa")}
                    </span>
                  </div>
                </div>

                {/* Submodule drilldown layout */}
                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700 flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[#0B2545]" />
                      Estructura Analítica de Módulos Activos
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Este plan habilita {MODULOS_POR_TIER[viewedPlanObj.tier]?.length || 0} módulos troncales. Haz clic en cualquiera para desglosar su catálogo de procesos específicos.
                    </p>
                  </div>

                  {/* Modules Pills Tab List */}
                  <div className="flex flex-wrap gap-2">
                    {(MODULOS_POR_TIER[viewedPlanObj.tier] || []).map((mName) => {
                      const isModuleActive = activeModule === mName;
                      return (
                        <button
                          key={mName}
                          onClick={() => setActiveModule(mName)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            isModuleActive
                              ? "bg-[#0B2545] text-white shadow-md shadow-blue-950/10"
                              : "bg-slate-50 text-slate-600 hover:text-slate-950 border border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {mName}
                        </button>
                      );
                    })}
                  </div>

                  {/* Feature Checklist Breakdown */}
                  <div className="bg-slate-50/50 rounded-xl border border-slate-200 p-4 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <FileCheck className="w-4 h-4 text-[#0B2545]" />
                        Catálogo de Procesos de {activeModule}
                      </span>

                      {/* Micro search input */}
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Buscar procesos..."
                          value={moduleSearchQuery}
                          onChange={(e) => setModuleSearchQuery(e.target.value)}
                          className="bg-white border border-slate-200 text-[10px] rounded px-2.5 py-1 text-slate-750 focus:outline-none focus:border-[#0B2545]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                      {getFilteredSubmodules(activeModule).map((item, idx) => {
                        const isHeader = item.startsWith("##");
                        const cleanItem = isHeader ? item.substring(2) : item;

                        if (isHeader) {
                          return (
                            <div key={idx} className="col-span-2 pt-3 pb-1 border-b border-slate-100 first:pt-0">
                              <span className="text-[9px] font-extrabold tracking-widest text-[#0B2545] uppercase">
                                {cleanItem}
                              </span>
                            </div>
                          );
                        }

                        return (
                          <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-600">
                            <Check className="w-3.5 h-3.5 text-[#0B2545] shrink-0" />
                            <span className="font-light">{cleanItem}</span>
                          </div>
                        );
                      })}

                      {getFilteredSubmodules(activeModule).length === 0 && (
                        <div className="col-span-2 text-center py-4 text-xs text-slate-500">
                          Ningún proceso coincide con la búsqueda.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 shadow-sm">
                Selecciona un plan del menú izquierdo para explorar su ficha técnica detallada.
              </div>
            )}
          </div>

        </div>

        {/* Pricing Comparison Matrix */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-800">
              Tabla Comparativa de Planes ({tipoPlan.toUpperCase()})
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Visualiza en paralelo los precios y capacidades para tomar una decisión comercial óptima.
            </p>
          </div>

          <div className="overflow-x-auto mt-4 rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 text-slate-600 font-bold">Plan</th>
                  <th className="p-3 text-slate-600 font-bold">Precio Unitario</th>
                  <th className="p-3 text-slate-600 font-bold">Comprobantes</th>
                  <th className="p-3 text-slate-600 font-bold">Usuarios</th>
                  <th className="p-3 text-slate-600 font-bold">Módulos Troncales</th>
                  <th className="p-3 text-slate-600 font-bold">Acción</th>
                </tr>
              </thead>
              <tbody>
                {activePlanList.map((p, index) => {
                  const metrics = extractQuickMetrics(p.modulos);
                  const isSelected = selectedPlanName === p.nombre;
                  
                  let cyclePrice = p.precio;
                  let itemCycleLabel = "/anual";
                  if (tipoPlan === "erp") {
                    if (billingCycle === "annual") {
                      cyclePrice = p.precioAnual || (p.precio * 12);
                      itemCycleLabel = "/anual";
                    } else {
                      cyclePrice = p.precio;
                      itemCycleLabel = "/mes";
                    }
                  } else if (tipoPlan === "cloud") {
                    cyclePrice = p.precioAnual || p.precio;
                    itemCycleLabel = "/anual";
                  } else {
                    cyclePrice = p.precio;
                    itemCycleLabel = "/anual";
                  }

                  return (
                    <tr 
                      key={p.nombre} 
                      className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                        isSelected ? "bg-blue-50/50" : ""
                      }`}
                    >
                      <td className="p-3 font-bold text-slate-800">{p.nombre}</td>
                      <td className="p-3 font-extrabold text-slate-900">
                        ${cyclePrice.toFixed(2)}{itemCycleLabel}
                      </td>
                      <td className="p-3 text-slate-600">{metrics.comprobantes}</td>
                      <td className="p-3 text-slate-600">{metrics.usuarios}</td>
                      <td className="p-3 text-slate-500">
                        {MODULOS_POR_TIER[p.tier]?.join(", ") || "Estándar"}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedPlanName(p.nombre)}
                          className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-[#0B2545] text-white" 
                              : "bg-slate-100 text-slate-600 hover:text-slate-950"
                          }`}
                        >
                          {isSelected ? "Activo" : "Explorar"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================================== TABS: PLAN END ==================================== */}
              </>
            )}
          </div>
        )}

        {/* ==================================== TABS: BROCHURES OFICIALES ==================================== */}
        {activeTab === "brochures" && (
          <div className="space-y-6 animate-fade-in">
            <BrochuresModule />
          </div>
        )}

        {/* ==================================== TABS: EXPLORAR MÓDULOS ==================================== */}
        {activeTab === "explorador" && (
          <div className="space-y-8 animate-fade-in">
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md">
              {/* Directly render the Acceso al Sistema Real mockup full-width */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <AdminModuleMockups moduleName="Acceso al Sistema Real" />
              </div>
            </section>
          </div>
        )}

        {/* ==================================== TABS: SIMULADOR ==================================== */}
        {activeTab === "simulador" && (
          <div className="space-y-8 animate-fade-in">

        {/* Interactive Pricing Calculator / Cotizador (The main feature of Davecho's project) */}
        <section id="cotizador-seccion" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md">
          <div className="border-b border-slate-200 pb-5">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#0B2545]" />
              2. Simulador Contable de Cotizaciones Express
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Modela cotizaciones comerciales completas, aplica descuentos personalizados, agrega add-ons y comparte con tus clientes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
            
            {/* Calculator Settings (7/12 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Form client info */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                  Datos del Prospecto / Empresa
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Razón Social / Nombre del Cliente
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Constructora El Cóndor S.A."
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0B2545]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      RUC o Cédula de Identidad
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: 1792434938001 (10 a 13 digitos)"
                      minLength={10}
                      maxLength={13}
                      value={clientRuc}
                      onChange={(e) => setClientRuc(e.target.value.replace(/\D/g, '').slice(0, 13))}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0B2545]"
                    />
                    <span className="text-[9px] text-slate-400 font-medium">Mínimo 10, máximo 13 caracteres</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Notas o Condiciones Especiales
                    </label>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {clientNotes.length}/1500 caracteres
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    maxLength={1500}
                    placeholder="Escribe comentarios, vigencia de la oferta o acuerdos previos de pago (hasta 1500 caracteres)..."
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value.slice(0, 1500))}
                    className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0B2545] resize-y"
                  />
                </div>
              </div>

              {/* Base Plan Selection controls in quoter */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                    Selección de Planes
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleAddProposalPlan()}
                    className="px-3.5 py-2 bg-[#0B2545] text-white hover:bg-[#061830] rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Plan</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Categoría de Plan
                    </label>
                    <select
                      value={tipoPlan === "cloud" ? "facturacion" : tipoPlan}
                      onChange={(e) => {
                        const newCat = e.target.value as "facturacion" | "erp" | "contador";
                        setTipoPlan(newCat);
                        setSelectedPlanName("");
                      }}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:border-[#0B2545] cursor-pointer shadow-sm h-9"
                    >
                      <option value="facturacion">Facturación</option>
                      <option value="erp">ERP</option>
                      <option value="contador">Contadores</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Plan Seleccionado
                    </label>
                    <select
                      value={selectedPlanName}
                      onChange={(e) => {
                        setSelectedPlanName(e.target.value);
                      }}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:border-[#0B2545] cursor-pointer shadow-sm h-9"
                    >
                      <option value="">-- Sin Plan Base (Ninguno) --</option>
                      {PLANES_DATA[tipoPlan === "cloud" ? "facturacion" : tipoPlan].map((p) => (
                        <option key={p.nombre} value={p.nombre}>
                          {p.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Cantidad de Licencias
                    </label>
                    <div className="flex items-center gap-2 h-9 mt-0.5">
                      <button
                        type="button"
                        onClick={() => setCalcQuantity(Math.max(1, calcQuantity - 1))}
                        className="w-8 h-8 rounded bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-bold flex items-center justify-center cursor-pointer shadow-sm"
                      >
                        -
                      </button>
                      <span className="w-10 text-center font-bold text-sm text-slate-800">{calcQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setCalcQuantity(calcQuantity + 1)}
                        className="w-8 h-8 rounded bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-bold flex items-center justify-center cursor-pointer shadow-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Valor Descuento (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Ej: 10"
                        value={planDiscountPct === 0 ? "" : planDiscountPct}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setPlanDiscountPct(isNaN(val) ? 0 : Math.min(100, Math.max(0, val)));
                        }}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:border-[#0B2545] h-9"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Add-ons picker section */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                    Módulos Adicionales
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {(tipoPlan === "contador" ? [...ADICIONALES_ESTANDAR, ...ADICIONALES_CONTADOR] : ADICIONALES_ESTANDAR).map((opt) => {
                    const isAdded = selectedAddons.some(a => a.nombre === opt.valor);
                    return (
                      <button
                        key={opt.valor}
                        type="button"
                        onClick={() => handleAddAddon(opt.valor, opt.precio)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all flex justify-between items-center cursor-pointer ${
                          isAdded
                            ? "bg-blue-50 border-[#0B2545] text-slate-800 shadow-sm"
                            : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div>
                          <span className="font-bold block text-slate-800 text-[11px]">{opt.valor}</span>
                          <span className="text-[10px] text-slate-500">${opt.precio.toFixed(2)}</span>
                        </div>
                        <Plus className="w-4 h-4 text-[#0B2545]" />
                      </button>
                    );
                  })}

                  {/* Opción OTRO (Adicional Personalizado) */}
                  <button
                    type="button"
                    onClick={() => setOtroAddonActive(prev => !prev)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all flex justify-between items-center cursor-pointer ${
                      otroAddonActive || selectedAddons.some(a => a.isOtro)
                        ? "bg-blue-50 border-[#0B2545] text-slate-800 shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div>
                      <span className="font-bold block text-slate-800 text-[11px]">OTRO</span>
                      <span className="text-[10px] text-slate-500">Valor manual</span>
                    </div>
                    <Plus className="w-4 h-4 text-[#0B2545]" />
                  </button>
                </div>

                {/* Campos habilitados cuando se selecciona OTRO */}
                {otroAddonActive && (
                  <div className="bg-white p-4 rounded-xl border border-[#0B2545]/25 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B2545]">
                        Detalle de Adicional Personalizado (Otro)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtroAddonActive(false);
                          setOtroAddonNombre("");
                          setOtroAddonValor("");
                          setOtroAddonObservaciones("");
                        }}
                        className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        Cerrar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Descripción del Adicional
                        </label>
                        <input
                          type="text"
                          value={otroAddonNombre}
                          onChange={(e) => setOtroAddonNombre(e.target.value)}
                          placeholder="Ej: Desarrollo personalizado"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Valor ($)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">$</span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={otroAddonValor}
                            onChange={(e) => setOtroAddonValor(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-7 pr-3 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Observaciones
                        </label>
                        <span className="text-[10px] font-semibold text-slate-400">
                          {otroAddonObservaciones.length}/1000 caracteres
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={otroAddonObservaciones}
                        onChange={(e) => setOtroAddonObservaciones(e.target.value.slice(0, 1000))}
                        placeholder="Agregar observaciones (hasta 1000 caracteres)..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B2545] resize-y"
                      />
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                      <span className="text-[10px] text-slate-500">
                        Se imprimirá automáticamente en el detalle de la propuesta económica del PDF.
                      </span>
                      <button
                        type="button"
                        onClick={handleCommitOtroAddon}
                        disabled={!hasDraftOtroAddon}
                        className="px-3 py-1.5 bg-[#0B2545] hover:bg-[#061830] disabled:opacity-40 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar a la lista</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Adicional Firmas Section */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0B2545]" />
                    Adicional Firmas Electrónicas
                  </h4>
                  
                  {/* Tab Selector for persona type */}
                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-sm flex-wrap gap-1">
                    {(["PERSONA NATURAL", "PERSONA NATURAL RUC", "PERSONA JURIDICA", "PROMO EMPRENDE"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedSigType(t)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          selectedSigType === t
                            ? "bg-[#0B2545] text-white shadow"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {t === "PERSONA NATURAL" ? "Natural" : t === "PERSONA NATURAL RUC" ? "Natural RUC" : t === "PERSONA JURIDICA" ? "Jurídica" : "Promo Emprende"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid layout of available vigencias */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {FIRMAS_COTIZADOR_DATA.filter(f => f.tipo === selectedSigType).map((f) => {
                    const isAdded = selectedSignatures.some(s => s.tipo === f.tipo && s.vigencia === f.vigencia);
                    return (
                      <button
                        key={f.vigencia}
                        type="button"
                        onClick={() => handleAddSignature(f.tipo, f.vigencia, f.precio)}
                        className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                          isAdded
                            ? "bg-blue-50 border-[#0B2545] text-slate-800 shadow-sm"
                            : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="font-extrabold text-[10px] text-slate-800">{f.vigencia}</span>
                        <span className="text-[11px] text-[#0B2545] font-bold mt-1">${f.precio.toFixed(2)}</span>
                        <span className="text-[8px] text-slate-400 mt-1 block font-bold uppercase tracking-wider">Agregar</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Formas de Pago Section */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#0B2545]" />
                    Formas de Pago
                  </h4>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Elige 1 o varias opciones
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Opción 1: Efectivo o Transferencia */}
                  <div className={`rounded-xl border transition-all ${payCashEnabled ? "bg-white border-[#0B2545] shadow-xs" : "bg-white/70 border-slate-200"}`}>
                    <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={payCashEnabled}
                          onChange={(e) => setPayCashEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[#0B2545] rounded cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-extrabold text-slate-800 block">Efectivo o Transferencia</span>
                          <span className="text-[10px] text-slate-500">Pago de contado con opción de descuento</span>
                        </div>
                      </div>
                      {payCashEnabled && (
                        <span className="text-xs font-black text-[#0B2545]">
                          ${cashFinalTotal.toFixed(2)} USD
                        </span>
                      )}
                    </label>

                    {payCashEnabled && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Descuento (%)
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.5"
                              placeholder="Ej: 5"
                              value={payCashDiscountPct === 0 ? "" : payCashDiscountPct}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setPayCashDiscountPct(isNaN(val) ? 0 : Math.min(100, Math.max(0, val)));
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-7 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                            />
                            <span className="absolute right-2.5 top-1.5 text-xs font-bold text-slate-400">%</span>
                          </div>
                        </div>

                        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-2.5 text-xs">
                          <div className="flex justify-between items-center text-[11px] font-bold text-emerald-900">
                            <span>Total Contado:</span>
                            <span className="text-sm font-black">${cashFinalTotal.toFixed(2)} USD</span>
                          </div>
                          {payCashDiscountPct > 0 && (
                            <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                              Descuento {payCashDiscountPct}% aplicado (-${cashDiscountAmount.toFixed(2)})
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Opción 2: Tarjeta de Crédito al Corriente */}
                  <div className={`rounded-xl border transition-all ${payCardEnabled ? "bg-white border-[#0B2545] shadow-xs" : "bg-white/70 border-slate-200"}`}>
                    <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={payCardEnabled}
                          onChange={(e) => setPayCardEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[#0B2545] rounded cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-extrabold text-slate-800 block">Tarjeta de Crédito al Corriente</span>
                          <span className="text-[10px] text-slate-500">Selecciona las opciones de tarjeta aceptadas</span>
                        </div>
                      </div>
                      {payCardEnabled && (
                        <span className="text-xs font-black text-[#0B2545]">
                          ${grandTotal.toFixed(2)} USD
                        </span>
                      )}
                    </label>

                    {payCardEnabled && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 space-y-2.5">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Opciones de Tarjeta:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {CARD_BRAND_OPTIONS.map((brand) => {
                              const selected = payCardOptions.includes(brand);
                              return (
                                <button
                                  key={brand}
                                  type="button"
                                  onClick={() => togglePayCardOption(brand)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                                    selected
                                      ? "bg-[#0B2545] text-white border-[#0B2545] shadow-2xs"
                                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                                  }`}
                                >
                                  {selected && <Check className="w-3 h-3" />}
                                  <span>{brand}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Otras tarjetas o detalle (opcional)
                          </label>
                          <input
                            type="text"
                            value={payCardCustomNote}
                            onChange={(e) => setPayCardCustomNote(e.target.value)}
                            placeholder="Ej: Banco Pichincha, Produbanco, Link de pago..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Opción 3: Crédito Directo */}
                  <div className={`rounded-xl border transition-all ${payDirectEnabled ? "bg-white border-[#0B2545] shadow-xs" : "bg-white/70 border-slate-200"}`}>
                    <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={payDirectEnabled}
                          onChange={(e) => setPayDirectEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[#0B2545] rounded cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-extrabold text-slate-800 block">Crédito Directo</span>
                          <span className="text-[10px] text-slate-500">Financiamiento de 1 a 12 meses con cálculo automático de cuotas</span>
                        </div>
                      </div>
                      {payDirectEnabled && (
                        <span className="text-xs font-black text-[#0B2545]">
                          {payDirectMonths}x ${directMonthlyInstallment.toFixed(2)}
                        </span>
                      )}
                    </label>

                    {payDirectEnabled && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Plazo (Meses)
                            </label>
                            <select
                              value={payDirectMonths}
                              onChange={(e) => setPayDirectMonths(Number(e.target.value))}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545] cursor-pointer"
                            >
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                <option key={m} value={m}>
                                  {m} {m === 1 ? "mes" : "meses"}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Interés Extra (%)
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.1"
                                placeholder="Ej: 5"
                                value={payDirectInterestPct === 0 ? "" : payDirectInterestPct}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setPayDirectInterestPct(isNaN(val) ? 0 : Math.max(0, val));
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-7 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                              />
                              <span className="absolute right-2.5 top-1.5 text-xs font-bold text-slate-400">%</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">
                              Cuota Mensual Calculada ({payDirectMonths} {payDirectMonths === 1 ? "cuota" : "cuotas"})
                            </span>
                            <span className="text-base font-black text-[#0B2545]">
                              ${directMonthlyInstallment.toFixed(2)} USD / mes
                            </span>
                          </div>
                          <div className="sm:text-right text-[11px]">
                            <span className="text-slate-600 font-semibold block">
                              Total financiado: <strong className="text-slate-900">${directTotalWithInterest.toFixed(2)} USD</strong>
                            </span>
                            {payDirectInterestPct > 0 && (
                              <span className="text-[10px] text-blue-700 font-bold">
                                Interés extra ({payDirectInterestPct}%): +${directInterestAmount.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Opción 4: Abono */}
                  <div className={`rounded-xl border transition-all ${payAbonoEnabled ? "bg-white border-[#0B2545] shadow-xs" : "bg-white/70 border-slate-200"}`}>
                    <label className="flex items-center justify-between gap-3 p-3.5 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={payAbonoEnabled}
                          onChange={(e) => setPayAbonoEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[#0B2545] rounded cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-extrabold text-slate-800 block">Abono</span>
                          <span className="text-[10px] text-slate-500">Abono inicial (% o valor) + saldo restante dividido en meses adicionales</span>
                        </div>
                      </div>
                      {payAbonoEnabled && (
                        <span className="text-xs font-black text-[#0B2545]">
                          ${abonoEffectiveValue.toFixed(2)} + {payAbonoMonths}x ${abonoMonthlyInstallment.toFixed(2)}
                        </span>
                      )}
                    </label>

                    {payAbonoEnabled && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Porcentaje (%)
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                placeholder="Ej: 30"
                                value={
                                  payAbonoMode === "pct"
                                    ? (payAbonoPct === 0 ? "" : payAbonoPct)
                                    : (abonoEffectivePct === 0 ? "" : Number(abonoEffectivePct.toFixed(2)))
                                }
                                onChange={(e) => {
                                  const raw = parseFloat(e.target.value);
                                  const pct = isNaN(raw) ? 0 : Math.min(100, Math.max(0, raw));
                                  setPayAbonoMode("pct");
                                  setPayAbonoPct(pct);
                                  setPayAbonoValue(Number((grandTotal * (pct / 100)).toFixed(2)));
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pr-7 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                              />
                              <span className="absolute right-2.5 top-1.5 text-xs font-bold text-slate-400">%</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Valor Abono ($)
                            </label>
                            <div className="relative">
                              <span className="absolute left-2.5 top-1.5 text-xs font-bold text-slate-400">$</span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Ej: 250.00"
                                value={
                                  payAbonoMode === "value"
                                    ? (payAbonoValue === 0 ? "" : payAbonoValue)
                                    : (abonoEffectiveValue === 0 ? "" : Number(abonoEffectiveValue.toFixed(2)))
                                }
                                onChange={(e) => {
                                  const raw = parseFloat(e.target.value);
                                  const val = isNaN(raw) ? 0 : Math.max(0, raw);
                                  setPayAbonoMode("value");
                                  setPayAbonoValue(val);
                                  setPayAbonoPct(grandTotal > 0 ? Number(Math.min(100, (val / grandTotal) * 100).toFixed(2)) : 0);
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-6 pr-3 py-1.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Meses Adicionales
                            </label>
                            <select
                              value={payAbonoMonths}
                              onChange={(e) => setPayAbonoMonths(Number(e.target.value))}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0B2545] cursor-pointer"
                            >
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                <option key={m} value={m}>
                                  {m} {m === 1 ? "mes" : "meses"}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block">
                              Cuota Mensual Restante ({payAbonoMonths} {payAbonoMonths === 1 ? "mes adicional" : "meses adicionales"})
                            </span>
                            <span className="text-base font-black text-[#0B2545]">
                              ${abonoMonthlyInstallment.toFixed(2)} USD / mes
                            </span>
                          </div>
                          <div className="sm:text-right text-[11px]">
                            <span className="text-slate-600 font-semibold block">
                              Abono ({abonoEffectivePct % 1 === 0 ? abonoEffectivePct.toFixed(0) : abonoEffectivePct.toFixed(1)}%): <strong className="text-slate-900">${abonoEffectiveValue.toFixed(2)} USD</strong>
                            </span>
                            <span className="text-[10px] text-amber-800 font-bold">
                              Diferencia a diferir: ${abonoRemaining.toFixed(2)} USD
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Commercial Advisor assignment */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#0B2545]" />
                    Información del Asesor Comercial
                  </h4>
                  <span className="text-[10px] text-slate-500 font-medium">Carga rápida o edición manual</span>
                </div>

                {/* Quick Advisor Dropdown */}
                <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#0B2545] block mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#0B2545]" />
                    <span>Seleccionar Asesor Predefinido de UpConta:</span>
                  </label>
                  <select
                    value={selectedAdvisorKey}
                    onChange={(e) => handleSelectAdvisorKey(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0B2545] cursor-pointer"
                  >
                    <option value="">-- Selecciona un Asesor para Autocompletar --</option>
                    {Object.entries(ASESORES_DATA).map(([key, as]) => (
                      <option key={key} value={key}>
                        {as.nombre} - {as.correo}{as.telefono ? ` (${as.telefono})` : ""}
                      </option>
                    ))}
                    <option value="custom">Otro (Ingreso manual)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Nombre del Asesor
                    </label>
                    <input
                      type="text"
                      placeholder="Nombre"
                      value={advisorName}
                      onChange={(e) => setAdvisorName(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0B2545]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      placeholder="Ingresa tu correo"
                      value={advisorEmail}
                      onChange={(e) => setAdvisorEmail(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0B2545]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex justify-between items-center">
                      <span>Teléfono / WhatsApp</span>
                      <span className="text-[9px] font-normal lowercase text-slate-400">(10 dígitos)</span>
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="0991234567"
                      value={advisorPhone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setAdvisorPhone(digits);
                      }}
                      className={`bg-white border rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none transition-colors ${
                        advisorPhone.length > 0 && advisorPhone.length < 10
                          ? "border-red-400 focus:border-red-500"
                          : advisorPhone.length === 10
                          ? "border-emerald-500 focus:border-emerald-600 ring-1 ring-emerald-500/20"
                          : "border-slate-200 focus:border-[#0B2545]"
                      }`}
                    />
                    {advisorPhone.length > 0 && advisorPhone.length < 10 && (
                      <span className="text-[9.5px] font-semibold text-red-500">
                        Ingresa exactamente 10 dígitos ({advisorPhone.length}/10)
                      </span>
                    )}
                    {advisorPhone.length === 10 && (
                      <span className="text-[9.5px] font-semibold text-emerald-600">
                        ✓ Número de 10 dígitos válido
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Custom PDF styling & branding panel */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-705 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#0B2545]" />
                  Personalización Estética del PDF Oficial
                </h4>

                {/* Logo Upload Dropzone */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Logotipo Corporativo (Impreso en el PDF)
                  </span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-8">
                      <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-white hover:border-[#0B2545]/50 transition-all flex flex-col items-center justify-center text-center relative cursor-pointer group shadow-sm">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Image className="w-6 h-6 text-slate-400 mb-1 group-hover:text-[#0B2545] transition-colors" />
                        <span className="text-xs font-semibold text-slate-700">
                          {customLogoName ? "Cambiar Imagen de Logotipo" : "Subir Logotipo de Empresa"}
                        </span>
                        <span className="text-[9px] text-slate-500 mt-0.5">
                          Formatos admitidos: PNG, JPG, JPEG (Se escala automáticamente)
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-slate-200 h-24 shadow-sm">
                      {customLogo ? (
                        <div className="flex flex-col items-center gap-1.5 w-full">
                          <img
                            src={customLogo}
                            alt="Logo activo en simulador"
                            className="max-h-12 max-w-full object-contain rounded"
                          />
                          {isCustomLogoActive ? (
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                Personalizado
                              </span>
                              <button
                                type="button"
                                onClick={handleResetToDefaultLogo}
                                className="text-[9px] font-bold text-slate-700 hover:text-slate-900 transition-colors bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer border border-slate-300"
                                title="Volver al logotipo principal de UpConta"
                              >
                                Restablecer UpConta
                              </button>
                            </div>
                          ) : (
                            <span className="text-[9px] font-extrabold text-[#0B2545] bg-blue-50/80 px-2 py-0.5 rounded border border-blue-200">
                              Logo Principal UpConta
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="text-center text-[10px] text-slate-500 italic">
                          Sin logotipo cargado
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Background Watermark Image Upload Dropzone (Directly below logo upload) */}
                <div className="space-y-2 pt-3 border-t border-slate-200">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Imagen de Fondo / Marca de Agua (Cubre las 2 Hojas)
                    </span>
                    {pdfBgImage && (
                      <span className="text-[10px] font-black text-[#0B2545] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        Opacidad: {Math.round(pdfBgOpacity * 100)}%
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-8">
                      <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-white hover:border-[#0B2545]/50 transition-all flex flex-col items-center justify-center text-center relative cursor-pointer group shadow-sm">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBgImageUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Image className="w-6 h-6 text-slate-400 mb-1 group-hover:text-[#0B2545] transition-colors" />
                        <span className="text-xs font-semibold text-slate-700">
                          {pdfBgImageName ? "Cambiar Imagen de Fondo / Marca de Agua" : "Subir Imagen de Fondo para el PDF"}
                        </span>
                        <span className="text-[9px] text-slate-500 mt-0.5">
                          Formatos admitidos: PNG, JPG, JPEG (Cubre las 2 páginas del PDF)
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-slate-200 h-24 shadow-sm">
                      {pdfBgImage ? (
                        <div className="flex flex-col items-center gap-1.5 w-full">
                          <img
                            src={pdfBgImage}
                            alt="Fondo de agua"
                            className="max-h-10 max-w-full object-contain rounded border border-slate-200"
                            style={{ opacity: pdfBgOpacity }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setPdfBgImage("");
                              setPdfBgImageName("");
                            }}
                            className="text-[9px] font-bold text-red-600 hover:text-red-750 transition-colors bg-red-50 px-2 py-0.5 rounded cursor-pointer border border-red-200"
                          >
                            Quitar Fondo
                          </button>
                        </div>
                      ) : (
                        <div className="text-center text-[10px] text-slate-500 italic">
                          Sin marca de agua
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Watermark opacity control */}
                  {pdfBgImage && (
                    <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 shadow-2xs">
                      <div className="flex justify-between items-center text-[10px]">
                        <label className="font-bold text-slate-700">Intensidad de Transparencia (Marca de Agua):</label>
                        <span className="font-mono text-[#0B2545] font-bold">{Math.round(pdfBgOpacity * 100)}% opacidad</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.50"
                        step="0.01"
                        value={pdfBgOpacity}
                        onChange={(e) => setPdfBgOpacity(parseFloat(e.target.value))}
                        className="w-full accent-[#0B2545] cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                      />
                      <div className="flex justify-between text-[8.5px] text-slate-400 font-medium">
                        <span>Sutil (5%)</span>
                        <span>Recomendado (15%)</span>
                        <span>Intenso (50%)</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Pre-made Palette Options */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Paletas de Colores de Antemano (10 Temas Oficiales)
                    </span>
                    <button
                      type="button"
                      onClick={() => setColorPickerTarget("bg")}
                      className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-[#0B2545] hover:text-[#061830] bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-colors cursor-pointer shadow-2xs"
                    >
                      <Palette className="w-3.5 h-3.5 text-[#0B2545]" />
                      <span>Abrir Abanico de Colores</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { nombre: "Azul UpConta Oficial", bg: "#0b2545", title: "#0b2545", sub: "#475569" },
                      { nombre: "Azul Profesional", bg: "#0b3c5d", title: "#0b3c5d", sub: "#46505a" },
                      { nombre: "Esmeralda", bg: "#065f46", title: "#065f46", sub: "#475569" },
                      { nombre: "Gris Oscuro Premium", bg: "#1e293b", title: "#1e293b", sub: "#64748b" },
                      { nombre: "Azul Noche", bg: "#0a1128", title: "#0a1128", sub: "#94a3b8" },
                      { nombre: "Púrpura Elegante", bg: "#5b21b6", title: "#5b21b6", sub: "#4b5563" },
                      { nombre: "Cobre Corporativo", bg: "#7c2d12", title: "#7c2d12", sub: "#64748b" },
                      { nombre: "Granate Ejecutivo", bg: "#881337", title: "#881337", sub: "#475569" },
                      { nombre: "Zafiro Clásico", bg: "#1e3a8a", title: "#1e3a8a", sub: "#64748b" },
                      { nombre: "Obsidiana Dorada", bg: "#0f172a", title: "#0f172a", sub: "#94a3b8" }
                    ].map((paleta) => {
                      const isSelected = pdfBgColor === paleta.bg && pdfTitleColor === paleta.title && pdfSubtitleColor === paleta.sub;
                      return (
                        <button
                          key={paleta.nombre}
                          type="button"
                          onClick={() => {
                            setPdfBgColor(paleta.bg);
                            setPdfTitleColor(paleta.title);
                            setPdfSubtitleColor(paleta.sub);
                          }}
                          className={`p-1.5 rounded-lg border text-left flex flex-col justify-between cursor-pointer transition-all ${
                            isSelected
                              ? "bg-slate-100 border-[#0B2545] shadow-sm ring-1 ring-[#0B2545]"
                              : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                          }`}
                        >
                          <span className="text-[9px] font-extrabold text-slate-700 truncate block w-full">{paleta.nombre}</span>
                          <div className="flex gap-1 mt-1">
                            <span className="w-3.5 h-3.5 rounded border border-slate-100 block" style={{ backgroundColor: paleta.bg }} title="Fondo" />
                            <span className="w-3.5 h-3.5 rounded border border-slate-100 block" style={{ backgroundColor: paleta.title }} title="Título" />
                            <span className="w-3.5 h-3.5 rounded border border-slate-100 block" style={{ backgroundColor: paleta.sub }} title="Subtítulo" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* PDF Colors Selection (Grid layout) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
                  
                  {/* PDF Bg color setting */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Fondo de Encabezados
                      </label>
                      <button
                        type="button"
                        onClick={() => setColorPickerTarget("bg")}
                        className="text-[9px] font-bold text-[#0B2545] hover:underline flex items-center gap-1 cursor-pointer"
                        title="Abrir abanico de colores"
                      >
                        <Palette className="w-3 h-3 text-[#0B2545]" />
                        <span>Abanico</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={pdfBgColor}
                        onChange={(e) => {
                          const newBg = e.target.value;
                          setPdfBgColor(newBg);
                          setPdfTitleColor(newBg);
                          setPdfSubtitleColor("#475569");
                        }}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-300 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-600 uppercase">{pdfBgColor}</span>
                    </div>
                  </div>

                  {/* PDF Title color setting */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Color de Título
                      </label>
                      <button
                        type="button"
                        onClick={() => setColorPickerTarget("title")}
                        className="text-[9px] font-bold text-[#0B2545] hover:underline flex items-center gap-1 cursor-pointer"
                        title="Abrir abanico de colores"
                      >
                        <Palette className="w-3 h-3 text-[#0B2545]" />
                        <span>Abanico</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={pdfTitleColor}
                        onChange={(e) => setPdfTitleColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-300 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-600 uppercase">{pdfTitleColor}</span>
                    </div>
                  </div>

                  {/* PDF Subtitle color setting */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Color de Subtítulos
                      </label>
                      <button
                        type="button"
                        onClick={() => setColorPickerTarget("sub")}
                        className="text-[9px] font-bold text-[#0B2545] hover:underline flex items-center gap-1 cursor-pointer"
                        title="Abrir abanico de colores"
                      >
                        <Palette className="w-3 h-3 text-[#0B2545]" />
                        <span>Abanico</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={pdfSubtitleColor}
                        onChange={(e) => setPdfSubtitleColor(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-300 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-600 uppercase">{pdfSubtitleColor}</span>
                    </div>
                  </div>

                </div>

                {/* Auto-recommendation Notice & Button */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-xl p-3 flex items-start gap-3 mt-3 shadow-2xs">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="font-extrabold text-blue-950">Garantía de Legibilidad Impresa</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPdfTitleColor(pdfBgColor);
                          setPdfSubtitleColor("#475569");
                        }}
                        className="text-[10px] font-bold text-blue-700 hover:text-blue-900 bg-white hover:bg-blue-100/50 px-2 py-0.5 rounded-md border border-blue-200 transition-colors cursor-pointer"
                      >
                        ✨ Sincronizar Títulos
                      </button>
                    </div>
                    <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                      Al cambiar el fondo de encabezados, el sistema recomienda títulos y subtítulos armónicos. Además, los textos dentro de cajas oscuras y la barra de <strong>TOTAL ESTIMADO</strong> se imprimirán automáticamente con máximo contraste (blanco/dorado) para garantizar nitidez impecable.
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* LIVE INVOICE PREVIEW (5/12 cols) */}
            <div className="lg:col-span-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden p-6 space-y-6 relative sticky top-24 shadow-sm">
                
                {/* Stamp overlay */}
                <div className="absolute top-4 right-4 bg-emerald-50 border border-emerald-200 text-emerald-600 text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-md">
                  Simulación Activa
                </div>

                <div className="border-b border-slate-200 pb-4">
                  <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Resumen de Propuesta</span>
                  <h4 className="text-sm font-extrabold text-[#0B2545]">COTIZADOR UPCONTA & ANF</h4>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Emisión: {new Date().toLocaleDateString("es-ES")} • ECUADOR
                  </div>
                </div>

                {/* Proposal Line items details */}
                <div className="space-y-4 text-xs">
                  {/* Customer Block */}
                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Cliente</div>
                    <div className="font-bold text-slate-800 text-[11px] mt-0.5">{clientName || "Propuesta Estimada"}</div>
                    {clientRuc && <div className="text-slate-500 text-[10px]">RUC: {clientRuc}</div>}
                  </div>

                  {/* Selected Proposal Plans */}
                  {selectedProposalPlans.length > 0 && (
                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Planes Incluidos</span>
                      {selectedProposalPlans.map((plan) => {
                        const unitPrice = plan.precioPersonalizado !== null ? plan.precioPersonalizado : plan.precioBase;
                        const itemSubtotal = unitPrice * plan.cantidad;
                        return (
                          <div key={plan.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-800 text-xs">PLAN {plan.nombre}</span>
                                  <span className="text-[9px] font-extrabold uppercase bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                    {plan.tipoPlan}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-500 block mt-0.5">
                                  {plan.billingCycle === "annual" ? "Facturación Anual" : "Facturación Mensual"}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-slate-900 text-xs">
                                  Subtotal: ${itemSubtotal.toFixed(2)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveProposalPlan(plan.id)}
                                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                  title="Borrar plan de la propuesta"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cant:</span>
                                <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateProposalPlanQty(plan.id, plan.cantidad - 1)}
                                    className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                    title="Disminuir licencias"
                                  >
                                    -
                                  </button>
                                  <span className="text-[10px] font-bold text-slate-800">{plan.cantidad}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateProposalPlanQty(plan.id, plan.cantidad + 1)}
                                    className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                    title="Aumentar licencias"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1 transition-all">
                                <span className="text-[9.5px] text-slate-400 font-bold">Precio Unit: $</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={unitPrice}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value);
                                    handleUpdateProposalPlanPrice(plan.id, isNaN(val) ? 0 : val);
                                  }}
                                  className="w-16 bg-transparent text-right font-black text-xs text-slate-850 focus:outline-none p-0 border-none"
                                  title="Establecer precio personalizado para el plan"
                                />
                                <span className="text-[9.5px] text-slate-400 font-bold">{plan.cycleLabel}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Base Plan Discount if applicable */}
                  {selectedProposalPlans.length > 0 && planDiscountPct > 0 && (
                    <div className="flex justify-between items-center text-xs text-red-600 font-medium bg-red-50 p-2 border border-red-100 rounded">
                      <span>Descuento de Plan ({planDiscountPct}%)</span>
                      <span>-${planDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Addons summary listing */}
                  {allSelectedAddons.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-slate-200">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Módulos Extra (Add-ons)</span>
                      
                      <div className="space-y-2">
                        {allSelectedAddons.map((addon, idx) => {
                          const addonTotal = addon.precio * addon.cantidad;
                          return (
                            <div key={`${addon.nombre}-${addon.isDraftOtro ? "draft" : idx}`} className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm flex flex-col gap-2">
                              <div className="flex justify-between items-center text-[11px] gap-2">
                                <span className="font-bold text-slate-700 break-words">• {addon.nombre}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                  {!addon.isDraftOtro && (
                                    <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateAddonQty(addon.nombre, addon.cantidad - 1)}
                                        className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                        title="Disminuir cantidad"
                                      >
                                        -
                                      </button>
                                      <span className="text-[10px] font-bold text-slate-800">{addon.cantidad}</span>
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateAddonQty(addon.nombre, addon.cantidad + 1)}
                                        className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                        title="Aumentar cantidad"
                                      >
                                        +
                                      </button>
                                    </div>
                                  )}
                                  <span className="font-extrabold text-slate-800">${addonTotal.toFixed(2)}</span>
                                </div>
                              </div>
                              {addon.observaciones && (
                                <p className="text-[10px] text-slate-500 leading-snug bg-slate-50 rounded px-2 py-1 border border-slate-100 whitespace-pre-wrap break-words">
                                  <strong className="text-slate-600">Obs:</strong> {addon.observaciones}
                                </p>
                              )}
                              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Modificar Precio:</span>
                                <div className="flex items-center gap-1.5">
                                  <div className="flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5">
                                    <span className="text-slate-400 text-[10px] font-bold">$</span>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={addon.precio}
                                      onChange={(e) => {
                                        const val = parseFloat(e.target.value);
                                        if (addon.isDraftOtro) {
                                          setOtroAddonValor(e.target.value);
                                        } else {
                                          handleUpdateAddonPrice(addon.nombre, isNaN(val) ? 0 : val);
                                        }
                                      }}
                                      className="w-14 bg-transparent text-right font-bold text-[11px] text-slate-750 focus:outline-none p-0 border-none"
                                      title="Modificar precio unitario del Add-on"
                                    />
                                    <span className="text-[9px] text-slate-400 font-bold">{cycleLabel}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (addon.isDraftOtro) {
                                        setOtroAddonNombre("");
                                        setOtroAddonValor("");
                                        setOtroAddonObservaciones("");
                                        setOtroAddonActive(false);
                                      } else {
                                        handleRemoveAddon(addon.nombre);
                                      }
                                    }}
                                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                    title="Eliminar de la propuesta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected Signatures listing */}
                  {selectedSignatures.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-slate-200">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Firmas Electrónicas</span>
                      
                      <div className="space-y-2">
                        {selectedSignatures.map((sig) => {
                          const sigTotal = sig.precio * sig.cantidad;
                          return (
                            <div key={`${sig.tipo}-${sig.vigencia}`} className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm flex flex-col gap-2">
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="font-bold text-slate-700">
                                  • {sig.tipo === "PERSONA NATURAL" ? "P. Natural" : sig.tipo === "PERSONA NATURAL RUC" ? "P. Natural RUC" : sig.tipo === "PERSONA JURIDICA" ? "P. Jurídica" : "Promo Emprende"} ({sig.vigencia})
                                </span>
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateSignatureQty(sig.tipo, sig.vigencia, sig.cantidad - 1)}
                                      className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                      title="Disminuir cantidad"
                                    >
                                      -
                                    </button>
                                    <span className="text-[10px] font-bold text-slate-800">{sig.cantidad}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateSignatureQty(sig.tipo, sig.vigencia, sig.cantidad + 1)}
                                      className="text-[10px] font-black text-slate-600 hover:text-slate-900 px-1 cursor-pointer"
                                      title="Aumentar cantidad"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <span className="font-extrabold text-slate-800">${sigTotal.toFixed(2)}</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Modificar Precio:</span>
                                <div className="flex items-center gap-1.5">
                                  <div className="flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5">
                                    <span className="text-slate-400 text-[10px] font-bold">$</span>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={sig.precio}
                                      onChange={(e) => {
                                        const val = parseFloat(e.target.value);
                                        handleUpdateSignaturePrice(sig.tipo, sig.vigencia, isNaN(val) ? 0 : val);
                                      }}
                                      className="w-12 bg-transparent text-right font-bold text-[11px] text-slate-750 focus:outline-none p-0 border-none"
                                      title="Modificar precio unitario de la Firma"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSignature(sig.tipo, sig.vigencia)}
                                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                    title="Eliminar de la propuesta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Financial calculation block */}
                  <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal Neto</span>
                      <span className="font-semibold text-slate-800">${preTaxTotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-slate-500">
                      <span>IVA (15%) Ecuador</span>
                      <span className="font-semibold text-slate-800">${taxAmount.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-slate-800 text-sm font-black pt-2 border-t border-dashed border-slate-300">
                      <span>Total Estimado</span>
                      <span className="text-[#0B2545] font-extrabold text-base">${grandTotal.toFixed(2)} USD</span>
                    </div>
                  </div>

                  {/* Formas de Pago Preview */}
                  {hasAnyPaymentMethod && (
                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                        Formas de Pago
                      </span>
                      <div className="space-y-1.5">
                        {payCashEnabled && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[11px]">
                            <div className="flex justify-between items-center font-bold text-slate-800">
                              <span>• Efectivo o Transferencia</span>
                              <span className="text-[#0B2545] font-black">${cashFinalTotal.toFixed(2)}</span>
                            </div>
                            {payCashDiscountPct > 0 && (
                              <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                                Descuento {payCashDiscountPct}% (-${cashDiscountAmount.toFixed(2)})
                              </div>
                            )}
                          </div>
                        )}
                        {payCardEnabled && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[11px]">
                            <div className="flex justify-between items-center font-bold text-slate-800">
                              <span>• Tarjeta de Crédito (Corriente)</span>
                              <span className="text-[#0B2545] font-black">${grandTotal.toFixed(2)}</span>
                            </div>
                            {cardOptionsLabel && (
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                Tarjetas: {cardOptionsLabel}
                              </div>
                            )}
                          </div>
                        )}
                        {payDirectEnabled && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[11px]">
                            <div className="flex justify-between items-center font-bold text-slate-800">
                              <span>• Crédito Directo ({payDirectMonths} {payDirectMonths === 1 ? "mes" : "meses"})</span>
                              <span className="text-[#0B2545] font-black">${directMonthlyInstallment.toFixed(2)}/mes</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              Total financiado: ${directTotalWithInterest.toFixed(2)} USD{payDirectInterestPct > 0 ? ` (+${payDirectInterestPct}% interés)` : ""}
                            </div>
                          </div>
                        )}
                        {payAbonoEnabled && (
                          <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[11px]">
                            <div className="flex justify-between items-center font-bold text-slate-800">
                              <span>
                                • Abono{abonoEffectivePct > 0 ? ` (${abonoEffectivePct % 1 === 0 ? abonoEffectivePct.toFixed(0) : abonoEffectivePct.toFixed(1)}%)` : ""}: ${abonoEffectiveValue.toFixed(2)}
                              </span>
                              <span className="text-[#0B2545] font-black">{payAbonoMonths}x ${abonoMonthlyInstallment.toFixed(2)}/mes</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              Saldo restante: ${abonoRemaining.toFixed(2)} USD en {payAbonoMonths} {payAbonoMonths === 1 ? "mes adicional" : "meses adicionales"}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Copy / Share / Download Action Trigger Grid */}
                <div className="space-y-2">
                  <button
                    onClick={handleGenerarPDF}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0B2545] hover:bg-[#061830] text-white rounded-xl text-xs font-black uppercase tracking-wide transition-all cursor-pointer shadow-md border border-[#0B2545]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Propuesta Oficial PDF</span>
                  </button>

                  <button
                    onClick={copyToClipboard}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-200 cursor-pointer shadow-sm"
                  >
                    <Share2 className="w-4 h-4 text-[#0B2545]" />
                    <span>Copiar Propuesta al Portapapeles</span>
                  </button>

                  <button
                    onClick={shareOnWhatsApp}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-200 cursor-pointer shadow-sm"
                  >
                    <Send className="w-4 h-4 text-emerald-600" />
                    <span>Enviar por WhatsApp</span>
                  </button>
                </div>

                {/* Copied / Shared / PDF Success Toast Alerts */}
                <AnimatePresence>
                  {pdfSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="bg-blue-50 border border-blue-200 text-[#0B2545] text-xs p-3 rounded-lg text-center font-semibold"
                    >
                      ¡Documento PDF de Propuesta generado y descargado con éxito!
                    </motion.div>
                  )}

                  {quoteCopied && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="bg-blue-50 border border-blue-200 text-[#0B2545] text-xs p-3 rounded-lg text-center font-semibold"
                    >
                      ¡Propuesta copiada correctamente al portapapeles para enviar por Email o Chat!
                    </motion.div>
                  )}

                  {quoteShared && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-3 rounded-lg text-center font-semibold"
                    >
                      Abriendo canal de WhatsApp para enviar la cotización...
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </div>

          </div>
        </section>
          </div>
        )}

        {/* ==================================== TABS: FIRMAS ELECTRÓNICAS VIGENTES ==================================== */}
        {activeTab === "firmas" && (
          <div className="space-y-6 animate-fade-in">
            {/* Step 1: Select Type of Signature (4 Category Selector Cards) */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-amber-500" />
                    <span>1. Elije 1: Selecciona el Tipo de Firma Electrónica</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selecciona la modalidad acorde al perfil fiscal y tributario de tu cliente.
                  </p>
                </div>
                <span className="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                  Emisión Inmediata ANF AC
                </span>
              </div>

              {/* 4 Category Selector Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. Persona Natural */}
                <button
                  type="button"
                  onClick={() => {
                    setFirmaTypeSelect("PERSONA NATURAL");
                    if (!FIRMAS_DATA.some(f => f.tipo === "PERSONA NATURAL" && selectedVigencias.includes(f.vigencia))) {
                      setSelectedVigencias(["1 AÑO"]);
                    }
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
                    firmaTypeSelect === "PERSONA NATURAL"
                      ? "bg-blue-50/90 border-[#0B2545] ring-2 ring-[#0B2545] shadow-sm"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${firmaTypeSelect === "PERSONA NATURAL" ? "bg-[#0B2545] text-white" : "bg-blue-100 text-[#0B2545]"}`}>
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Persona Natural</h3>
                      <span className="text-[11px] text-slate-500 font-medium block">Sin RUC / Uso Personal</span>
                    </div>
                  </div>
                </button>

                {/* 2. Persona Natural con RUC */}
                <button
                  type="button"
                  onClick={() => {
                    setFirmaTypeSelect("PERSONA NATURAL RUC");
                    if (!FIRMAS_DATA.some(f => f.tipo === "PERSONA NATURAL RUC" && selectedVigencias.includes(f.vigencia))) {
                      setSelectedVigencias(["1 AÑO"]);
                    }
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
                    firmaTypeSelect === "PERSONA NATURAL RUC"
                      ? "bg-orange-50/90 border-orange-500 ring-2 ring-orange-500 shadow-sm"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${firmaTypeSelect === "PERSONA NATURAL RUC" ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-700"}`}>
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Con RUC</h3>
                      <span className="text-[11px] text-slate-500 font-medium block">Profesionales &amp; Comerciantes</span>
                    </div>
                  </div>
                </button>

                {/* 3. Persona Jurídica */}
                <button
                  type="button"
                  onClick={() => {
                    setFirmaTypeSelect("PERSONA JURIDICA");
                    if (!FIRMAS_DATA.some(f => f.tipo === "PERSONA JURIDICA" && selectedVigencias.includes(f.vigencia))) {
                      setSelectedVigencias(["1 AÑO"]);
                    }
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
                    firmaTypeSelect === "PERSONA JURIDICA"
                      ? "bg-purple-50/90 border-purple-600 ring-2 ring-purple-600 shadow-sm"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${firmaTypeSelect === "PERSONA JURIDICA" ? "bg-purple-600 text-white" : "bg-purple-100 text-purple-700"}`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Persona Jurídica</h3>
                      <span className="text-[11px] text-slate-500 font-medium block">Empresas &amp; Reps. Legales</span>
                    </div>
                  </div>
                </button>

                {/* 4. Promo Emprende */}
                <button
                  type="button"
                  onClick={() => {
                    setFirmaTypeSelect("PROMO EMPRENDE");
                    if (!FIRMAS_DATA.some(f => f.tipo === "PROMO EMPRENDE" && selectedVigencias.includes(f.vigencia))) {
                      setSelectedVigencias(["1 AÑO"]);
                    }
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
                    firmaTypeSelect === "PROMO EMPRENDE"
                      ? "bg-amber-50/90 border-amber-500 ring-2 ring-amber-500 shadow-sm"
                      : "bg-gradient-to-r from-amber-50/60 to-orange-50/60 border-amber-200 hover:border-amber-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${firmaTypeSelect === "PROMO EMPRENDE" ? "bg-amber-500 text-white" : "bg-amber-100 text-amber-800"}`}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Promo Emprende</h3>
                      <span className="text-[11px] text-amber-900 font-semibold block">Firma + Facturación UpConta</span>
                    </div>
                  </div>
                </button>
              </div>
            </section>

            {/* Step 2: Vigencias y Precios de la Firma Seleccionada */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-blue-600" />
                    <span>2. Vigencia y Precios: {firmaTypeSelect === "PERSONA NATURAL" ? "Persona Natural" : firmaTypeSelect === "PERSONA NATURAL RUC" ? "Persona Natural con RUC" : firmaTypeSelect === "PERSONA JURIDICA" ? "Persona Jurídica" : "Promo Emprende"}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selecciona 1 o 2 vigencias para comparar sus costos y generar el argumento de ventas paso a paso.
                  </p>
                </div>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Valores finales con IVA 15% incluido
                </span>
              </div>

              {/* Vigencia Cards Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 px-1 flex-wrap gap-2">
                  <span className="flex items-center gap-1.5 text-slate-800 font-extrabold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Haz clic en las tarjetas para seleccionar las vigencias a comparar (máx. 2):</span>
                  </span>
                  {selectedVigencias.length === 1 && (
                    <span className="text-[11px] text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 shadow-2xs">
                      💡 Comparación activa: {selectedVigencias[0]} vs {selectedVigencias[0] === "1 AÑO" ? "2 AÑOS" : "1 AÑO"} (predeterminada)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {FIRMAS_DATA.filter(f => f.tipo === firmaTypeSelect).map((item) => {
                    const isSelected = selectedVigencias.includes(item.vigencia);
                    const indexInSelection = selectedVigencias.indexOf(item.vigencia);

                    return (
                      <button
                        key={item.vigencia}
                        type="button"
                        onClick={() => handleToggleVigencia(item.vigencia)}
                        className={`p-4 rounded-xl border text-center transition-all cursor-pointer relative flex flex-col justify-between space-y-2 group ${
                          isSelected
                            ? indexInSelection === 0
                              ? "bg-slate-900 text-white border-slate-900 ring-2 ring-amber-400 shadow-md"
                              : "bg-[#0B2545] text-white border-[#0B2545] ring-2 ring-emerald-400 shadow-md"
                            : "bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        {item.vigencia !== "1 AÑO" && item.vigencia !== "15 DIAS" && !isSelected && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                            Mayor Ahorro
                          </span>
                        )}

                        {isSelected && (
                          <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1 ${
                            indexInSelection === 0
                              ? "bg-amber-400 text-slate-950"
                              : "bg-emerald-500 text-white"
                          }`}>
                            <Check className="w-2.5 h-2.5" />
                            <span>Opción {indexInSelection + 1}</span>
                          </span>
                        )}

                        <div>
                          <span className={`text-xs font-extrabold uppercase tracking-wider block ${
                            isSelected ? "text-amber-300" : "text-slate-500"
                          }`}>
                            {item.vigencia}
                          </span>
                          <div className="text-xl font-black mt-1">
                            ${item.precio.toFixed(2)}
                          </div>
                          <span className={`text-[10px] block font-semibold ${
                            isSelected ? "text-slate-300" : "text-emerald-600"
                          }`}>
                            IVA 15% Incluido
                          </span>
                        </div>

                        {/* Button to add signature to quotation */}
                        <div className="pt-2 border-t border-slate-200/20">
                          <span 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddSignatureDirect(firmaTypeSelect, item.vigencia, item.precio, 1);
                            }}
                            className={`w-full py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${
                              isSelected 
                                ? "bg-amber-400 text-slate-950 hover:bg-amber-300" 
                                : "bg-slate-200 text-slate-800 group-hover:bg-slate-800 group-hover:text-white"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Cargar Cotizador</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mensaje & Argumento Comercial para el Asesor (Calculador de Ahorro Comparativo) */}
              {(() => {
                const list = FIRMAS_DATA.filter(f => f.tipo === firmaTypeSelect);

                const getYearsFromVigencia = (v: string): number => {
                  if (v === "15 DIAS") return 15 / 365;
                  if (v.includes("1")) return 1;
                  if (v.includes("2")) return 2;
                  if (v.includes("3")) return 3;
                  if (v.includes("4")) return 4;
                  if (v.includes("5")) return 5;
                  return 1;
                };

                let v1_str = selectedVigencias[0] || "1 AÑO";
                let v2_str = selectedVigencias[1];

                // Rule: If only 1 selected, default comparison is 1 AÑO (or 2 AÑOS if 1 AÑO is selected)
                if (!v2_str || selectedVigencias.length === 1) {
                  if (v1_str === "1 AÑO") {
                    v2_str = "2 AÑOS";
                  } else {
                    v2_str = "1 AÑO";
                  }
                }

                let item1 = list.find(f => f.vigencia === v1_str) || list[0];
                let item2 = list.find(f => f.vigencia === v2_str) || list.find(f => f.vigencia === "2 AÑOS") || list[0];

                // Rule: "siendo siempre la firma de mayor vigencia al final para el comparativo"
                const years1 = getYearsFromVigencia(item1.vigencia);
                const years2 = getYearsFromVigencia(item2.vigencia);

                let vShorter = years1 <= years2 ? item1 : item2;
                let vLonger = years1 <= years2 ? item2 : item1;

                if (vShorter.vigencia === vLonger.vigencia) {
                  const altLonger = list.find(f => f.vigencia === "2 AÑOS") || list[list.length - 1];
                  if (altLonger && altLonger.vigencia !== vShorter.vigencia) {
                    vLonger = altLonger;
                  }
                }

                const yearsShorter = getYearsFromVigencia(vShorter.vigencia);
                const yearsLonger = getYearsFromVigencia(vLonger.vigencia);

                const priceShorter = vShorter.precio;
                const priceLonger = vLonger.precio;

                // Difference in price and extra years
                const diffPrice = Math.max(0, priceLonger - priceShorter);
                const diffYearsNum = Math.round(Math.max(1, yearsLonger - yearsShorter));
                const diffYearsText = diffYearsNum === 1 ? "1 año más" : `${diffYearsNum} años más`;

                // Effective annual cost for the longer duration
                const annualLonger = priceLonger / (yearsLonger || 1);

                // Benchmark comparison for total savings (vs renewing 1-year signature annually over yearsLonger)
                const item1Year = list.find(f => f.vigencia === "1 AÑO") || list[0];
                const cost1YearRenewal = item1Year.precio * (yearsLonger || 1);
                const ahorroTotal = Math.max(0, cost1YearRenewal - priceLonger);
                const pctAhorro = cost1YearRenewal > 0 ? ((ahorroTotal / cost1YearRenewal) * 100).toFixed(0) : "0";

                const isPromoEmprende = firmaTypeSelect === "PROMO EMPRENDE";

                const tipoNombre = firmaTypeSelect === "PERSONA NATURAL" ? "Persona Natural" 
                  : firmaTypeSelect === "PERSONA NATURAL RUC" ? "Persona Natural con RUC"
                  : firmaTypeSelect === "PERSONA JURIDICA" ? "Persona Jurídica" 
                  : "Promo Emprende (Firma + Facturador)";

                const pitchMsg = isPromoEmprende ? `🔥 *OFERTA RECOMENDADA PROMO EMPRENDE - ANF AC* 📜\n\n• *Opción por ${vShorter.vigencia}:* *$${priceShorter.toFixed(2)} USD*\n\n💡 *OPCIÓN RECOMENDADA por ${vLonger.vigencia}:* *$${priceLonger.toFixed(2)} USD*\n👉 Por solo *$${diffPrice.toFixed(2)} USD adicionales*, obtiene *${diffYearsText}* de vigencia.\n👉 Firma + Facturador a solo *$${annualLonger.toFixed(2)} USD por año*.\n👉 Ahorro total: *$${ahorroTotal.toFixed(2)} USD* (${pctAhorro}% de descuento).\n🎁 *INCLUYE GRATIS:* Facturador Electrónico + Firmador PC + App Celular.\n\n¿Desea emitir su factura con la opción recomendada de *${vLonger.vigencia}*?`
                : `🔥 *OFERTA RECOMENDADA FIRMA ELECTRÓNICA - ANF AC* 📜\n\n• *Opción por ${vShorter.vigencia}:* *$${priceShorter.toFixed(2)} USD*\n\n💡 *OPCIÓN RECOMENDADA por ${vLonger.vigencia}:* *$${priceLonger.toFixed(2)} USD*\n👉 Por solo *$${diffPrice.toFixed(2)} USD adicionales*, obtiene *${diffYearsText}* de vigencia.\n👉 Su firma le sale a solo *$${annualLonger.toFixed(2)} USD por año*.\n👉 Ahorro total: *$${ahorroTotal.toFixed(2)} USD* (${pctAhorro}% de descuento).\n🎁 *INCLUYE GRATIS:* Firmador PC + App Celular por los ${vLonger.vigencia}.\n\n¿Desea emitir su factura con la opción recomendada de *${vLonger.vigencia}*?`;

                return (
                  <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/60 border border-amber-300 rounded-2xl p-5 space-y-4 shadow-sm">
                    {/* Header bar */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-amber-200/80 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-black shadow-xs">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5 flex-wrap">
                            <span>💡 Argumento de Venta Comparativo:</span>
                            <span className="bg-amber-200 text-amber-950 text-xs px-2.5 py-0.5 rounded-md font-extrabold border border-amber-300">
                              {vShorter.vigencia} vs {vLonger.vigencia}
                            </span>
                          </h4>
                          <p className="text-xs text-amber-900 font-medium mt-0.5">
                            {isPromoEmprende 
                              ? `Por solo +$${diffPrice.toFixed(2)} USD más obtiene ${diffYearsText} de Firma + Facturador GRATIS.`
                              : `Por solo +$${diffPrice.toFixed(2)} USD más obtiene ${diffYearsText} de vigencia + Firmador PC y App Celular GRATIS.`
                            }
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyPitch(pitchMsg)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer shrink-0"
                      >
                        {copiedPitch ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>¡Argumento Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copiar Argumento de Venta</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Comparative Cards Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-2xs space-y-1">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                          1️⃣ Opción {vShorter.vigencia}
                        </span>
                        <div className="text-lg font-black text-slate-900">
                          ${priceShorter.toFixed(2)} USD
                        </div>
                        <span className="text-[11px] text-slate-500 block font-medium">
                          Inversión base inicial
                        </span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-emerald-300 shadow-2xs space-y-1">
                        <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block">
                          2️⃣ Opción {vLonger.vigencia} (Recomendada)
                        </span>
                        <div className="text-lg font-black text-emerald-900">
                          ${priceLonger.toFixed(2)} USD
                        </div>
                        <span className="text-[11px] text-emerald-800 block font-bold">
                          +$${diffPrice.toFixed(2)} USD por {diffYearsText} <span className="text-slate-600 font-medium">({isPromoEmprende ? `Firma + Facturador a $${annualLonger.toFixed(2)}/año` : `$${annualLonger.toFixed(2)}/año`})</span>
                        </span>
                      </div>

                      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white p-3.5 rounded-xl border border-emerald-800 shadow-sm space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-wider block text-emerald-200">
                          💰 Ahorro Total &amp; Beneficio
                        </span>
                        <div className="text-xl font-black text-white">
                          ${ahorroTotal.toFixed(2)} USD
                        </div>
                        <span className="text-[11px] font-extrabold text-emerald-100 block">
                          {isPromoEmprende ? "🎁 ¡Firma + Facturador + App Celular GRATIS!" : "🎁 ¡Firmador PC + App Celular GRATIS!"}
                        </span>
                      </div>
                    </div>

                    {/* Text Preview Box for Advisor */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-extrabold text-amber-950 uppercase tracking-wider block">
                        📋 Vista previa del mensaje directo para el cliente:
                      </span>
                      <div className="bg-slate-950 text-amber-200 p-4 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed border border-slate-800 max-h-60 overflow-y-auto select-all shadow-inner">
                        {pitchMsg}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* Requisitos de Solicitud (Full Width) */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-extrabold text-amber-400 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span>Requisitos de Solicitud ({firmaTypeSelect === "PERSONA JURIDICA" ? "Persona Jurídica" : "Persona Natural / RUC / Promo"})</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Envía estos requisitos para la emisión inmediata de la firma electrónica.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyRequirements(
                    firmaTypeSelect === "PERSONA JURIDICA"
                      ? `Formatos de archivos: Imagen o Pdf. 📂\n\n✅ Cédula o pasaporte ambos lados a color, legible y vigente.\n\n✅ Fotografía sosteniendo la cédula o pasaporte por la parte frontal a la altura de su cuello.\n\n✅ Certificado de Ruc.\n✅ Nombramiento \n✅ Constitución\n✅ Comprobante de pago.\n \nDATOS DEL TITULAR DE LA FIRMA: 📧📲\n\n✅ Correo electrónico personal:\n✅ Correo electrónico de la empresa:\n✅ Celular:\n✅ Dirección de domicilio:\n✅ Provincia de residencia: \n✅ Ciudad de residencia:`
                      : `Formatos de archivos: Imagen o Pdf. 📂\n\n✅ Cédula o pasaporte, ambos lados, a color, legible y vigente.\n\n✅ Fotografía sosteniendo la cédula o pasaporte por la parte frontal a la altura de su cuello.\n\n✅ Comprobante de pago.\n\n✅ Certificado Ruc.\n \nDatos del titular de la firma electrónica: 📧📲\n\n✅ Correo electrónico personal:\n✅ Celular:\n✅ Dirección de domicilio:\n✅ Provincia de residencia: \n✅ Ciudad de residencia:`
                  )}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer shrink-0"
                >
                  {copiedRequirements ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>¡Copiados!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar Requisitos</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed space-y-3">
                {firmaTypeSelect === "PERSONA JURIDICA" ? (
                  <>
                    <p className="font-bold text-amber-300">Formatos de archivos: Imagen o Pdf. 📂</p>
                    <ul className="space-y-1.5 pl-1">
                      <li>✅ Cédula o pasaporte ambos lados a color, legible y vigente.</li>
                      <li>✅ Fotografía sosteniendo la cédula o pasaporte por la parte frontal a la altura de su cuello.</li>
                      <li>✅ Certificado de Ruc.</li>
                      <li>✅ Nombramiento</li>
                      <li>✅ Constitución</li>
                      <li>✅ Comprobante de pago.</li>
                    </ul>
                    <p className="font-bold text-amber-300 pt-2 border-t border-slate-800">DATOS DEL TITULAR DE LA FIRMA: 📧📲</p>
                    <ul className="space-y-1 pl-1 text-slate-300">
                      <li>✅ Correo electrónico personal:</li>
                      <li>✅ Correo electrónico de la empresa:</li>
                      <li>✅ Celular:</li>
                      <li>✅ Dirección de domicilio:</li>
                      <li>✅ Provincia de residencia:</li>
                      <li>✅ Ciudad de residencia:</li>
                    </ul>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-amber-300">Formatos de archivos: Imagen o Pdf. 📂</p>
                    <ul className="space-y-1.5 pl-1">
                      <li>✅ Cédula o pasaporte, ambos lados, a color, legible y vigente.</li>
                      <li>✅ Fotografía sosteniendo la cédula o pasaporte por la parte frontal a la altura de su cuello.</li>
                      <li>✅ Comprobante de pago.</li>
                      <li>✅ Certificado Ruc.</li>
                    </ul>
                    <p className="font-bold text-amber-300 pt-2 border-t border-slate-800">Datos del titular de la firma electrónica: 📧📲</p>
                    <ul className="space-y-1 pl-1 text-slate-300">
                      <li>✅ Correo electrónico personal:</li>
                      <li>✅ Celular:</li>
                      <li>✅ Dirección de domicilio:</li>
                      <li>✅ Provincia de residencia:</li>
                      <li>✅ Ciudad de residencia:</li>
                    </ul>
                  </>
                )}
              </div>
            </div>

            {/* TABLA COMPARATIVA DE TIPOS DE FIRMA AT THE BOTTOM */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#0B2545]" />
                  <span>Tabla Comparativa de Modalidades de Firma Electrónica</span>
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">Precios finales incluyen el 15% de IVA</span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#0B2545] text-white font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-3 border-b border-slate-800">Tipo de Firma</th>
                      <th className="p-3 border-b border-slate-800">Dirigido a</th>
                      <th className="p-3 border-b border-slate-800">Vigencias</th>
                      <th className="p-3 border-b border-slate-800">Precios (IVA Incl.)</th>
                      <th className="p-3 border-b border-slate-800">Validez SRI</th>
                      <th className="p-3 border-b border-slate-800">Requisitos Clave</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-extrabold text-slate-900 flex items-center gap-1.5">
                        <User className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>Persona Natural</span>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">Ciudadanos sin RUC para trámites públicos o contratos</td>
                      <td className="p-3 font-bold text-slate-700">15 Días a 5 Años</td>
                      <td className="p-3 font-black text-slate-900">$6.90 – $55.41</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Incluido
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">Cédula, Foto Rostro, Pago</td>
                    </tr>

                    <tr className="hover:bg-slate-50 transition-colors bg-slate-50/30">
                      <td className="p-3 font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>Persona Natural RUC</span>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">Profesionales independientes, comerciantes y artesanos con RUC</td>
                      <td className="p-3 font-bold text-slate-700">1 Año a 5 Años</td>
                      <td className="p-3 font-black text-slate-900">$18.20 – $55.41</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Incluido
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">Cédula, Foto Rostro, Pago, RUC</td>
                    </tr>

                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Persona Jurídica</span>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">Representantes Legales de empresas (S.A.S., Cía Ltda, S.A.)</td>
                      <td className="p-3 font-bold text-slate-700">1 Año a 5 Años</td>
                      <td className="p-3 font-black text-slate-900">$21.84 – $63.12</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Incluido
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">Cédula, Foto Rostro, RUC, Nombramiento, Constitución</td>
                    </tr>

                    <tr className="hover:bg-amber-50/50 transition-colors bg-amber-50/20">
                      <td className="p-3 font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>Promo Emprende</span>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">Pymes y emprendedores (Firma + Sistema de Facturación UpConta)</td>
                      <td className="p-3 font-bold text-slate-700">1 Año a 3 Años</td>
                      <td className="p-3 font-black text-slate-900">$24.00 – $38.00</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded font-black text-[10px]">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          Incluye Facturación
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">Cédula, Foto Rostro, RUC, Pago</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA: CUENTAS BANCARIAS (ANF AC & UPCONTA S.A.S.) */}
        {/* ========================================================================= */}
        {activeTab === "cuentas" && (
          <div className="space-y-6">
            
            {/* Header Banner for Cuentas Bancarias */}
            <div className="bg-gradient-to-r from-[#0B2545] via-[#003566] to-[#0B2545] text-white p-6 rounded-2xl shadow-md border border-slate-700 space-y-2">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl font-black shadow-sm ${
                  companyMode === "upconta" ? "bg-orange-500 text-white" : companyMode === "firmas" ? "bg-amber-400 text-slate-950" : "bg-emerald-500 text-slate-950"
                }`}>
                  <Landmark className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                    <span>
                      {companyMode === "upconta"
                        ? "Cuenta Bancaria Oficial UpConta S.A.S."
                        : companyMode === "firmas"
                        ? "Cuenta Bancaria Oficial ANFAC (Firmas Electrónicas.ec)"
                        : "Cuentas Bancarias Oficiales para Depósito o Transferencia"}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300 font-medium">
                    {companyMode === "upconta"
                      ? "Datos bancarios de Banco Pichincha para el pago de Planes Facturación, ERP Contable y Plan Contador UpConta."
                      : companyMode === "firmas"
                      ? "Datos bancarios de Banco Internacional para el pago de Firmas y Certificados Electrónicos."
                      : "Utiliza cualquiera de estas cuentas para realizar el pago de Firmas Electrónicas o Planes UpConta. Copia los datos o la imagen para enviar al cliente por WhatsApp."}
                  </p>
                </div>
              </div>
            </div>

            {/* Grid with 2 Cards: ANF AC and UPCONTA S.A.S. */}
            <div className={`grid grid-cols-1 ${companyMode === "all" ? "lg:grid-cols-2" : "max-w-2xl mx-auto"} gap-6 items-stretch`}>
              
              {/* CARD 1: ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A. (Visible for firmas and all) */}
              {(companyMode === "firmas" || companyMode === "all") && (
                <div className="bg-white border-2 border-amber-300 rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between relative overflow-hidden">
                <div className="space-y-4">
                  {/* Card Header with Yellow & Blue theme */}
                  <div className="bg-[#0B2545] text-white p-4 rounded-xl flex items-center justify-between border border-amber-500/30">
                    <div>
                      <h3 className="text-base font-black text-white uppercase tracking-wide flex items-center gap-2">
                        <span>Datos para pago</span>
                      </h3>
                      <span className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider block mt-0.5">
                        DEPÓSITO O TRANSFERENCIA
                      </span>
                    </div>
                    <span className="bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-lg uppercase shadow-2xs">
                      ANF AC
                    </span>
                  </div>

                  {/* Details List */}
                  <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200/60 space-y-2.5 text-xs text-slate-800 font-semibold">
                    <div className="flex items-start gap-1.5">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Razón Social:</span>
                        <span className="font-extrabold text-slate-900 text-sm">ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A.</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">RUC:</span>
                        <span className="font-extrabold text-slate-800">1792601215001</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Banco:</span>
                        <span className="font-extrabold text-slate-800">Banco Internacional</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Tipo de cuenta:</span>
                        <span className="font-extrabold text-slate-800">Cuenta Corriente</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Número de Cuenta:</span>
                        <span className="font-black text-blue-700 text-base">0700626089</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Correo electrónico:</span>
                        <span className="font-bold text-slate-800">info@anf.ac</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Teléfono:</span>
                        <span className="font-bold text-slate-800">02 3826877</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-amber-200/40">
                      <span className="text-amber-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Dirección:</span>
                        <span className="font-medium text-slate-700 text-xs block leading-tight">
                          Av. 12 de Octubre N24-739 y av. Colón. Edif. Torre Boreal, Torre A, Piso 6 Of. 603
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Web Footer Pill */}
                  <div className="bg-[#0B2545] text-amber-400 text-center py-2 px-4 rounded-xl text-xs font-black tracking-wider">
                    ANFAC AUTORIDAD DE CERTIFICACIÓN ECUADOR C.A. • www.anf.ac
                  </div>
                </div>

                {/* Copy Actions */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCopyBankImage}
                    className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-black text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-400"
                  >
                    {copiedBankImage ? (
                      <>
                        <Check className="w-4 h-4 text-slate-950" />
                        <span>¡Imagen Copiada al Portapapeles!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-slate-950" />
                        <span>Copiar Imagen para Pegar en WhatsApp</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyBankText}
                    className="w-full py-2 px-4 bg-white hover:bg-slate-100 active:scale-98 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {copiedBankText ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>¡Texto de Cuenta Copiado!</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 text-slate-600" />
                        <span>Copiar Texto de Cuenta Bancaria</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* CARD 2: UPCONTA S.A.S. */}
            {(companyMode === "upconta" || companyMode === "all") && (
              <div className="bg-white border-2 border-orange-200 rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between relative overflow-hidden">
                <div className="space-y-4">
                  {/* Card Header with Orange theme */}
                  <div className="bg-[#0B2545] text-white p-4 rounded-xl flex items-center justify-between border border-orange-500/30">
                    <div>
                      <h3 className="text-base font-black text-white uppercase tracking-wide flex items-center gap-2">
                        <span>Datos para pago</span>
                      </h3>
                      <span className="text-[11px] font-extrabold text-orange-400 uppercase tracking-wider block mt-0.5">
                        DEPÓSITO O TRANSFERENCIA
                      </span>
                    </div>
                    <span className="bg-orange-500 text-white font-black text-xs px-2.5 py-1 rounded-lg uppercase shadow-2xs">
                      UPCONTA S.A.S.
                    </span>
                  </div>

                  {/* Details List */}
                  <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-200/60 space-y-2.5 text-xs text-slate-800 font-semibold">
                    <div className="flex items-start gap-1.5">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Razón Social:</span>
                        <span className="font-extrabold text-slate-900 text-sm">UPCONTA S.A.S.</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">RUC:</span>
                        <span className="font-extrabold text-slate-800">1793221216001</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Banco:</span>
                        <span className="font-extrabold text-slate-800">Banco Pichincha</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Tipo de cuenta:</span>
                        <span className="font-extrabold text-slate-800">Ahorros</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Número de Cuenta:</span>
                        <span className="font-black text-sky-700 text-base">2212935613</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Correo electrónico:</span>
                        <span className="font-bold text-slate-800">tesoreria@upconta.com</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 pt-1.5 border-t border-orange-200/40">
                      <span className="text-orange-500 font-black">▶</span>
                      <div>
                        <span className="text-[11px] text-slate-500 font-bold block">Teléfono:</span>
                        <span className="font-bold text-slate-800">02 382 6772</span>
                      </div>
                    </div>
                  </div>

                  {/* Web Footer Pill */}
                  <div className="bg-[#0B2545] text-orange-400 text-center py-2 px-4 rounded-xl text-xs font-black tracking-wider">
                    UPCONTA S.A.S. • www.upconta.com
                  </div>
                </div>

                {/* Copy Actions */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCopyUpContaBankImage}
                    className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white font-black text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-orange-400"
                  >
                    {copiedUpContaBankImage ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>¡Imagen Copiada al Portapapeles!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-white" />
                        <span>Copiar Imagen para Pegar en WhatsApp</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyUpContaBankText}
                    className="w-full py-2 px-4 bg-white hover:bg-slate-100 active:scale-98 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {copiedUpContaBankText ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>¡Texto de Cuenta Copiado!</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 text-slate-600" />
                        <span>Copiar Texto de Cuenta Bancaria</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            </div>
          </div>
        )}

        {/* ==================================== TABS: PLAN CONTADOR ==================================== */}
        {activeTab === "contador" && <ContadorModule />}

        {/* ==================================== TABS: REGISTRO DE VENTAS ==================================== */}
        {activeTab === "ventas" && <VentasModule companyMode={companyMode} accessProfile={accessProfile} />}

        {/* ==================================== TABS: LINKS & VIDEOS DE SOPORTE ==================================== */}
        {activeTab === "links" && <LinksModule />}

        {/* ==================================== TABS: MENSAJES RÁPIDOS ==================================== */}
        {activeTab === "mensajes" && <MensajesModule />}

        {/* ==================================== TABS: DASHBOARD METRICAS ==================================== */}
        {activeTab === "dashboard" && <DashboardModule companyMode={companyMode} accessProfile={accessProfile} />}

        {/* ==================================== TABS: REPORTES COMERCIALES GERENCIALES ==================================== */}
        {activeTab === "reporte_upconta" && accessProfile === "180890" && <ReporteGerencialModule empresa="upconta" />}
        {activeTab === "reporte_firmas" && accessProfile === "1998" && <ReporteGerencialModule empresa="firmas" />}

        {/* ==================================== TABS: RALLY DE VENTAS DAKAR ==================================== */}
        {activeTab === "rally" && <RallyModule companyMode={companyMode} />}

      </main>

      {/* Color Picker Dialog Modal ("Abanico de Colores") */}
      <ColorPickerDialog
        isOpen={colorPickerTarget !== null}
        onClose={() => setColorPickerTarget(null)}
        initialColor={
          colorPickerTarget === "bg"
            ? pdfBgColor
            : colorPickerTarget === "title"
            ? pdfTitleColor
            : colorPickerTarget === "sub"
            ? pdfSubtitleColor
            : "#0b2545"
        }
        onSelectColor={(newColor) => {
          if (colorPickerTarget === "bg") {
            setPdfBgColor(newColor);
            setPdfTitleColor(newColor);
            setPdfSubtitleColor("#475569");
          }
          if (colorPickerTarget === "title") setPdfTitleColor(newColor);
          if (colorPickerTarget === "sub") setPdfSubtitleColor(newColor);
        }}
        titleName={
          colorPickerTarget === "bg"
            ? "Fondo de Encabezados"
            : colorPickerTarget === "title"
            ? "Color de Título"
            : "Color de Subtítulos"
        }
      />

      {/* Modal de Previsualización de Arte Oficial */}
      {previewImageModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setPreviewImageModal(null)}
        >
          <div 
            className="relative max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Encabezado del modal */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 min-w-0">
                <span className="bg-[#FFB703] text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase shrink-0">
                  Arte Oficial
                </span>
                <h3 className="text-sm font-black text-slate-900 truncate">
                  {previewImageModal.title}
                </h3>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                {previewImageModal.downloadFileName && (
                  <button
                    type="button"
                    onClick={() => downloadArteImage(previewImageModal.url, previewImageModal.downloadFileName!)}
                    className="inline-flex items-center gap-1.5 bg-[#FF9100] hover:bg-[#F77F00] text-slate-950 font-black text-xs px-3.5 py-1.5 rounded-lg shadow-2xs cursor-pointer transition-all active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewImageModal(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
                  title="Cerrar vista previa"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Imagen en grande centrada */}
            <div className="p-4 sm:p-6 bg-slate-100/60 flex items-center justify-center overflow-auto max-h-[78vh]">
              <img
                src={previewImageModal.url}
                alt={previewImageModal.title}
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl shadow-md border border-slate-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding section */}
      <footer className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-slate-900 text-center text-slate-500 text-xs">
        <p className="font-light leading-relaxed">
          {accessProfile === "1998" || accessProfile === "070926" || accessProfile === "123456"
            ? "Firmas Electrónicas.ec by: anf © 2026. Todos los derechos reservados."
            : accessProfile === "180890" || accessProfile === "170622"
            ? "UpConta S.A.S. © 2026. Todos los derechos reservados."
            : "UpConta & Firmas Electrónicas.ec by: anf © 2026. Todos los derechos reservados."}
        </p>
        <p className="text-[10px] text-slate-600 mt-1">
          Las tarifas mostradas incluyen el 15% de IVA aplicable para Ecuador.
        </p>
      </footer>

    </div>
  );
}
