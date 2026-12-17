import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import FirebaseService from "./services/FirebaseService";

const firebaseService = FirebaseService.getInstance();
const app = firebaseService.getAppOrNull();
export const auth = app ? getAuth(app) : null;
export const db = app ? firebaseService.getDb() : null;

// Google Sign-In
export const signInWithGoogle = async () => {
  if (!auth) {
    throw new Error("Firebase is not configured. Add the required VITE_FIREBASE_* values to the root .env file.");
  }
  const provider = new GoogleAuthProvider();
  return await signInWithPopup(auth, provider);
};

// Request FCM token
export const requestForToken = async (): Promise<string | null> => {
  try {
    if (!app || !(await isSupported())) {
      return null;
    }

    const registration = await navigator.serviceWorker.ready;
    const token = await getToken(getMessaging(app), {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });
    if (token) {
      console.log("✅ FCM Token:", token);
      return token;
    } else {
      console.log("⚠️ No registration token available");
      return null;
    }
  } catch (error) {
    console.error("❌ Error getting FCM token:", error);
    return null;
  }
};

// Get or request permission + token
export const getOrRequestPermissionAndToken = async (): Promise<string | null> => {
  try {
    if (!app || !("Notification" in window)) {
      return null;
    }

    if (Notification.permission === "granted") {
      return await requestForToken();
    } else {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        return await requestForToken();
      } else {
        console.log("⚠️ Notification permission denied");
        return null;
      }
    }
  } catch (error) {
    console.error("❌ Error getting or requesting FCM token:", error);
    return null;
  }
};

if (app) {
  void isSupported()
    .then((supported) => {
      if (supported) {
        onMessage(getMessaging(app), (payload) => {
          if (payload.notification && "Notification" in window) {
            new Notification(payload.notification.title || "Notification", {
              body: payload.notification.body,
              icon: "/icons/icon-192x192.png",
            });
          }
        });
      }
    })
    .catch((error: unknown) => {
      console.warn("Could not initialize foreground messaging:", error);
    });
}

export default app;
