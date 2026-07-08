const DB_NAME = "MyPWADatabase";
const DB_VERSION = 1;

let db = null;

export async function openDatabase() {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;

      // Create stores for different data types
      if (!database.objectStoreNames.contains("cache")) {
        database.createObjectStore("cache", { keyPath: "key" });
      }

      if (!database.objectStoreNames.contains("pending-requests")) {
        const store = database.createObjectStore("pending-requests", {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("timestamp", "timestamp");
      }

      if (!database.objectStoreNames.contains("user-data")) {
        database.createObjectStore("user-data", { keyPath: "id" });
      }
    };
  });
}

export async function saveToCache(key, data, ttl = 3600000) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["cache"], "readwrite");
    const store = transaction.objectStore("cache");

    const item = {
      key,
      data,
      timestamp: Date.now(),
      expiry: Date.now() + ttl,
    };

    const request = store.put(item);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(item);
  });
}

export async function getFromCache(key) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["cache"], "readonly");
    const store = transaction.objectStore("cache");

    const request = store.get(key);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const result = request.result;

      if (!result) {
        resolve(null);
        return;
      }

      // Check if expired
      if (result.expiry < Date.now()) {
        deleteFromCache(key);
        resolve(null);
        return;
      }

      resolve(result.data);
    };
  });
}

export async function deleteFromCache(key) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["cache"], "readwrite");
    const store = transaction.objectStore("cache");

    const request = store.delete(key);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function queueRequest(url, method, data) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["pending-requests"], "readwrite");
    const store = transaction.objectStore("pending-requests");

    const request = store.add({
      url,
      method,
      data,
      timestamp: Date.now(),
    });

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      // Request background sync if available
      if ("serviceWorker" in navigator && "SyncManager" in window) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.sync.register("sync-requests");
        });
      }
      resolve(request.result);
    };
  });
}

export async function getPendingRequests() {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["pending-requests"], "readonly");
    const store = transaction.objectStore("pending-requests");

    const request = store.getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

export async function clearPendingRequest(id) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(["pending-requests"], "readwrite");
    const store = transaction.objectStore("pending-requests");

    const request = store.delete(id);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}
