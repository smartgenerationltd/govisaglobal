import { User } from './types';

// This is a mock database of users. In a real application, this would come from a secure backend.
export const usersDB: User[] = [
  { id: 1, email: 'admin@govisaglobal.com', password: 'admin', role: 'admin' },
  { id: 2, email: 'standard@govisaglobal.com', password: 'password', role: 'standard', credits: 5 },
  { id: 3, email: 'premium@govisaglobal.com', password: 'password', role: 'premium' },
  { id: 4, email: 'another.standard@govisaglobal.com', password: 'password', role: 'standard', credits: 5 },
];
