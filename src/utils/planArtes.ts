import arteLight from '../assets/artes/up_light.png';
import arteBase from '../assets/artes/up_base.png';
import artePower from '../assets/artes/up_power.png';
import arteInicial from '../assets/artes/up_inicial.png';
import arteIntermedio from '../assets/artes/up_intermedio.png';
import arteIdeal from '../assets/artes/up_ideal.png';
import arteProfesional from '../assets/artes/up_profesional.png';
import arteUltra from '../assets/artes/up_ultra.png';

// ERP Artes Oficiales
import arteErpStart from '../assets/artes/Plan-Up-Start (1).png';
import arteErpPlus from '../assets/artes/Plan-Up-Plus (1).png';
import arteErpPremium from '../assets/artes/Plan-Up-Premium (1).png';

// Contador Artes Oficiales
import arteComFunIlimitado from '../assets/artes/COM FUN LIMITADO.png';
import arteContadorSegmentado from '../assets/artes/Plan-Contador-Segmentado.png';
import arteContadorTax from '../assets/artes/Plan-Contador-TAX.png';
import arteContadorIlimitado from '../assets/artes/Plan-Contador-Ilimitado.png';

export interface PlanArteItem {
  planKey: string;
  planName: string;
  officialTitle: string;
  downloadFileName: string;
  imageUrl: string;
  precio: string;
}

export const PLAN_ARTES_MAP: Record<string, PlanArteItem> = {
  // Facturación Electrónica
  "UP LIGHT": {
    planKey: "UP LIGHT",
    planName: "Up Light",
    officialTitle: "Plan Facturación Electrónica Up Light",
    downloadFileName: "1. LIGHT.png",
    imageUrl: arteLight,
    precio: "$10 + IVA",
  },
  "UP BASE": {
    planKey: "UP BASE",
    planName: "Up Base",
    officialTitle: "Plan Facturación Electrónica Up Base",
    downloadFileName: "2. BASE.png",
    imageUrl: arteBase,
    precio: "$25 + IVA",
  },
  "UP POWER": {
    planKey: "UP POWER",
    planName: "Up Power",
    officialTitle: "Plan Facturación Electrónica Up Power",
    downloadFileName: "3. POWER.png",
    imageUrl: artePower,
    precio: "$55 + IVA",
  },
  "UP INICIAL": {
    planKey: "UP INICIAL",
    planName: "Up Inicial",
    officialTitle: "Plan Facturación Electrónica Up Inicial",
    downloadFileName: "4. INICIAL. .png",
    imageUrl: arteInicial,
    precio: "$10 + IVA",
  },
  "UP INTERMEDIO": {
    planKey: "UP INTERMEDIO",
    planName: "Up Intermedio",
    officialTitle: "Plan Facturación Electrónica Up Intermedio",
    downloadFileName: "5. INTERMEDIO.png",
    imageUrl: arteIntermedio,
    precio: "$15 + IVA",
  },
  "UP IDEAL PLUS": {
    planKey: "UP IDEAL PLUS",
    planName: "Up Ideal +",
    officialTitle: "Plan Facturación Electrónica Up Ideal +",
    downloadFileName: "6. IDEAL.png",
    imageUrl: arteIdeal,
    precio: "$25 + IVA",
  },
  "UP PROFESIONAL PLUS": {
    planKey: "UP PROFESIONAL PLUS",
    planName: "Up Profesional +",
    officialTitle: "Plan Facturación Electrónica Up Profesional +",
    downloadFileName: "7. PROFESSIONAL.png",
    imageUrl: arteProfesional,
    precio: "$80 + IVA",
  },
  "UP ULTRA": {
    planKey: "UP ULTRA",
    planName: "Up Ultra",
    officialTitle: "Plan Facturación Electrónica Up Ultra",
    downloadFileName: "8. ULTRA.png",
    imageUrl: arteUltra,
    precio: "$150 + IVA",
  },

  // Planes ERP
  "ERP START": {
    planKey: "ERP START",
    planName: "ERP Start",
    officialTitle: "Plan Up ERP Start",
    downloadFileName: "Plan-Up-Start.png",
    imageUrl: arteErpStart,
    precio: "$34.31 / mes",
  },
  "ERP PLUS": {
    planKey: "ERP PLUS",
    planName: "ERP Plus",
    officialTitle: "Plan Up ERP Plus",
    downloadFileName: "Plan-Up-Plus.png",
    imageUrl: arteErpPlus,
    precio: "$50.00 / mes",
  },
  "ERP PREMIUN": {
    planKey: "ERP PREMIUN",
    planName: "ERP Premium",
    officialTitle: "Plan Up ERP Premium",
    downloadFileName: "Plan-Up-Premium.png",
    imageUrl: arteErpPremium,
    precio: "$79.90 / mes",
  },
  "ERP PREMIUM": {
    planKey: "ERP PREMIUN",
    planName: "ERP Premium",
    officialTitle: "Plan Up ERP Premium",
    downloadFileName: "Plan-Up-Premium.png",
    imageUrl: arteErpPremium,
    precio: "$79.90 / mes",
  },

  // Planes Contador
  "CONTADOR 1 EMPRESA": {
    planKey: "CONTADOR 1 EMPRESA",
    planName: "Contador 1 Empresa",
    officialTitle: "Plan Contador Segmentado UpConta",
    downloadFileName: "Plan-Contador-Segmentado.png",
    imageUrl: arteContadorSegmentado,
    precio: "$50.00",
  },
  "CONTADOR 3 EMPRESA": {
    planKey: "CONTADOR 3 EMPRESA",
    planName: "Contador 3 Empresas",
    officialTitle: "Plan Contador Segmentado UpConta",
    downloadFileName: "Plan-Contador-Segmentado.png",
    imageUrl: arteContadorSegmentado,
    precio: "$100.00",
  },
  "CONTADOR 6 EMPRESA": {
    planKey: "CONTADOR 6 EMPRESA",
    planName: "Contador 6 Empresas",
    officialTitle: "Plan Contador Segmentado UpConta",
    downloadFileName: "Plan-Contador-Segmentado.png",
    imageUrl: arteContadorSegmentado,
    precio: "$150.00",
  },
  "CONTADOR 10 EMPRESA": {
    planKey: "CONTADOR 10 EMPRESA",
    planName: "Contador 10 Empresas",
    officialTitle: "Plan Contador Segmentado UpConta",
    downloadFileName: "Plan-Contador-Segmentado.png",
    imageUrl: arteContadorSegmentado,
    precio: "$200.00",
  },
  "TAX ILIMITADOS": {
    planKey: "TAX ILIMITADOS",
    planName: "Tax Ilimitados",
    officialTitle: "Plan Contador TAX UpConta",
    downloadFileName: "Plan-Contador-TAX.png",
    imageUrl: arteContadorTax,
    precio: "$100.00",
  },
  "CONTADOR ILIMITADO": {
    planKey: "CONTADOR ILIMITADO",
    planName: "Contador Ilimitado",
    officialTitle: "Plan Contador Ilimitado UpConta",
    downloadFileName: "Plan-Contador-Ilimitado.png",
    imageUrl: arteContadorIlimitado,
    precio: "$300.00",
  },
  "COM FUN LIMITADO": {
    planKey: "COM FUN LIMITADO",
    planName: "Com Fun Ilimitado",
    officialTitle: "Com Fun Ilimitado UpConta",
    downloadFileName: "COM FUN LIMITADO.png",
    imageUrl: arteComFunIlimitado,
    precio: "Consultar",
  },
  "COM FUN ILIMITADO": {
    planKey: "COM FUN LIMITADO",
    planName: "Com Fun Ilimitado",
    officialTitle: "Com Fun Ilimitado UpConta",
    downloadFileName: "COM FUN LIMITADO.png",
    imageUrl: arteComFunIlimitado,
    precio: "Consultar",
  },
  "PLAN CONTADOR FULL X10": {
    planKey: "PLAN CONTADOR FULL X10",
    planName: "Plan Contador Full X10",
    officialTitle: "Plan Contador Full x 10 Empresas UpConta",
    downloadFileName: "Plan-Contador-Full-X10.jpg",
    imageUrl: "/assets/aistudio/PLAN_CONTADOR_10_EMPERESAS_POR_APROBAR_6f7db681.jpg",
    precio: "$799 + IVA",
  }
};

