import { useEffect, useState } from "react";

export default function SettingsModule() {
  const [theme, setTheme] = useState("light");
  const [syncWithSystem, setSyncWithSystem] = useState(false);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    const savedSync = localStorage.getItem("syncWithSystem") === "true";
    
    setTheme(savedTheme);
    setSyncWithSystem(savedSync);
    applyTheme(savedTheme);

    // Listen for system theme changes
    if (savedSync) {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e) => {
        const newTheme = e.matches ? "dark" : "light";
        setTheme(newTheme);
        applyTheme(newTheme);
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, []);

  const applyTheme = (selectedTheme) => {
    const htmlElement = document.documentElement;
    if (selectedTheme === "dark") {
      htmlElement.setAttribute("data-theme", "dark");
      document.body.classList.add("dark-mode");
    } else {
      htmlElement.removeAttribute("data-theme");
      document.body.classList.remove("dark-mode");
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
  };

  const handleSyncChange = (e) => {
    const checked = e.target.checked;
    setSyncWithSystem(checked);
    localStorage.setItem("syncWithSystem", checked);
    
    if (checked) {
      // Apply system theme immediately
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const systemTheme = isDark ? "dark" : "light";
      handleThemeChange(systemTheme);
    }
  };

  return (
    <div className="settings-panel">
      <div className="settings-section">
        <h2 className="settings-title">Appearance</h2>
        <p className="settings-description">Choose how Fleet Transpo looks on your device.</p>

        <div className="theme-options">
          <div className="theme-option">
            <div className="theme-preview light-preview">
              <div className="preview-bar"></div>
              <div className="preview-content">
                <div className="preview-item"></div>
                <div className="preview-item"></div>
              </div>
            </div>
            <label className="theme-label">
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === "light" && !syncWithSystem}
                onChange={() => {
                  setSyncWithSystem(false);
                  localStorage.setItem("syncWithSystem", "false");
                  handleThemeChange("light");
                }}
              />
              <span>Light</span>
            </label>
          </div>

          <div className="theme-option">
            <div className="theme-preview dark-preview">
              <div className="preview-bar"></div>
              <div className="preview-content">
                <div className="preview-item"></div>
                <div className="preview-item"></div>
              </div>
            </div>
            <label className="theme-label">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === "dark" && !syncWithSystem}
                onChange={() => {
                  setSyncWithSystem(false);
                  localStorage.setItem("syncWithSystem", "false");
                  handleThemeChange("dark");
                }}
              />
              <span>Dark</span>
            </label>
          </div>
        </div>

        <div className="settings-toggle">
          <div className="toggle-content">
            <label htmlFor="sync-toggle" className="toggle-label">
              Sync with System
            </label>
            <p className="toggle-description">
              Automatically match your operating system's theme
            </p>
          </div>
          <label className="switch-toggle">
            <input
              id="sync-toggle"
              type="checkbox"
              checked={syncWithSystem}
              onChange={handleSyncChange}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      <style jsx>{`
        .settings-panel {
          padding: 24px;
          max-width: 800px;
        }

        .settings-section {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 28px;
        }

        .settings-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 8px;
        }

        .settings-description {
          font-size: 14px;
          color: var(--text-muted);
          margin-bottom: 24px;
        }

        .theme-options {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 32px;
        }

        .theme-option {
          display: flex;
          flex-direction: column;
          gap: 12px;
          cursor: pointer;
        }

        .theme-preview {
          width: 100%;
          height: 140px;
          border-radius: 8px;
          border: 2px solid var(--border-color);
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .theme-option input:checked + .theme-label ~ .theme-preview,
        .theme-option:has(input:checked) .theme-preview {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-15);
        }

        .light-preview {
          background: #F2F7FC;
        }

        .dark-preview {
          background: #0F1B26;
        }

        .preview-bar {
          height: 32px;
          background: #EDF5FB;
          border-bottom: 1px solid #E3F0FB;
        }

        .dark-preview .preview-bar {
          background: #16222E;
          border-bottom-color: #1D2A37;
        }

        .preview-content {
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .preview-item {
          height: 8px;
          background: #E4F0F8;
          border-radius: 2px;
        }

        .dark-preview .preview-item {
          background: #1D2A37;
        }

        .theme-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-main);
          cursor: pointer;
        }

        .theme-label input {
          cursor: pointer;
          width: 16px;
          height: 16px;
          accent-color: var(--primary);
        }

        .settings-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          background: var(--secondary);
          border-radius: 8px;
          margin-top: 24px;
        }

        .toggle-content {
          flex: 1;
        }

        .toggle-label {
          display: block;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-main);
          margin-bottom: 4px;
        }

        .toggle-description {
          font-size: 12px;
          color: var(--text-muted);
        }

        /* Toggle Switch */
        .switch-toggle {
          display: inline-flex;
          align-items: center;
          width: 44px;
          height: 24px;
          background-color: var(--switch);
          border-radius: 12px;
          position: relative;
          cursor: pointer;
          transition: background-color 0.3s;
          margin-left: 16px;
          flex-shrink: 0;
        }

        .switch-toggle input {
          display: none;
        }

        .switch-toggle input:checked + .slider {
          left: 22px;
        }

        .slider {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 20px;
          height: 20px;
          background-color: white;
          border-radius: 50%;
          transition: left 0.3s;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        @media (max-width: 640px) {
          .theme-options {
            grid-template-columns: 1fr;
          }

          .settings-toggle {
            flex-direction: column;
            gap: 12px;
            align-items: flex-start;
          }

          .switch-toggle {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
}
