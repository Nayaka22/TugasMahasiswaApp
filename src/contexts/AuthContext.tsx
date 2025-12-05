import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import authService, { UserCredentials } from '../services/authService';

interface AuthContextType {
  user: UserCredentials | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<UserCredentials>;
  signUp: (email: string, password: string) => Promise<UserCredentials>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserCredentials | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing user credentials on app start
    const checkAuthState = async () => {
      const currentUser = authService.getCurrentUser();
      const storedCredentials = await authService.getUserCredentials();
      
      if (currentUser) {
        setUser(currentUser);
      } else if (storedCredentials) {
        setUser(storedCredentials);
      }
      setIsLoading(false);
    };

    // Set up auth state listener
    const unsubscribe = authService.onAuthStateChanged((authUser) => {
      setUser(authUser);
      setIsLoading(false);
    });

    checkAuthState();

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<UserCredentials> => {
    setIsLoading(true);
    try {
      const userCredentials = await authService.signIn(email, password);
      setUser(userCredentials);
      return userCredentials;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string): Promise<UserCredentials> => {
    setIsLoading(true);
    try {
      const userCredentials = await authService.signUp(email, password);
      setUser(userCredentials);
      return userCredentials;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.signOut();
      setUser(null);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signUp,
    signOut,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
