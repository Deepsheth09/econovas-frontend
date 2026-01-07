import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyCJnbx2RpwBGPrbZjzJ9x1CfaVj3a0ixmo",
  authDomain: "econova-ad8e0.firebaseapp.com",
  projectId: "econova-ad8e0",
  storageBucket: "econova-ad8e0.firebasestorage.app",
  messagingSenderId: "126683094366",
  appId: "1:126683094366:web:6d888c027f81a9ebe643cf",
};

const app = initializeApp(firebaseConfig);

export const messaging = getMessaging(app);
