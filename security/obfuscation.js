const SECRET_KEY = 'u7%f@9KxZ1qR#3WmD5gL$2t8BvNpE!Aa'; // 32 bytes

const b64Encode = (arr) => btoa(String.fromCharCode(...new Uint8Array(arr)));
const b64Decode = (b64) => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const strToUint8 = (str) => new TextEncoder().encode(str);
const strFromUint8 = (arr) => new TextDecoder().decode(arr);

// AES-CBC Encryption
export async function encryptPayload(data) {
  const key = strToUint8(SECRET_KEY);
  const iv = crypto.getRandomValues(new Uint8Array(16)); // 16-byte IV

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-CBC' },
    false,
    ['encrypt']
  );

  const stringData = typeof data === 'string' ? data : JSON.stringify(data);
  const encoded = strToUint8(stringData);

  const encrypted = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, cryptoKey, encoded);

  return {
    payload: b64Encode(encrypted),
    iv: b64Encode(iv),
  };
}

// AES-CBC Decryption
export async function decryptPayload(payload, iv) {
  const key = strToUint8(SECRET_KEY);
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-CBC' },
    false,
    ['decrypt']
  );

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-CBC', iv: b64Decode(iv) },
    cryptoKey,
    b64Decode(payload)
  );

  return strFromUint8(decrypted);
}

// Encrypt & stringify
export const encryptLocalData = async (data) => {
  const str = typeof data === 'string' ? data : JSON.stringify(data);
  const { payload, iv } = await encryptPayload(str);
  return JSON.stringify({ payload, iv });
};

// Decrypt and return parsed JSON or plain string
export const decryptLocalData = async (encrypted) => {
  if (!encrypted) return null;
  try {
    const { payload, iv } = JSON.parse(encrypted);
    const decrypted = await decryptPayload(payload, iv);
    try {
      return JSON.parse(decrypted); // valid JSON
    } catch {
      return decrypted; // fallback to string
    }
  } catch (err) {
    console.error("Failed to decrypt local data:", err);
    return null;
  }
};

const EXCLUDE_KEYS = ['theme'];

export const secureStorage = {
  async set(key, value) {
    if (EXCLUDE_KEYS.includes(key)) {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      const encrypted = await encryptLocalData(value);
      localStorage.setItem(key, encrypted);
    }
  },

  async get(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    if (EXCLUDE_KEYS.includes(key)) {
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    }

    return await decryptLocalData(raw);
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  clear() {
    localStorage.clear();
  }
};
