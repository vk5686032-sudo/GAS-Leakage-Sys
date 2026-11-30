import React, { createContext, useContext, useState, useEffect } from 'react';
// AsyncStorage 3.x has no native module under Expo Go (New Architecture),
// so the auth token is kept in SecureStore, which is already a dependency.
import * as SecureStore from 'expo-secure-store';

// Context type
interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => Promise<void>;
  user: { ownerId: string; name?: string } | null;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ ownerId: string; name?: string } | null>(null);

  // Load token from storage on mount
  useEffect(() => {
    const loadToken = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync('auth_token');
        if (storedToken) {
          setToken(storedToken);
          setUser({ ownerId: 'owner_1' });
        }
      } catch (error) {
        console.error('Error loading auth token:', error);
      }
    };
    loadToken();
  }, []);

  // Set token and store it
  const setAuthToken = async (newToken: string | null) => {
    try {
      if (newToken) {
        await SecureStore.setItemAsync('auth_token', newToken);
      } else {
        await SecureStore.deleteItemAsync('auth_token');
      }
      setToken(newToken);
    } catch (error) {
      console.error('Error saving auth token:', error);
    }
  };

  // Logout - clear token
  const logout = async () => {
    await setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, setToken: setAuthToken, user, isAuthenticated: !!token, logout }}>
      {children}
    </AuthContext.Provider>
  );
};