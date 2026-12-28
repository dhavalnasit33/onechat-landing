// Archive mode: unregister any cached Flutter service worker so fresh sanitized files always load.
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function () {
  self.registration.unregister();
});
