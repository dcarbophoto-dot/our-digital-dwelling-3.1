import { doc, getDoc, setDoc, deleteDoc, updateDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy, onSnapshot, runTransaction, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import { deleteFileFromStorage } from "./storageService";

const USERS_COLLECTION = "users";

export interface UserProfile {
  uid?: string;
  name: string;
  email: string;
  photoFileName: string;
  photoURL?: string;
  createdAt: number;
  credits: number;
  plan: string;
  lastLoginAt?: number;
  isDisabled?: boolean;
  emailVerified?: boolean;
  manuallyApproved?: boolean;
  approvedAt?: number;
  marketingUnsubscribed?: boolean;
  providers?: string[];
}

export interface FileRecord {
  id: string;
  projectId?: string;
  fileName: string;
  originalUrl: string;
  stagedUrl?: string;
  style?: string;
  roomType?: string;
  prompt?: string;
  timestamp: any;
}

export interface ProjectRecord {
  id: string;
  name: string;
  createdAt: any;
  updatedAt?: any;
  thumbnailUrl?: string;
}

// CREDIT_MAP was moved to the Firebase backend functions to prevent race conditions during sync.


export const adminUpdateCredits = async (targetUid: string, credits: number, plan: string) => {
  try {
    const updateFn = httpsCallable(functions, 'adminUpdateCredits');
    await updateFn({ targetUid, credits, plan });
    return true;
  } catch (error) {
    console.error("Admin update failed:", error);
    return false;
  }
};

export const adminListUsers = async (): Promise<UserProfile[]> => {
  const listFn = httpsCallable(functions, 'adminListUsers');
  const { data }: any = await listFn({});
  return (data?.users || []) as UserProfile[];
};

export const adminApproveUser = async (params: { targetUid?: string; email?: string }): Promise<{ success: boolean; uid: string; email: string }> => {
  const approveFn = httpsCallable(functions, 'adminApproveUser');
  const { data }: any = await approveFn(params);
  return data;
};

export const adminResendVerification = async (targetUid: string): Promise<{ success: boolean; alreadyVerified?: boolean }> => {
  const resendFn = httpsCallable(functions, 'adminResendVerificationEmail');
  const { data }: any = await resendFn({ targetUid });
  return data;
};

export interface AdminDeleteUserResult {
  success: boolean;
  uid: string;
  email: string;
  deletedAuth: boolean;
  deletedFirestore: boolean;
  deletedStorage: boolean;
}

export const adminDeleteUser = async (targetUid: string): Promise<AdminDeleteUserResult> => {
  const deleteFn = httpsCallable(functions, 'adminDeleteUser');
  const { data }: any = await deleteFn({ targetUid });
  return data as AdminDeleteUserResult;
};

export type BulkEmailAudience = 'all' | 'verified' | 'free' | 'paid' | 'pending' | 'test';

export interface BulkEmailResult {
  success: boolean;
  isTest: boolean;
  sentCount: number;
  failedCount: number;
  skippedUnsubscribed: number;
  totalTargeted: number;
  errorDetails?: string;
}

export const adminSendBulkEmail = async (params: {
  subject: string;
  body: string;
  audience: BulkEmailAudience;
}): Promise<BulkEmailResult> => {
  const sendFn = httpsCallable(functions, 'adminSendBulkEmail');
  const { data }: any = await sendFn(params);
  return data as BulkEmailResult;
};

export type BulkCreditAudience = 'verified' | 'all' | 'free' | 'paid';

export interface BulkCreditResult {
  success: boolean;
  updatedCount: number;
  totalCreditsGranted: number;
  amount: number;
  audience: BulkCreditAudience;
}

export const adminGrantBulkCredits = async (params: {
  amount: number;
  audience: BulkCreditAudience;
  reason?: string;
}): Promise<BulkCreditResult> => {
  const grantFn = httpsCallable(functions, 'adminGrantBulkCredits');
  const { data }: any = await grantFn(params);
  return data as BulkCreditResult;
};

export const unsubscribeMarketingEmail = async (uid: string, token: string): Promise<{ success: boolean }> => {
  const unsubFn = httpsCallable(functions, 'unsubscribeMarketingEmail');
  const { data }: any = await unsubFn({ uid, token });
  return data;
};

/**
 * Ensures a user document exists in Firestore. 
 */
export const ensureUserProfile = async (
  uid: string,
  email: string | null,
  displayName: string | null,
  creationTime?: string,
  lastSignInTime?: string,
  emailVerified?: boolean
): Promise<UserProfile> => {
  const docRef = doc(db, USERS_COLLECTION, uid);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    const data: UserProfile = {
      name: displayName || email?.split('@')[0] || "User",
      email: email || "",
      photoFileName: "",
      createdAt: creationTime ? new Date(creationTime).getTime() : Date.now(),
      credits: 7, // Default for free plan
      plan: "free",
      lastLoginAt: lastSignInTime ? new Date(lastSignInTime).getTime() : Date.now(),
      ...(emailVerified !== undefined ? { emailVerified } : {})
    };
    await setDoc(docRef, data);
    return data;
  } else {
    const existingData = docSnap.data();
    const updates: Partial<UserProfile> = {
      lastLoginAt: Date.now()
    };
    if (existingData.plan === undefined) updates.plan = "free";
    if (existingData.credits === undefined) updates.credits = 7;
    if (emailVerified !== undefined && existingData.emailVerified !== emailVerified) {
      updates.emailVerified = emailVerified;
    }
    await updateDoc(docRef, updates);
    return { ...existingData, ...updates } as UserProfile;
  }
};

