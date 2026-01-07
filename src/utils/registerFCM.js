import { messaging } from "../firebase";
import { getToken, onMessage } from "firebase/messaging";
import axios from "../api/axiosInstance";
import { toast } from "react-toastify";

export default async function registerFCM() {
  try {
    if (!("serviceWorker" in navigator)) {
      console.warn("Service Worker not supported");
      return;
    }

    // MUST REGISTER SW FIRST
    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );

    console.log("SW registered:", registration);

    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;

    // Now generate token linked to the SW
    const token = await getToken(messaging, {
      vapidKey:
        "BAfWcGVud3vxcQvPSPfJBXlzTCIbt7Rz9hSEMGlBiOBAgXMqXUpB-ru1rvv8SkZNxdiaBXxeiyiwWBU5yjrNqLE",
      serviceWorkerRegistration: registration, // 🔥 IMPORTANT
    });

    if (!token) {
      console.log("No FCM token generated");
      return;
    }

    console.log("FCM TOKEN:", token);

    await axios.put("/user/update-fcm", { token });

    onMessage(messaging, (payload) => {
      console.log("Foreground Notification:", payload);
      toast.info(payload.notification?.title || "New Notification");
    });
  } catch (err) {
    console.error("FCM error:", err);
  }
}
