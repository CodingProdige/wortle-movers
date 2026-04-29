import admin from 'firebase-admin';

// Prevent multiple initializations in development
if (!admin.apps.length) {
  // In production, use environment variables
  // In development, you can use a service account file or mock
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Handle private key - strip escaped newlines for Vercel compatibility
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  } catch (error) {
    // Log error in development but don't crash
    if (process.env.NODE_ENV === 'development') {
      console.warn('Firebase admin initialization skipped:', error);
    } else {
      throw error;
    }
  }
}

export const auth = admin.auth();
export const db = admin.firestore();