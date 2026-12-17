// src/services/AuthService.ts
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import FirebaseService from "./FirebaseService";

class AuthService {
  private static instance: AuthService;
  private auth = getAuth(FirebaseService.getInstance().getApp());

  private constructor() {}

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // ✅ Fix: Add this so MessagingService can use it
  public getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  // 🔹 Subscribe to auth changes
  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(this.auth, callback);
  }

  // 🔹 Google Login
  async signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(this.auth, provider);
  }

  // 🔹 Email/Password Login
  async signInWithEmail(email: string, password: string) {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  // 🔹 Email/Password Signup
  async signUpWithEmail(email: string, password: string) {
    await createUserWithEmailAndPassword(this.auth, email, password);
  }

  // 🔹 Logout
  async signOut() {
    await signOut(this.auth);
  }
}

export default AuthService;