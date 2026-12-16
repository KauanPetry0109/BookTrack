import { createPasswordSalt, hashPassword, passwordsMatch } from '../utils/localPassword.js'

export async function createLocalAccount(accounts, { name, email, password }, legacy = {}) {
  const cleanName = name.trim()
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanName || !/^\S+@\S+\.\S+$/.test(cleanEmail)) throw new Error('Informe um nome e um e-mail válido.')
  if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.')
  if (accounts.some((account) => account.email === cleanEmail)) throw new Error('Já existe uma conta com este e-mail neste dispositivo.')

  const salt = createPasswordSalt()
  const passwordHash = await hashPassword(password, salt)
  const createdAt = new Date().toISOString()
  const isFirstAccount = accounts.length === 0
  const legacyName = legacy.settings?.name
  const account = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    books: isFirstAccount && Array.isArray(legacy.books) ? legacy.books : [],
    settings: {
      name: isFirstAccount && legacyName && legacyName !== 'Leitor' ? legacyName : cleanName,
      joinedAt: isFirstAccount ? legacy.settings?.joinedAt || createdAt : createdAt,
    },
    createdAt,
  }

  return { account, accounts: [...accounts, account] }
}

export async function authenticateLocalAccount(accounts, { email, password }) {
  const cleanEmail = email.trim().toLowerCase()
  const account = accounts.find((item) => item.email === cleanEmail)
  if (!account) throw new Error('E-mail ou senha incorretos.')
  try {
    const candidateHash = await hashPassword(password, account.salt)
    if (!passwordsMatch(candidateHash, account.passwordHash)) throw new Error()
  } catch {
    throw new Error('E-mail ou senha incorretos.')
  }
  return account
}
