function isNetworkError(error) {
  const message = String(error?.message || '').toLowerCase()
  return error?.status === 0 || /network|fetch|connection|offline/.test(message)
}

export function authErrorMessage(error, action = 'login') {
  const code = String(error?.code || '').toLowerCase()
  const message = String(error?.message || '').toLowerCase()

  if (isNetworkError(error)) return 'Não foi possível conectar ao serviço de autenticação. Confira sua conexão e tente novamente.'
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (code === 'user_already_exists' || code === 'email_exists' || message.includes('already registered')) return 'Já existe uma conta com este e-mail.'
  if (code === 'weak_password' || message.includes('password should be')) return 'Escolha uma senha mais forte, com pelo menos 8 caracteres.'
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') return 'Muitas tentativas. Aguarde um pouco e tente novamente.'
  if (code === 'invalid_email' || message.includes('invalid email')) return 'Informe um e-mail válido.'

  if (action === 'register') return 'Não foi possível criar sua conta. Confira os dados e tente novamente.'
  if (action === 'profile') return 'Não foi possível salvar as informações da conta. Tente novamente.'
  if (action === 'logout') return 'Não foi possível encerrar a sessão. Tente novamente.'
  return 'Não foi possível entrar. Confira os dados e tente novamente.'
}

export function databaseErrorMessage(error, action = 'save') {
  const code = String(error?.code || '').toUpperCase()
  const message = String(error?.message || '').toLowerCase()

  if (isNetworkError(error)) return 'Não foi possível conectar ao Supabase. Confira sua conexão e tente novamente.'
  if (code === '42501' || message.includes('row-level security')) return 'O Supabase bloqueou esta operação. Confira as políticas RLS da tabela books.'
  if (code === '42703' || code === 'PGRST204' || message.includes('schema cache')) return 'A tabela public.books está com campos diferentes dos usados pelo BookTrack. Confira a migração do banco.'
  if (code === '23505') return 'Este livro já está salvo nesta conta.'

  if (action === 'load') return 'Não foi possível carregar sua biblioteca. Tente novamente.'
  if (action === 'remove') return 'Não foi possível remover este livro. Tente novamente.'
  if (action === 'clear') return 'Não foi possível limpar sua biblioteca. Tente novamente.'
  return 'Não foi possível salvar a alteração no Supabase. Tente novamente.'
}
