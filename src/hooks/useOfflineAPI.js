import { useState, useEffect, useCallback } from "react";
import {
  getFromCache,
  saveToCache,
  queueRequest,
} from "../utils/offlineStorage";

export function useOfflineAPI() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchWithOfflineSupport = useCallback(
    async (url, options = {}) => {
      const cacheKey = `${options.method || "GET"}-${url}`;

      // For GET requests, try cache first when offline
      if ((!options.method || options.method === "GET") && !isOnline) {
        const cached = await getFromCache(cacheKey);
        if (cached) {
          return { data: cached, fromCache: true };
        }
        throw new Error("No cached data available offline");
      }

      // For mutations when offline, queue the request
      if (!isOnline && options.method && options.method !== "GET") {
        await queueRequest(url, options.method, options.body);
        return { queued: true, message: "Request queued for when online" };
      }

      // Online: make the actual request
      try {
        const response = await fetch(url, options);
        const data = await response.json();

        // Cache successful GET requests
        if (!options.method || options.method === "GET") {
          await saveToCache(cacheKey, data, options.cacheTTL);
        }

        return { data, fromCache: false };
      } catch (error) {
        // Fallback to cache on network error
        const cached = await getFromCache(cacheKey);
        if (cached) {
          return { data: cached, fromCache: true, error: error.message };
        }
        throw error;
      }
    },
    [isOnline],
  );

  return {
    isOnline,
    fetchWithOfflineSupport,
  };
}
