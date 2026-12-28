/* Ten locks. Each one is AES-256-GCM, and its key comes from PBKDF2 with a very high count.
   The next lock also needs a code that is inside the one before, so they open only in order. */
type Lock = { salt: string; iv: string; data: string; iterations: number };

const locks: Lock[] = [
  { salt: 'DmXxC1zxuDfI4/2pnbVfuw==', iv: 'cyXMtZew4UwJfYtI', iterations: 120000000,
    data: 'oFKbEri0JMmo1R2YmN6GoorMDpsud55Wk5bABLMUl4DfeMY/0rVLoP2KDKch/7A+wiO4rFBgXCXy8Cvm15LViu6ioOG6DAIIJs4AIaaNi45zzyvwZMU5Aa6AyUqFniTpd4dEnIwekMVbEwfe5eoKWjnI7WnU2a8uhwZdFPbanI0kfnwuR1AIgTMwX+LrXqLX6yHm5cwfrOXDPM2fD3X6HE32IjPqEg==' },
  { salt: '+3OLI64OvyhEIc6S+lh//g==', iv: '5ihpJGPqkaiomGoS', iterations: 150000000,
    data: '7ReQ6t6xaNFryVx4PVk/2sNkvQ0UxAVVEmtr6oLc5WKk581FPxwlX3mRDMCjGx+6z3Xx2o0nynh4+Xpw9vlCYGMdAY0ld/+CDTbAVJanJGJL91d92OCby1e8bsUjBRe4xWOm4xgAWDbr1dy5pwrFcPe5CmAg1UFS+5RisVmJ4Tu9+ZkQBGqoehqEPaCABCRHbH9ZFziAkPux8j6gFU1yPY/vDRr2cr521ot7fo7VL3E1mrxg8clxYj7NTsnAc4g/' },
  { salt: 'jk6tVk/C5G0vCExsLUTFCA==', iv: 'aPedFhPSLtop+2Ci', iterations: 180000000,
    data: 'rheFazmMadAahAgWcghMteJ+kwX7dhok9puTjv8b+aHbjb/jrIupEEo7nWYTqDX02waQxDd7HDHiNRv01AFibb7t9MnPHJ0rZEQRf8Is9FSpLXloP0rQW8LD51TXmKrmrpnAuAdn4Z0B3nzjR9ohWR0wUg6a07Wpq2yE84tbPDMOrfO8fZpGdX2msT0od+Z+uMv4GUuz85P1jz1ZY+2fWfhh0OiHbmLD/uM6Ig==' },
  { salt: 'bbZol70hE9jFF40Ae59Z2Q==', iv: '9jp3zXhNn154tMKr', iterations: 210000000,
    data: '2/eMYwds6MAq8IZmbw3eMKfdECrc8kw/WjOBqwVTOIdNFvVrDsu0mAshob/hwoa7nUo6esqKJDVuZg0q2icZpdSpAzszNLl7Zh24hlZQ1fVyHLhkDkGn4qYPNLqekOVyDwWSry9/bNIS3rDgvaXjeaLxLaOAKRxfa+bBUyKqAiToWhWnB/16uAlYeEBwCdXYspWViOVF8PwRc2fMOjSgmYP4x7994Q==' },
  { salt: 'YoZmJoJTrL/HFe3JHKCvkA==', iv: 'WOwN/8lik9I7R6l4', iterations: 240000000,
    data: '8ETRegUxodFl9/GIj63Y2CJS705G1hCq90YLQt/nQjoJ4UbMw5ZgokxmPa8I3zX5dCOehXQq6C2IMspfMLJvuFml/6ZcZixNAVlvr28JR5cToWqR+QeM0zyX1dIm3L3UjtkOf2UHUeDjN2SJRLP297BxklEyTkc9vAClH/CX2CbrUoAMAzZ9i4P2syrAbtOxN4c7WCVuHBZvASm2NTUr4ciKkNiB6VcKD5isC2rPpUZuTat9cef7' },
  { salt: 'pP9H4u9OCM8uGNGn4/YNyQ==', iv: 'VPfh39e5a1TNv8dh', iterations: 270000000,
    data: '1nz8D/zYjptlpNKIleX3IzD//x2Egu4d9sbpMlWRpP2iV7N/jUb9qLelFQM80NkOITYSu6Bj2qJAr8t3m+JXOPr2AOXjSfdJQzGVZmHmwjNR3i5nZFgx21P48CErr1mPchqKBpNX533X2M+gtbDU+R7YSvy3t7Kjmk6RxAbnJfysexKxyiq21J4AG/g/4Rb0JwxXkaKtSkcmZ3+AqJ7iSqOHgcJRAa13B8hYVoR54mOJDWJWtW5ffPuUyGatC8VSggtL5zpAUw==' },
  { salt: 'xxWGQBVacKmxKHXueitz9w==', iv: 'YGLJPO6Ig2xy7BGl', iterations: 300000000,
    data: 'RSAthQbhJsWM313c3RL2ho4atmEFqSs0bun+/Fsnlz0mSEsO4R/FPCQ9XryqN5FpdXemzr7oiKUSXU8tTM4LvoLo/rXGaBx3RvipsDMhjUrlOQYAERhb5Fy4rXymtKrj5V+A1W9pAWtXbkYf5YGVnbTcLDhbV2NhOEuK5zQVeZ/0wELcu8lOYzGydfItIGkyLQ==' },
  { salt: 'XpiNQ3a8c/aG/KQKKSv4pw==', iv: 'd/BWi17PkyfTfQe0', iterations: 330000000,
    data: 'GQWfo77dTo9NfD9JOnVVqhH5dJGz/Vt9vgs8jhgfXclvUadhfjm77fQibfg2L5jJYI+TYHOfHkslHwdH0h1M9iVnpOTe6bpBE7yIADBKD3h8K8Imom/21ra2hUYLpak8JTaGpZM1qR6z3dBax3k2LOYob6asgFLbNHhND6SIm5sNuT5JCq1vpIyTFGZMInPsvAceorwDRfhSPW8p4xmBVWXFNY1RWIwRjxWaNimxK05krCyec6Br' },
  { salt: 'guEI+swhJMA7+fB1zY3OLw==', iv: 'OoZq6h98j9ZlX2EJ', iterations: 360000000,
    data: 'DGJN9N68jBKXxoL0JvGXPhR5+pSYRmcCtqxnT991tAXP/JmHRlObsugh5KIqob2PXo6axj6S2t5zrwudTwpsPRebGbfJ84wySAQLxVbUkGMicwtLs7dM5v61gIt7lMuYxCXRh3JfnxCGo8+sQX26VE1jP27zn4kNN8CKJPfGBMcXQw9CHLsNn/9kFIX46jtHJ9BZtrqaVeVB2dtyUw3RGm/P3ohzT9Q0WNADzRFJ3mbP1L2DwqPw5QVjkOksMQ==' },
  { salt: 'LCDoIYIWuq00mvSEAYdpQQ==', iv: 'Qbp/bREEO6z8LX7p', iterations: 400000000,
    data: 'zzlwLu9tdHPn7FnvKUJNSi1eFowHNFCQUvbrMKDOIGn1YnA2Jyh5cd+DIG2k50L6yaRSPdscFavFiPZK0E1++3JfBIXrQ3Vr0IjognK6pRKNP08JdhZXB9ej8hmaRISxJggc5NqlnpACIxKyrASTbEOGdRbix0NZT8moLq8T9DfNdNJh4rBCtX1p7tGMCGyFW+LxZyI81o3ib0yu+5hoht7HLZmqFIyLHqUoUmG1m3DoipbO0MW81yb4Cr0gDb0ir9FJvD38qVCpjZdle+PXAJu8QOdu6GBJPVtxMQWgv9HukDESu7C912FRqn00AGCq9qqXPpjjNh0m9XvpBTvckuIEB6uq1Du83FqQ2Af4LBpEm9JSFCyn5uS+ebDWccYm00ZF0bVZEXQ446vDmzeEGydFClQj1Rg=' },
];
export const LOCKS = locks.length;

const bytes = (base64: string) => Uint8Array.from(atob(base64), c => c.charCodeAt(0));

/* Gives the message and the code inside a lock. Throws when the password is wrong. */
export async function openLock(index: number, password: string, code: string): Promise<{ message: string; code: string }> {
  const { salt, iv, data, iterations } = locks[index];
  const typed = await crypto.subtle.importKey('raw', new TextEncoder().encode(`${password}:${code}`), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations }, typed, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const inside = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv) }, key, bytes(data))));
  return { message: inside.m, code: inside.c };
}