/**
 * Normalizes plan name to find its visual art
 */
export function getPlanArte(planName?: string | null): PlanArteItem | null {
  if (!planName) return null;
  const upper = planName.trim().toUpperCase();
  
  if (PLAN_ARTES_MAP[upper]) {
    return PLAN_ARTES_MAP[upper];
  }

  // ERP Matching
  if (upper.includes("START")) return PLAN_ARTES_MAP["ERP START"];
  if (upper.includes("PLUS") && (upper.includes("ERP") || !upper.includes("UP"))) return PLAN_ARTES_MAP["ERP PLUS"];
  if (upper.includes("PREMIUN") || upper.includes("PREMIUM")) return PLAN_ARTES_MAP["ERP PREMIUN"];

  // Facturación Matching
  if (upper.includes("LIGHT")) return PLAN_ARTES_MAP["UP LIGHT"];
  if (upper.includes("BASE")) return PLAN_ARTES_MAP["UP BASE"];
  if (upper.includes("POWER")) return PLAN_ARTES_MAP["UP POWER"];
  if (upper.includes("INICIAL")) return PLAN_ARTES_MAP["UP INICIAL"];
  if (upper.includes("INTERMEDIO")) return PLAN_ARTES_MAP["UP INTERMEDIO"];
  if (upper.includes("IDEAL")) return PLAN_ARTES_MAP["UP IDEAL PLUS"];
  if (upper.includes("PROFESIONAL") || upper.includes("PROFESSIONAL")) return PLAN_ARTES_MAP["UP PROFESIONAL PLUS"];
  if (upper.includes("ULTRA")) return PLAN_ARTES_MAP["UP ULTRA"];

  // Contador Matching
  if (upper.includes("FULL X10") || upper.includes("FULL 10")) return PLAN_ARTES_MAP["PLAN CONTADOR FULL X10"];
  if (upper.includes("COM FUN")) return PLAN_ARTES_MAP["COM FUN LIMITADO"];
  if (upper.includes("TAX")) return PLAN_ARTES_MAP["TAX ILIMITADOS"];
  if (upper.includes("CONTADOR ILIMITADO")) return PLAN_ARTES_MAP["CONTADOR ILIMITADO"];
  if (upper.includes("CONTADOR")) return PLAN_ARTES_MAP["CONTADOR 1 EMPRESA"];

  return null;
}


/**
 * Triggers the browser download of the plan's visual art image with its exact official filename
 */
export async function downloadPlanArte(planName: string): Promise<{ success: boolean; fileName: string; title: string }> {
  const item = getPlanArte(planName);
  if (!item) {
    return { success: false, fileName: "", title: "" };
  }

  try {
    const response = await fetch(item.imageUrl);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = item.downloadFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
    return { success: true, fileName: item.downloadFileName, title: item.officialTitle };
  } catch (err) {
    // Fallback direct link
    const link = document.createElement("a");
    link.href = item.imageUrl;
    link.download = item.downloadFileName;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { success: true, fileName: item.downloadFileName, title: item.officialTitle };
  }
}
