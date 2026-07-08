import React, { useState } from "react";
import { useInstallPrompt } from "../hooks/useInstallPrompt";

export function InstallButton() {
  const { isInstallable, isInstalled, promptInstall } = useInstallPrompt();
  const [isLoading, setIsLoading] = useState(false);

  if (isInstalled) {
    return null; // Don't show button if already installed
  }

  if (!isInstallable) {
    return null; // Don't show button if not installable
  }

  const handleInstall = async () => {
    setIsLoading(true);
    await promptInstall();
    setIsLoading(false);
  };

  return (
    <button
      onClick={handleInstall}
      disabled={isLoading}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 24px",
        backgroundColor: "#3498db",
        color: "#ffffff",
        border: "none",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "600",
        cursor: isLoading ? "wait" : "pointer",
        transition: "background-color 0.2s",
      }}
    >
      {isLoading ? (
        "Installing..."
      ) : (
        <>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Install App
        </>
      )}
    </button>
  );
}
