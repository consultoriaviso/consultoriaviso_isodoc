
/**
 * Token generation and verification
 */
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a secure session token
 * @param userId The ID of the user for whom the token is being generated
 * @returns A secure session token
 */
export const generateToken = async (userId: string): Promise<string> => {
  // Create a v4 UUID for the base token
  const baseToken = uuidv4();
  
  // Add a timestamp to prevent token reuse
  const timestamp = Date.now().toString(36);
  
  // Add a user-specific component
  const userComponent = userId.substring(0, 8);
  
  // Combine all components
  const token = `${baseToken}_${timestamp}_${userComponent}`;
  
  return token;
};

/**
 * Parse a session token to extract user ID
 * This is a simple parsing function, not a security verification
 * @param token The session token to parse
 * @returns The extracted user ID or null if parsing fails
 */
export const parseSessionToken = (token: string): string | null => {
  try {
    // Extract the user component from the token
    const parts = token.split('_');
    if (parts.length !== 3) {
      return null;
    }
    
    // Return the full token as we're storing and checking the whole token
    return token;
  } catch (error) {
    console.error('Error parsing session token:', error);
    return null;
  }
};
