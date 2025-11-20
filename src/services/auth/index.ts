
// Export the auth functions from their respective files

import { 
  loginWithEmailPassword, 
  loginWithMagicLink, 
  loginWithGoogle, 
  login,
  verifySessionToken
} from './loginService';

import { 
  createSession, 
  formatUserSession 
} from './sessionService';

import { 
  verifyPassword, 
  hashPassword 
} from './passwordService';

import {
  registerUser
} from './userService';

export {
  // Login methods
  loginWithEmailPassword,
  loginWithMagicLink,
  loginWithGoogle,
  login,
  verifySessionToken,
  
  // Session management
  createSession,
  formatUserSession,
  
  // Password utilities
  verifyPassword,
  hashPassword,
  
  // User management
  registerUser
};
