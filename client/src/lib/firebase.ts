// Firebase is only used for "Continue with Google". It is loaded lazily and only when configured,
// so a missing/placeholder config can never break app startup (previously `getAuth()` threw
// `auth/invalid-api-key` at import time and left a blank page).

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** True when the three values Google sign-in needs are present. The UI hides the button otherwise. */
export const firebaseEnabled = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId,
);

if (!firebaseEnabled) {
  console.warn("Firebase is not configured (set VITE_FIREBASE_* in your environment); Google sign-in is disabled.");
}

let authPromise: Promise<import("firebase/auth").Auth> | null = null;

function getFirebaseAuth() {
  if (!firebaseEnabled) {
    return Promise.reject(new Error("Google sign-in is not configured."));
  }
  // Dynamic import keeps the Firebase SDK out of the main bundle until someone actually signs in.
  authPromise ??= Promise.all([import("firebase/app"), import("firebase/auth")]).then(
    ([{ initializeApp }, { getAuth }]) => getAuth(initializeApp(firebaseConfig)),
  );
  return authPromise;
}

/** Opens the Google popup and returns the Firebase user (call `user.getIdToken()` for the server). */
export const signInWithGoogle = async () => {
  const [auth, { GoogleAuthProvider, signInWithPopup }] = await Promise.all([
    getFirebaseAuth(),
    import("firebase/auth"),
  ]);
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  return result.user;
};

export const firebaseSignOut = async () => {
  const [auth, { signOut }] = await Promise.all([getFirebaseAuth(), import("firebase/auth")]);
  await signOut(auth);
};
