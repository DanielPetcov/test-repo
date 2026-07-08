import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

//@ts-ignore
import * as serviceWorkerRegistration from "./serviceWorkerRegistration";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register service worker for PWA functionality
serviceWorkerRegistration.register({
  //@ts-ignore
  onSuccess: (registration) => {
    console.log("PWA: Content cached for offline use");
  },

  //@ts-ignore
  onUpdate: (registration) => {
    console.log("PWA: New version available");
    // You can show a notification to the user here
    const shouldUpdate = window.confirm(
      "A new version is available. Would you like to update?",
    );

    if (shouldUpdate) {
      serviceWorkerRegistration.skipWaiting();
      window.location.reload();
    }
  },
});
