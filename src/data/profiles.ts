export type ProfileId = 'pPrerna' | 'pPrakrati' | 'pKalp' | 'pYashita' | 'pSumitra';
export type ProfileScreenId = 'prof' | 'prof2' | 'prof3' | 'prof4' | 'prof5';
export type ScreenId = 'start' | 'intro' | 'profiles' | 'credits' | ProfileScreenId;

export interface ProfileMeta {
  id: ProfileId;
  name: string;
  hash: string;
  len: number;
  screen: ProfileScreenId;
  avatar: string;
  alt: string;
  rotationClass: string;
  inputMode: 'numeric' | 'text';
  allowUniversal?: boolean;
  imgPositionClass?: string;
}

export const PROFILES: ProfileMeta[] = [
  {
    id: 'pPrerna',
    name: 'Prerna didiiiii',
    hash: '5a9239fcaa9a46ca2d45feee42eae4c5c7cfb702ff0839c59ae9592dedcdcfc1',
    len: 13,
    screen: 'prof',
    avatar: '/media/prerna-avatar.jpg',
    alt: 'Prerna',
    rotationClass: 'r-n2-5',
    inputMode: 'text',
    allowUniversal: false,
  },
  {
    id: 'pPrakrati',
    name: 'Prakrati didiiiii',
    hash: '9d2668f3dfc3060ce16e2cb5ac53388237ced9b9d42d2a30c7e767127cf69741',
    len: 4,
    screen: 'prof2',
    avatar: '/media/pav.webp',
    alt: 'Prakrati',
    rotationClass: 'r-2',
    inputMode: 'numeric',
  },
  {
    id: 'pKalp',
    name: 'Kalp bhaiyaaaa',
    hash: 'c8153f34d508ab98f147fb738c0c2f4775bc65695b30b05c321c00eabd82a837',
    len: 8,
    screen: 'prof3',
    avatar: '/media/kav.webp',
    alt: 'Kalp',
    rotationClass: 'r-n1-5',
    inputMode: 'numeric',
  },
  {
    id: 'pYashita',
    name: 'Yashita didiiiii',
    hash: '31af5d581a516fc315c5876c3fed615980fa7fd967195ba3a56f0cca5ab57183',
    len: 15,
    screen: 'prof4',
    avatar: '/assets/aistudio/946658364_3285444928315269_1321913322876983722_n_7862843c.jpg',
    alt: 'Yashita',
    rotationClass: 'r-1-5',
    inputMode: 'text',
    imgPositionClass: 'img-rot-n90',
  },
  {
    id: 'pSumitra',
    name: 'Sumitra didiiiii',
    hash: 'db5d257cb36b0212421eb1b736375ca4b8263eb0d2334b17480dd6be3501d0d0',
    len: 11,
    screen: 'prof5',
    avatar: '/assets/aistudio/Snapchat-649478981_-_Sumitra_Bhadouriya_66e85174.jpeg',
    alt: 'Sumitra',
    rotationClass: 'r-n2',
    inputMode: 'text',
    imgPositionClass: 'obj-22',
  },
];

export const UNIVERSAL_PASSWORD_HASH =
  '97c70089699c87669489d7da715a54d7dc3e09910a635ea6ad1b00091a6ea3a5';
export const UNIVERSAL_PASSWORD_LEN = 18;

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function sha256Fallback(data: Uint8Array): string {
  const words: number[] = [];
  for (let i = 0; i < data.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (data[i] << (24 - (i % 4) * 8));
  }
  words[data.length >> 2] = (words[data.length >> 2] || 0) | (0x80 << (24 - (data.length % 4) * 8));
  const bitLen = data.length * 8;
  const totalWords = (((data.length + 8) >> 6) + 1) * 16;
  while (words.length < totalWords) words.push(0);
  words[totalWords - 2] = Math.floor(bitLen / 0x100000000);
  words[totalWords - 1] = bitLen >>> 0;

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  const w = new Array<number>(64);

  for (let i = 0; i < words.length; i += 16) {
    for (let j = 0; j < 16; j++) w[j] = words[i + j] | 0;
    for (let j = 16; j < 64; j++) {
      const s0 = rotr(7, w[j - 15]) ^ rotr(18, w[j - 15]) ^ (w[j - 15] >>> 3);
      const s1 = rotr(17, w[j - 2]) ^ rotr(19, w[j - 2]) ^ (w[j - 2] >>> 10);
      w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7];
    for (let j = 0; j < 64; j++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[j] + w[j]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
    h5 = (h5 + f) | 0;
    h6 = (h6 + g) | 0;
    h7 = (h7 + h) | 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => (v >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buf))
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(bytes);
}
