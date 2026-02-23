import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { registerUser } from "../services/functions";
import { useAuthStore } from "../store/auth";

export function useAuth() {
  const { firebaseUser, user, initialized, loading } = useAuthStore();

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (
    email: string,
    password: string,
    username: string,
    displayName: string
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await registerUser({ username, displayName, uid: cred.user.uid });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  return {
    firebaseUser,
    user,
    initialized,
    loading,
    isAuthenticated: !!firebaseUser,
    hasProfile: !!user,
    login,
    register,
    logout,
    resetPassword,
  };
}
