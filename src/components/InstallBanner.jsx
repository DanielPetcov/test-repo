import React, { useState, useEffect } from "react";
import { useInstallPrompt } from "../hooks/useInstallPrompt";

export function InstallBanner() {
  const { isInstallable, isInstalled, promptInstall } = useInstallPrompt();
  const [isDismissed, setIsDismissed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has previously dismissed the banner
    const dismissed = localStorage.getItem("pwa-banner-dismissed");
    if (dismissed) {
      setIsDismissed(true);
      return;
    }

    // Show banner after a delay to not interrupt initial experience
    if (isInstallable && !isInstalled) {
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, [isInstallable, isInstalled]);

  if (!isVisible || isDismissed || isInstalled || !isInstallable) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
    localStorage.setItem("pwa-banner-dismissed", "true");
  };

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setIsVisible(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        left: "20px",
        right: "20px",
        maxWidth: "500px",
        margin: "0 auto",
        padding: "20px",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        zIndex: 1000,
        animation: "slideUp 0.3s ease-out",
      }}
    >
      <div
        style={{
          width: "48px",
          height: "48px",
          backgroundColor: "#3498db",
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <img
          src="/icons/icon-48x48.png"
          alt="App Icon"
          style={{ width: "32px", height: "32px" }}
        />
      </div>

      <div style={{ flex: 1 }}>
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>
          Install Our App
        </h3>
        <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#666" }}>
          Add to your home screen for quick access
        </p>
      </div>

      <div style={{ display: "flex", gap: "8px" }}>
        <button
          onClick={handleDismiss}
          style={{
            padding: "8px 16px",
            backgroundColor: "transparent",
            border: "1px solid #ddd",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Later
        </button>
        <button
          onClick={handleInstall}
          style={{
            padding: "8px 16px",
            backgroundColor: "#3498db",
            color: "#ffffff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Install
        </button>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
