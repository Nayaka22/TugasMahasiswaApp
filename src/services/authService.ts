import auth from '@react-native-firebase/auth';
import storage from '../config/storage';
import mahasiswaService from './mahasiswaService';

// Storage keys
const USER_CREDENTIALS_KEY = 'userCredentials';

export interface UserCredentials {
  email: string;
  uid: string;
  displayName?: string;
  emailVerified: boolean;
}

class AuthService {
  // Save user credentials to storage (MMKV or fallback)
  private async saveUserCredentials(user: UserCredentials): Promise<void> {
    try {
      console.log('🔍 [AuthService] Attempting to save credentials:', user);
      const userJson = JSON.stringify(user);
      console.log('🔍 [AuthService] JSON string:', userJson);
      
      storage.set(USER_CREDENTIALS_KEY, userJson);
      console.log('✅ [AuthService] Credentials saved successfully to storage');
      
      // Verify save worked
      const saved = storage.getString(USER_CREDENTIALS_KEY);
      console.log('🔍 [AuthService] Verification - saved data:', saved);
      
    } catch (error) {
      console.error('❌ [AuthService] Failed to save user credentials:', error);
    }
  }

  // Get user credentials from storage (MMKV or fallback)
  public async getUserCredentials(): Promise<UserCredentials | null> {
    try {
      console.log('🔍 [AuthService] Attempting to get credentials from storage...');
      const credentials = storage.getString(USER_CREDENTIALS_KEY);
      console.log('🔍 [AuthService] Raw credentials from storage:', credentials);
      
      if (credentials) {
        const parsed = JSON.parse(credentials);
        console.log('✅ [AuthService] Parsed credentials:', parsed);
        return parsed;
      } else {
        console.log('⚠️ [AuthService] No credentials found in storage');
        return null;
      }
    } catch (error) {
      console.error('❌ [AuthService] Failed to get user credentials:', error);
      return null;
    }
  }

  // Clear user credentials from storage (MMKV or fallback)
  private async clearUserCredentials(): Promise<void> {
    try {
      storage.delete(USER_CREDENTIALS_KEY);
    } catch (error) {
      console.error('Failed to clear user credentials:', error);
    }
  }

  // Sign up with email and password
  public async signUp(email: string, password: string): Promise<UserCredentials> {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      if (!user.email) {
        throw new Error('User email is required');
      }

      const credentials: UserCredentials = {
        email: user.email,
        uid: user.uid,
        displayName: user.displayName || undefined,
        emailVerified: user.emailVerified,
      };

      await this.saveUserCredentials(credentials);
      return credentials;
    } catch (error) {
      throw new Error(`Sign up failed: ${error}`);
    }
  }

  // Sign in with email and password
  public async signIn(email: string, password: string): Promise<UserCredentials> {
    try {
      console.log('🔍 [AuthService] Starting sign in for:', email);
      
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      console.log('🔍 [AuthService] Firebase auth successful, user:', user);
      
      if (!user.email) {
        throw new Error('User email is required');
      }

      const credentials: UserCredentials = {
        email: user.email,
        uid: user.uid,
        displayName: user.displayName || undefined,
        emailVerified: user.emailVerified,
      };

      console.log('🔍 [AuthService] Created credentials object:', credentials);
      
      await this.saveUserCredentials(credentials);
      console.log('✅ [AuthService] Sign in completed successfully');
      await mahasiswaService.ensureMahasiswaRecordForCurrentUser();
      
      return credentials;
    } catch (error) {
      console.error('❌ [AuthService] Sign in failed:', error);
      throw new Error(`Sign in failed: ${error}`);
    }
  }

  // Sign out
  public async signOut(): Promise<void> {
    try {
      await auth().signOut();
      await this.clearUserCredentials();
    } catch (error) {
      throw new Error(`Sign out failed: ${error}`);
    }
  }

  // Get current authenticated user
  public getCurrentUser(): UserCredentials | null {
    const currentUser = auth().currentUser;
    if (currentUser && currentUser.email) {
      return {
        email: currentUser.email,
        uid: currentUser.uid,
        displayName: currentUser.displayName || undefined,
        emailVerified: currentUser.emailVerified,
      };
    }
    return null;
  }

  // Check if user is authenticated (from Firebase or storage)
  public async isAuthenticated(): Promise<boolean> {
    return this.getCurrentUser() !== null || (await this.getUserCredentials()) !== null;
  }

  // Listen to authentication state changes
  public onAuthStateChanged(callback: (user: UserCredentials | null) => void): () => void {
    return auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser && firebaseUser.email) {
        const credentials: UserCredentials = {
          email: firebaseUser.email,
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || undefined,
          emailVerified: firebaseUser.emailVerified,
        };
        await this.saveUserCredentials(credentials);
        callback(credentials);
      } else {
        await this.clearUserCredentials();
        callback(null);
      }
    });
  }
}

export default new AuthService();
