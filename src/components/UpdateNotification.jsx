import React, { useState, useEffect } from "react";

export function UpdateNotification() {
  const [showUpdate, setShowUpdate] = useState(false);
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              setRegistration(reg);
              setShowUpdate(true);
            }
          });
        });
      });
    }
  }, []);

  const handleUpdate = () => {
    if (registration && registration.waiting) {
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
    window.location.reload();
  };

  const handleDismiss = () => {
    setShowUpdate(false);
  };

  if (!showUpdate) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        padding: "20px",
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
        maxWidth: "320px",
        zIndex: 1000,
      }}
    >
      <h4 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: "600" }}>
        Update Available
      </h4>
      <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#666" }}>
        A new version of the app is available. Update now to get the latest
        features and improvements.
      </p>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          onClick={handleDismiss}
          style={{
            flex: 1,
            padding: "10px",
            backgroundColor: "#f0f0f0",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Later
        </button>
        <button
          onClick={handleUpdate}
          style={{
            flex: 1,
            padding: "10px",
            backgroundColor: "#3498db",
            color: "#ffffff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Update
        </button>
      </div>
    </div>
  );
}
