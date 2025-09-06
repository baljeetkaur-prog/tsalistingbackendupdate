const crypto = require('crypto');

const SECRET_KEY = Buffer.from(process.env.AES_SECRET_KEY || 'u7%f@9KxZ1qR#3WmD5gL$2t8BvNpE!Aa', 'utf-8');

/**
 * Decrypt AES-256-CBC encrypted data
 * @param {string} payload - Base64 encoded encrypted content
 * @param {string} iv - Base64 encoded IV
 * @returns {string|null} - Decrypted plaintext or null if failed
 */
const decryptaes = (payload, iv) => {
  try {
    if (!payload || !iv) {
      console.error('❌ Missing payload or IV for decryption');
      return null;
    }

    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      SECRET_KEY,
      Buffer.from(iv, 'base64')
    );

    let decrypted = decipher.update(Buffer.from(payload, 'base64'));
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf-8');
  } catch (err) {
    console.error('❌ Decryption failed:', err.message);
    return null;
  }
};

module.exports = { decryptaes };
