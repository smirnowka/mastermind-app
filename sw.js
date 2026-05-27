// Ein Name für unseren Cache. Wenn du später Updates am Spiel machst, 
// änderst du einfach v1 zu v2, damit die Handys die neuen Dateien laden.
const CACHE_NAME = 'mastermind-cache-v1';

// Trage hier ALLE Dateien ein, die dein Spiel zum Laufen braucht.
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',  // Passe den Namen an, falls deine CSS-Datei anders heißt
  '/script.js',  // Passe den Namen an, falls deine JS-Datei anders heißt
  '/manifest.json'
  // Wenn du Bilder oder Sounds hast, füge die Pfade hier ebenfalls hinzu
];

// 1. Installation: Hier werden die Dateien beim ersten Aufruf in den Cache geladen
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Dateien werden gecacht...');
        return cache.addAll(urlsToCache);
      })
  );
});

// 2. Fetch: Wenn die App offline ist, holen wir die Dateien aus dem Cache
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Wenn die Datei im Cache gefunden wurde, gib sie zurück. 
        // Ansonsten lade sie normal aus dem Internet herunter.
        return response || fetch(event.request);
      })
  );
});