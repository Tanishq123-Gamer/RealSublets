/**
 * Simple encryption utilities for localStorage data
 * Note: This is a basic implementation for demonstration purposes.
 * In a production environment, use proper encryption libraries and secure key management.
 */

// Simple encryption key (in a real app, this should be securely managed)
const SECRET_KEY = 'property-connect-hub-secret-key-2025';

// Simple XOR encryption function (for demonstration only)
export const encryptData = (data: string): string => {
  const encryptedChars: string[] = [];
  for (let i = 0; i < data.length; i++) {
    const charCode = data.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
    encryptedChars.push(String.fromCharCode(charCode));
  }
  return btoa(encryptedChars.join('')); // Base64 encode for safe storage
};

// Simple XOR decryption function (for demonstration only)
export const decryptData = (encryptedData: string): string => {
  const decodedData = atob(encryptedData); // Base64 decode
  const decryptedChars: string[] = [];
  for (let i = 0; i < decodedData.length; i++) {
    const charCode = decodedData.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
    decryptedChars.push(String.fromCharCode(charCode));
  }
  return decryptedChars.join('');
};

// Securely store data in localStorage
export const setEncryptedItem = (key: string, value: any): void => {
  try {
    const stringValue = JSON.stringify(value);
    const encryptedValue = encryptData(stringValue);
    localStorage.setItem(key, encryptedValue);
  } catch (error) {
    console.error(`Error encrypting and storing data for key ${key}:`, error);
    throw error;
  }
};

// Securely retrieve data from localStorage
export const getEncryptedItem = (key: string): any => {
  try {
    const encryptedValue = localStorage.getItem(key);
    if (!encryptedValue) return null;
    
    const decryptedValue = decryptData(encryptedValue);
    return JSON.parse(decryptedValue);
  } catch (error) {
    console.error(`Error retrieving and decrypting data for key ${key}:`, error);
    return null;
  }
};

// Remove encrypted item from localStorage
export const removeEncryptedItem = (key: string): void => {
  localStorage.removeItem(key);
};