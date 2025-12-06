import CryptoJS from 'crypto-js';

export const calculateLuckyNumber = (merkleRoots) => {
  if (merkleRoots.length !== 6) return null;
  
  // Concatenate merkle roots
  const combined = merkleRoots.join('');
  
  // SHA256
  const hash = CryptoJS.SHA256(combined).toString();
  
  // Get last hex char
  const lastChar = hash.charAt(hash.length - 1);
  
  // Convert to int (0-15)
  return parseInt(lastChar, 16);
};

export const getPeriodStartHeight = (height) => {
    return height - (height % 210);
};
