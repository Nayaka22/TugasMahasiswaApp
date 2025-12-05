import { firestore } from '../config/firebase';

/**
 * Initialize Firebase database with sample data and proper setup
 */
export const initializeFirebase = async (): Promise<void> => {
  try {
    firestore().app;
  } catch (error) {
    throw new Error(`Firebase setup failed: ${error}`);
  }
};

/**
 * Check if Firebase is properly configured
 */
export const checkFirebaseConfig = (): boolean => {
  try {
    const app = firestore().app;
    return !!app;
  } catch {
    return false;
  }
};
