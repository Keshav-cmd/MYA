"use client";

import { Icon } from "@/components/ui/icon";
import { themes } from "@/config/themes";
import { useTheme } from "@/components/theme/theme-provider";

export function ThemeOptions({ compact = false, onSelect }: { compact?: boolean; onSelect?: () => void }) {
  const { preference, theme: currentTheme, setPreference } = useTheme();
  return (
    <div className={`theme-options${compact ? " theme-options-compact" : ""}`}>
      <div className="theme-option-grid" role="group" aria-label="Theme options">
        {themes.map((theme) => <button key={theme.id} type="button" className="theme-option" data-current={currentTheme === theme.id} aria-pressed={preference === theme.id} onClick={() => { setPreference(theme.id); onSelect?.(); }}>
          <span className="theme-option-top"><span className="theme-option-icon"><Icon name={theme.icon} size={compact ? 19 : 23} /></span><span className="theme-option-title">{theme.name}</span><span className="theme-option-check"><Icon name="check" size={16} /></span></span>
          {!compact && <><span className="theme-option-description">{theme.description}</span><span className="theme-option-detail">{theme.detail}</span></>}
          <span className="theme-swatches" aria-hidden="true">{theme.swatches.map((color) => <span key={color} style={{ backgroundColor: color }} />)}</span>
        </button>)}
      </div>
      <button className="theme-system" type="button" aria-pressed={preference === "system"} onClick={() => { setPreference("system"); onSelect?.(); }}><Icon name="monitor" size={17} /><span>Use device setting</span><span className="theme-system-check"><Icon name="check" size={16} /></span></button>
    </div>
  );
}
