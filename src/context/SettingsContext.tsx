import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_SETTINGS,
  readSettings,
  sanitizeSettings,
  writeSettings,
  type AppSettings,
} from "../services/settings";

interface SettingsContextValue {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  replaceSettings: (next: Partial<AppSettings>) => AppSettings;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used inside <SettingsProvider>.");
  }
  return ctx;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => readSettings());

  useEffect(() => {
    writeSettings(settings);
  }, [settings]);

  useEffect(() => {
    document.documentElement.setAttribute("data-flat-ui", settings.flatUi ? "on" : "off");
  }, [settings.flatUi]);

  useEffect(() => {
    document.documentElement.setAttribute("data-reduced-motion", settings.reducedMotion ? "on" : "off");
  }, [settings.reducedMotion]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => sanitizeSettings({ ...prev, [key]: value }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => sanitizeSettings({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const replaceSettings = useCallback((next: Partial<AppSettings>) => {
    const clean = sanitizeSettings(next);
    setSettings(clean);
    return clean;
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSetting,
        updateSettings,
        resetSettings,
        replaceSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
