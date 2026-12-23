"use client";

import { useEffect } from "react";

// Registers public/sw.js, which keeps the emergency page (/offline) on the
// device. Off in development, where it would hide errors.
export default function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((err) => {
      console.error("Offline support could not start:", err);
    });
  }, []);

  return null;
}
