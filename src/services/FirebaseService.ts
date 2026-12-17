import { initializeApp } from "firebase/app";
import type { FirebaseApp, FirebaseOptions } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import type { Analytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";
import { getMessaging, getToken } from "firebase/messaging";
import type { Messaging } from "firebase/messaging";

class FirebaseService {
  private static instance: FirebaseService;
  private app: FirebaseApp | null = null;
  private analytics: Analytics | null = null;
  private db: Firestore | null = null;

  private constructor() {
    const config: FirebaseOptions = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    };

    const requiredConfig = [
      config.apiKey,
      config.authDomain,
      config.projectId,
      config.messagingSenderId,
      config.appId,
    ];

    if (requiredConfig.some((value) => !value)) {
      console.warn("Firebase is not configured. Add the required VITE_FIREBASE_* values to a root .env file to enable sign-in and cloud features.");
      return;
    }

    this.app = initializeApp(config);
    this.db = getFirestore(this.app);

    isAnalyticsSupported().then((yes) => {
      if (yes && this.app) this.analytics = getAnalytics(this.app);
    });
  }

  public static getInstance(): FirebaseService {
    if (!FirebaseService.instance) {
      FirebaseService.instance = new FirebaseService();
    }
    return FirebaseService.instance;
  }

  // 🔹 Getters
  public getApp(): FirebaseApp {
    if (!this.app) {
      throw new Error("Firebase is not configured. Add the required VITE_FIREBASE_* values to the root .env file.");
    }
    return this.app;
  }
  public getAppOrNull(): FirebaseApp | null { return this.app; }
  public getAnalytics() { return this.analytics; }
  public getDb(): Firestore {
    if (!this.db) {
      throw new Error("Firebase is not configured. Add the required VITE_FIREBASE_* values to the root .env file.");
    }
    return this.db;
  }
  public getMessaging(): Messaging {
    return getMessaging(this.getApp());
  }

  public async getToken(vapidKey: string): Promise<string | null> {
    try {
      const token = await getToken(this.getMessaging(), { vapidKey });
      return token;
    } catch (error) {
      console.error("Error getting FCM token:", error);
      return null;
    }
  }
}

export default FirebaseService;
