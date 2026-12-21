import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  applyActionCode,
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
  deleteUser,
  type User
} from "firebase/auth";
import { httpsCallable } from "firebase/functions";
import { analytics } from "@heycatch/sdk";
import { auth, functions } from "./firebase";
import { ensureUserProfile } from "./dbService";

const googleProvider = new GoogleAuthProvider();
const ACTION_CODE_SETTINGS = {
  url: "https://ourdigitaldwelling.com",
};

/**
 * Sends a branded, on-domain verification email via the Resend Cloud Function.
 * Falls back to Firebase's built-in mailer if the custom function is unavailable.
 */
const triggerVerificationEmail = async (user: User) => {
  try {
    const sendFn = httpsCallable(functions, "sendVerificationEmail");
    const { data }: any = await sendFn({});
    return data;
  } catch (error: any) {
    if (error?.code === "functions/resource-exhausted") {
      throw new Error(error.message || "Please wait a moment before requesting another verification email.");
    }
    console.warn("Custom Resend verification email failed, falling back to Firebase default:", error);
    await sendEmailVerification(user, ACTION_CODE_SETTINGS);
    return { success: true, fallback: true };
  }
};

/**
 * Handles Google authentication and ensures a user profile exists in Firestore.
 */
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const isNewUser = getAdditionalUserInfo(result)?.isNewUser === true;
    // Sync with Firestore profile
    await ensureUserProfile(
      result.user.uid, 
      result.user.email, 
      result.user.displayName, 
      result.user.metadata.creationTime, 
      result.user.metadata.lastSignInTime,
      result.user.emailVerified
    );
    if (isNewUser && result.user.emailVerified) {
      analytics.setIdentity(
        result.user.uid,
        {
          email: result.user.email || undefined,
          name: result.user.displayName || undefined,
          plan: 'free',
        },
        {
          signup_date: result.user.metadata.creationTime
            ? new Date(result.user.metadata.creationTime).toISOString()
            : undefined,
        }
      );
      analytics.trackEvent('signup_completed', { method: 'google' });
    }
    return result.user;
  } catch (error: any) {
    throw error;
  }
};

/**
 * Standard email/password login.
 */
export const login = async (email: string, pass: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    // Ensure profile exists (for existing users who don't have a doc yet)
    await ensureUserProfile(
      userCredential.user.uid, 
      userCredential.user.email, 
      userCredential.user.displayName,
      userCredential.user.metadata.creationTime,
      userCredential.user.metadata.lastSignInTime,
      userCredential.user.emailVerified
    );
    return userCredential.user;
  } catch (error: any) {
    if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
      throw new Error("Password or Email Incorrect");
    }
    throw error;
  }
};

/**
 * Account registration with email verification flow.
 */
export const register = async (email: string, pass: string) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    // Create Firestore profile immediately
    await ensureUserProfile(
      userCredential.user.uid, 
      userCredential.user.email, 
      null,
      userCredential.user.metadata.creationTime,
      userCredential.user.metadata.lastSignInTime,
      false
    );
    // Send branded verification email from ourdigitaldwelling.com
    try {
      await triggerVerificationEmail(userCredential.user);
    } finally {
      // Sign out immediately so they aren't logged in unverified
      await signOut(auth);
    }
    return userCredential.user;
  } catch (error: any) {
    throw error;
  }
};

/**
 * Triggers a new verification email for unverified accounts.
 */
export const resendVerificationEmail = async (email: string, pass: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    try {
      if (userCredential.user.emailVerified) {
        return { alreadyVerified: true };
      }
      const res = await triggerVerificationEmail(userCredential.user);
      return { alreadyVerified: Boolean(res?.alreadyVerified) };
    } finally {
      await signOut(auth);
    }
  } catch (error: any) {
    throw error;
  }
};

/**
 * Applies an on-domain email verification action code (`?mode=verifyEmail&oobCode=...`).
 */
export const verifyEmailWithCode = async (oobCode: string) => {
  await applyActionCode(auth, oobCode);
  if (auth.currentUser) {
    await auth.currentUser.reload();
  }
};

/**
 * Password reset request.
 */
export const resetPassword = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email, ACTION_CODE_SETTINGS);
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      throw new Error("No account found with this email address.");
    }
    throw error;
  }
};

/**
 * Deletes the currently authenticated user's account.
 */
export const deleteUserAccount = async () => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    await deleteUser(user);
  } catch (error: any) {
    if (error.code === 'auth/requires-recent-login') {
      throw new Error("Please re-authenticate to delete your account.");
    }
    throw error;
  }
};

/**
 * Signs out the current user.
 */
export const logout = () => {
  return signOut(auth);
};

/**
 * Observer for auth state changes.
 */
export const subscribeToAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};