export const createProject = async (uid: string, name: string): Promise<string> => {
  const projectsRef = collection(db, USERS_COLLECTION, uid, "projects");
  const docRef = await addDoc(projectsRef, {
    name,
    createdAt: serverTimestamp()
  });
  return docRef.id;
};

export const getUserProjects = async (uid: string): Promise<ProjectRecord[]> => {
  const projectsRef = collection(db, USERS_COLLECTION, uid, "projects");
  const q = query(projectsRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectRecord));
};

export const deleteProject = async (uid: string, projectId: string): Promise<boolean> => {
  try {
    const filesCollectionRef = collection(db, USERS_COLLECTION, uid, "files");
    const q = query(filesCollectionRef, where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);
    
    const deletePromises = querySnapshot.docs.map(async (fileDoc) => {
      const fileData = fileDoc.data() as FileRecord;
      if (fileData.originalUrl) {
         await deleteFileFromStorage(fileData.originalUrl);
      }
      if (fileData.stagedUrl) {
         await deleteFileFromStorage(fileData.stagedUrl);
      }
      await deleteDoc(fileDoc.ref);
    });
    
    await Promise.all(deletePromises);

    if (projectId !== 'unfiled') {
      const projectRef = doc(db, USERS_COLLECTION, uid, "projects", projectId);
      await deleteDoc(projectRef);
    }

    return true;
  } catch (error) {
    console.error("Error deleting project:", error);
    return false;
  }
};

/**
 * Creates a Stripe checkout session via the firestore-stripe-payments extension logic.
 */
export const createStripeCheckout = async (uid: string, priceId: string, mode: 'payment' | 'subscription' = 'subscription'): Promise<string> => {
  const checkoutSessionsRef = collection(db, "customers", uid, "checkout_sessions");
  
  const payload = {
    price: priceId,
    mode: mode,
    success_url: "https://ourdigitaldwelling.com/?payment_status=success",
    cancel_url: "https://ourdigitaldwelling.com/?payment_status=failure",
    clientReferenceId: uid,
  };

  const docRef = await addDoc(checkoutSessionsRef, payload);

  return new Promise((resolve, reject) => {
    const unsubscribe = onSnapshot(docRef, (snap) => {
      const data = snap.data();
      if (data?.url) {
        unsubscribe();
        resolve(data.url);
      } else if (data?.error) {
        unsubscribe();
        reject(new Error(data.error.message));
      }
    });
    setTimeout(() => {
      unsubscribe();
      reject(new Error("Timeout waiting for Stripe session to be generated by the extension."));
    }, 20000);
  });
};

/**
 * Calls the Stripe Extension callable function to create a portal link.
 */
export const createPortalLink = async (): Promise<string> => {
  console.log("createPortalLink Service: Process started.");
  const functionName = 'ext-firestore-stripe-payments-createPortalLink';
  console.log(`createPortalLink Service: Using callable function '${functionName}'`);
  
  const createPortalLinkFn = httpsCallable(functions, functionName);
  
  const returnUrl = "https://ourdigitaldwelling.com/";
  console.log(`createPortalLink Service: Calling function with returnUrl parameter: "${returnUrl}"`);

  try {
    const { data }: any = await createPortalLinkFn({
      returnUrl: returnUrl
    });
    
    console.log("createPortalLink Service: Function execution successful. Data received:", data);
    
    if (data && data.url) {
      console.log(`createPortalLink Service: Portal URL extracted: ${data.url}`);
      return data.url;
    } else {
      console.error("createPortalLink Service: Response did not contain 'url' property", data);
      throw new Error("Failed to retrieve portal URL.");
    }
  } catch (error) {
    console.error("createPortalLink Service: Error during execution:", error);
    throw error;
  }
};

/**
 * Establishes a listener to sync Stripe data from /customers to /users
 */
