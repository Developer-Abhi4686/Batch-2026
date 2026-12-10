export type ProfileId = 'pPrerna' | 'pPrakrati' | 'pKalp' | 'pYashita';
export type ProfileScreenId = 'prof' | 'prof2' | 'prof3' | 'prof4';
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
];

export const UNIVERSAL_PASSWORD_HASH =
  '97c70089699c87669489d7da715a54d7dc3e09910a635ea6ad1b00091a6ea3a5';
export const UNIVERSAL_PASSWORD_LEN = 18;

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
}
