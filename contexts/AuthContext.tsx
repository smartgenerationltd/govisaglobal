import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User } from '../types';
import { usersDB } from '../users';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  users: User[];
  login: (email: string, password?: string) => boolean;
  logout: () => void;
  deductCredit: () => void;
  upgradeToPremium: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [users, setUsers] = useState<User[]>(usersDB);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = (email: string, password?: string): boolean => {
    // In a real app, password would be hashed and checked on a server.
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setCurrentUser(foundUser);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const deductCredit = () => {
    if (currentUser && currentUser.role === 'standard' && (currentUser.credits ?? 0) > 0) {
      const updatedUser = { ...currentUser, credits: currentUser.credits! - 1 };
      setCurrentUser(updatedUser);

      // Also update the main user list to reflect the change
      setUsers(prevUsers =>
        prevUsers.map(u => (u.id === updatedUser.id ? updatedUser : u))
      );
    }
  };

  const upgradeToPremium = () => {
    if (currentUser && currentUser.role === 'standard') {
      const upgradedUser: User = { ...currentUser, role: 'premium' };
      delete upgradedUser.credits;
      
      setCurrentUser(upgradedUser);

      // Also update the main user list to reflect the change
      setUsers(prevUsers =>
        prevUsers.map(u => (u.id === upgradedUser.id ? upgradedUser : u))
      );
    }
  };

  const authContextValue = {
    isAuthenticated: !!currentUser,
    user: currentUser,
    users,
    login,
    logout,
    deductCredit,
    upgradeToPremium,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};