export const setupStripeSync = (uid: string, onUpdate: (profile: UserProfile) => void) => {
  const unsubscribes: (() => void)[] = [];

  const handleSync = async (type: 'subscriptions' | 'payments', stripeDocId: string, stripeData: any) => {
    // The actual credit assignment logic has been migrated to the Firebase Cloud Functions backend 
    // to prevent dropped payments if a user closes the tab mid-transaction.
    // This frontend listener simply waits a moment to give the backend time to process, then triggers a UI refresh.
    setTimeout(async () => {
      try {
        const updatedProfile = await getUserProfile(uid);
        if (updatedProfile) onUpdate(updatedProfile);
      } catch (e) {
        console.error("Error refreshing profile after Stripe sync event:", e);
      }
    }, 2500);
  };

  // 1. Setup listeners for subscriptions (No longer waiting for customer doc creation to avoid race conditions for new signups)
  const subsRef = collection(db, "customers", uid, "subscriptions");
  unsubscribes.push(onSnapshot(subsRef, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === "added" || change.type === "modified") {
        const data = change.doc.data();
        if (data.status === 'active' || data.status === 'trialing') {
          handleSync('subscriptions', change.doc.id, data);
        }
      }
    });
  }));

  // 2. Setup listeners for payments
  const paymentsRef = collection(db, "customers", uid, "payments");
  unsubscribes.push(onSnapshot(paymentsRef, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === "added" || change.type === "modified") {
        const data = change.doc.data();
        if (data.status === 'succeeded') {
          handleSync('payments', change.doc.id, data);
        }
      }
    });
  }));

  return () => {
    unsubscribes.forEach(unsub => unsub());
  };
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docSnap.data() as UserProfile;
    return null;
  } catch (error) {
    return null;
  }
};

export const deductCredit = async (uid: string, amount: number = 1): Promise<number | null> => {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const currentCredits = docSnap.data().credits ?? 0;
      const newCredits = Math.max(0, currentCredits - amount);
      await updateDoc(docRef, { credits: newCredits });
      return newCredits;
    }
    return null;
  } catch (error) {
    return null;
  }
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  try {
    const docRef = db ? doc(db, USERS_COLLECTION, uid) : null;
    if (docRef) await updateDoc(docRef, data);
    return true;
  } catch (error) {
    return false;
  }
};

export const deleteUserProfile = async (uid: string) => {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    return false;
  }
};

export const saveFileRecord = async (uid: string, fileData: {
  projectId?: string;
  fileName: string;
  originalUrl: string;
  stagedUrl?: string;
  style?: string;
  roomType?: string;
  prompt?: string;
}) => {
  try {
    const filesCollectionRef = collection(db, USERS_COLLECTION, uid, "files");
    
    // Clean data of undefined values as Firestore does not support them
    const data: any = {
      ...fileData,
      timestamp: serverTimestamp()
    };
    
    // Safely remove any undefined keys
    Object.keys(data).forEach(key => {
      if (data[key] === undefined) {
        delete data[key];
      }
    });

    await addDoc(filesCollectionRef, data);

    if (fileData.projectId && fileData.projectId !== 'unfiled') {
      const projectRef = doc(db, USERS_COLLECTION, uid, "projects", fileData.projectId);
      const updateData: any = {
        updatedAt: serverTimestamp()
      };
      // Use stagedUrl if available, otherwise fallback to the uploaded originalUrl
      if (fileData.stagedUrl) {
        updateData.thumbnailUrl = fileData.stagedUrl;
      } else if (fileData.originalUrl) {
        // Also ensure a project gets a thumbnail when a new file is uploaded
        updateData.thumbnailUrl = fileData.originalUrl;
      }
      await updateDoc(projectRef, updateData);
    }
  } catch (error) {
    console.error("Error saving file record:", error);
  }
};

export const getUserFiles = async (uid: string): Promise<FileRecord[]> => {
  try {
    const filesCollectionRef = collection(db, USERS_COLLECTION, uid, "files");
    const q = query(filesCollectionRef, orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as FileRecord));
  } catch (error) {
    return [];
  }
};

export const getAllUsers = async (): Promise<UserProfile[]> => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const querySnapshot = await getDocs(usersRef);
    
    const users: UserProfile[] = [];
    querySnapshot.forEach((doc) => {
      // Pass doc.id as uid if needed, but UserProfile interface doesn't strictly have an id field, so we just return data.
      users.push({ uid: doc.id, ...doc.data() } as any);
    });
    
    // Sort by most recently created
    return users.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw error;
  }
};

export const updateLastLogin = async (uid: string, lastSignInTime?: string) => {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    const loginTime = Date.now(); // Always log ACTUAL current open time, not the Firebase auth cache time
    await updateDoc(docRef, { lastLoginAt: loginTime });
  } catch (error) {
    console.error("Failed to update last login:", error);
  }
};

export const toggleUserStatus = async (uid: string, isDisabled: boolean) => {
  try {
    const docRef = doc(db, USERS_COLLECTION, uid);
    await updateDoc(docRef, { isDisabled });
  } catch (error) {
    console.error("Failed to toggle user status:", error);
    throw error;
  }
};
