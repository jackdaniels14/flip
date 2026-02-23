import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  // @ts-expect-error - getReactNativePersistence is available at runtime via RN bundle
  getReactNativePersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyC6fwCpjBqpm8JZUIDiXa4uWj5De5Z8vfk",
  authDomain: "flip-bf7b2.firebaseapp.com",
  projectId: "flip-bf7b2",
  storageBucket: "flip-bf7b2.firebasestorage.app",
  messagingSenderId: "562295491148",
  appId: "1:562295491148:web:517bf07130fd8708d6c2e9",
};

const app = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === "web"
    ? initializeAuth(app, { persistence: browserLocalPersistence })
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });

export const db = getFirestore(app);
export const functions = getFunctions(app);
export const storage = getStorage(app);

export default app;
