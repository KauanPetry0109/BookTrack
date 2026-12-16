const API_URL = 'https://www.googleapis.com/books/v1/volumes'
const API_KEY = import.meta.env?.VITE_GOOGLE_BOOKS_API_KEY?.trim() || ''

export async function searchGoogleBooks(query, startIndex = 0, signal) {
  if (!API_KEY) {
    throw new Error('Configure VITE_GOOGLE_BOOKS_API_KEY no arquivo .env e reinicie o servidor de desenvolvimento.')
  }

  const params = new URLSearchParams({ q: query, startIndex: String(startIndex), maxResults: '12', printType: 'books' })
  params.set('key', API_KEY)
  const response = await fetch(`${API_URL}?${params}`, { signal })
  let data = null
  try { data = await response.json() } catch {}
  if (!response.ok) {
    const apiMessage = String(data?.error?.message || '').split(API_KEY).join('[chave ocultada]')
    if (response.status === 429) throw new Error(`Google Books retornou HTTP 429. ${apiMessage || 'A cota do projeto pode estar esgotada.'}`)
    if (response.status === 403) throw new Error(`Google Books retornou HTTP 403. ${apiMessage || 'Verifique se a API está ativa e se as restrições da chave permitem esta aplicação.'}`)
    if (response.status === 400 && /api key not valid|invalid api key/i.test(apiMessage)) {
      throw new Error('Google Books recusou a chave da API. Confira VITE_GOOGLE_BOOKS_API_KEY e as restrições configuradas no Google Cloud.')
    }
    throw new Error(`Google Books retornou HTTP ${response.status}. ${apiMessage || 'Não foi possível concluir a pesquisa.'}`)
  }
  const emptyResponse = data?.totalItems === 0 && data.items == null
  if (!data || (!Array.isArray(data.items) && !emptyResponse)) {
    throw new Error('O Google Books retornou uma resposta que não conseguimos ler. Tente novamente mais tarde.')
  }
  return { items: data.items || [], totalItems: data.totalItems || 0 }
}
