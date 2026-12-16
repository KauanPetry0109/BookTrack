function readArray(key) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readObject(key) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function getLegacyBookSources() {
  const sources = readArray('booktrack.accounts')
    .filter((account) => account && Array.isArray(account.books) && account.books.length > 0)
    .map((account, index) => ({
      id: String(account.id || `local-account-${index}`),
      label: `Conta local: ${account.name || 'Leitor'}${account.email ? ` (${account.email})` : ''}`,
      ownerEmail: String(account.email || '').toLowerCase(),
      books: account.books,
    }))

  const books = readArray('booktrack.books')
  if (books.length) {
    const settings = readObject('booktrack.settings')
    sources.push({
      id: 'legacy-library',
      label: `Biblioteca antiga${settings.name ? ` (${settings.name})` : ''}`,
      ownerEmail: '',
      books,
    })
  }

  return sources
}
