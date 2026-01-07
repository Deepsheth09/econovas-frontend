/* eslint-disable no-undef */
/* global importScripts, firebase */

// Firebase compat SDKs for service worker
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js"
);

// Firebase config
firebase.initializeApp({
  apiKey: "AIzaSyCJnbx2RpwBGPrbZjzJ9x1CfaVj3a0ixmo",
  authDomain: "econova-ad8e0.firebaseapp.com",
  projectId: "econova-ad8e0",
  storageBucket: "econova-ad8e0.firebasestorage.app",
  messagingSenderId: "126683094366",
  appId: "1:126683094366:web:6d888c027f81a9ebe643cf",
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("📩 Background message received:", payload);

  const title =
    payload.data?.title || payload.notification?.title || "No title";
  const body = payload.data?.body || payload.notification?.body || "No body";

  self.registration.showNotification(title, {
    body,
    icon: "/logo192.png",
  });
});
