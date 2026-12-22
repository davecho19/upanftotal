import React, { useState } from "react";
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";
import { CoBrandLogo } from "./GodiLogo";

export interface CommercialLockScreenProps {
  onUnlock: (code: string) => boolean;
}

export function CommercialLockScreen({ onUnlock }: CommercialLockScreenProps) {
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Ingrese su clave de acceso para continuar.");
      return;
    }

    const ok = onUnlock(trimmed);
    if (!ok) {
      setError("Clave de acceso incorrecta. Verifique e intente nuevamente.");
    } else {
      setError(null);
      setCode("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between px-4 py-10 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 15%, rgba(249, 115, 22, 0.08) 0%, transparent 45%), radial-gradient(circle at 82% 85%, rgba(245, 158, 11, 0.09) 0%, transparent 45%)",
        }}
      />

      <div className="relative z-10 flex-1 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-200/60 overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />

          <div className="px-7 pt-8 pb-7 sm:px-9 sm:pt-9 sm:pb-8">
            <div className="flex justify-center mb-6">
              <CoBrandLogo size="lg" />
            </div>

            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 mb-3.5">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Autenticación de Acceso
              </h1>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                Ingrese su clave autorizada para ingresar al portal comercial.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="access-code-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2"
                >
                  Clave de acceso
                </label>
                <div className="relative">
                  <input
                    id="access-code-input"
                    type={showCode ? "text" : "password"}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Ingrese su clave..."
                    autoComplete="current-password"
                    autoFocus
                    className={`w-full rounded-xl border bg-slate-50/70 pl-4 pr-11 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                      error
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-orange-500 focus:ring-orange-100"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode((prev) => !prev)}
                    aria-label={showCode ? "Ocultar clave" : "Mostrar clave"}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold text-sm py-3 px-4 shadow-sm transition-colors cursor-pointer"
              >
                <span>Ingresar al Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Acceso restringido a personal autorizado</span>
            </div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 text-center pt-6">
        <p className="text-xs text-slate-400 font-medium">
          UpConta &amp; Firmas Electrónicas.ec by: anf © 2026. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
