const ITERATIONS = 120000

export function createPasswordSalt() {
  if (!globalThis.crypto?.getRandomValues) throw new Error('Este navegador não oferece o recurso necessário para criar uma conta local.')
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Este navegador não oferece o recurso necessário para criar uma conta local.')
  const saltBytes = new Uint8Array(salt.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)))
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: ITERATIONS, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), (value) => value.toString(16).padStart(2, '0')).join('')
}

export function passwordsMatch(first, second) {
  if (first.length !== second.length) return false
  let difference = 0
  for (let index = 0; index < first.length; index += 1) difference |= first.charCodeAt(index) ^ second.charCodeAt(index)
  return difference === 0
}
