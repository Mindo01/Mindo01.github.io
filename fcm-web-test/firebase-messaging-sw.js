/* global firebase */

// 워커 재시작 시에도 같은 Firebase 설정으로 초기화
const workerUrl = new URL(self.location.href);
const firebaseConfig = JSON.parse(workerUrl.searchParams.get('config') || 'null');
if (!firebaseConfig) throw new Error('Firebase config is missing from the service worker URL');

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// 직접 표시한 데이터 알림만 처리하고 Firebase 자동 알림은 SDK에서 처리
self.addEventListener('notificationclick', (event) => {
  const pageUrl = event.notification.data?.fcmWebTestPage;
  if (!pageUrl) return;
  const target = new URL(pageUrl);
  if (target.origin !== self.location.origin) return;
  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => client.url === target.href);
    if (existing) return existing.focus();
    return self.clients.openWindow(target.href);
  })());
});

// HTML의 동적 import와 같은 SDK 버전 사용
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage(async (payload) => {
  console.info('[FCM background]', payload);
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of windows) {
    if (client.url.startsWith(self.registration.scope)) {
      client.postMessage({ type: 'FCM_WEB_TEST_BACKGROUND', payload });
    }
  }

  // notification 메시지는 SDK의 자동 표시로 중복 알림 방지
  if (payload.notification) return;
  const data = payload.data || {};
  await self.registration.showNotification(data.title || 'FCM', {
    body: data.body || JSON.stringify(data),
    tag: payload.messageId,
    data: { fcmWebTestPage: new URL('./index.html', self.registration.scope).href },
  });
});
