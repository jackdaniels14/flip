import { create } from "zustand";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { User } from "../types";
import { COLLECTIONS } from "../lib/constants";

interface AuthState {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  initialized: boolean;
  loading: boolean;
}

interface AuthActions {
  setFirebaseUser: (user: FirebaseUser | null) => void;
  setUser: (user: User | null) => void;
  setInitialized: (initialized: boolean) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

const initialState: AuthState = {
  firebaseUser: null,
  user: null,
  initialized: false,
  loading: true,
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  ...initialState,
  setFirebaseUser: (firebaseUser) => set({ firebaseUser }),
  setUser: (user) => set({ user }),
  setInitialized: (initialized) => set({ initialized }),
  setLoading: (loading) => set({ loading }),
  reset: () => set({ ...initialState, initialized: true, loading: false }),
}));

// Firestore user profile listener
let unsubProfile: (() => void) | null = null;

function listenToProfile(uid: string) {
  unsubProfile?.();
  unsubProfile = onSnapshot(
    doc(db, COLLECTIONS.USERS, uid),
    (snap) => {
      if (snap.exists()) {
        useAuthStore.getState().setUser({ id: snap.id, ...snap.data() } as User);
      } else {
        useAuthStore.getState().setUser(null);
      }
      useAuthStore.getState().setLoading(false);
    },
    () => {
      useAuthStore.getState().setLoading(false);
    }
  );
}

// Auth state listener — runs once at module load
onAuthStateChanged(auth, (firebaseUser) => {
  const store = useAuthStore.getState();
  store.setFirebaseUser(firebaseUser);

  if (firebaseUser) {
    listenToProfile(firebaseUser.uid);
  } else {
    unsubProfile?.();
    unsubProfile = null;
    store.setUser(null);
    store.setLoading(false);
  }

  if (!store.initialized) {
    store.setInitialized(true);
  }
});
