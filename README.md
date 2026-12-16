# BookTrack — biblioteca pessoal

BookTrack é uma aplicação web para pesquisar livros, organizar uma biblioteca pessoal e acompanhar o progresso de leitura. A autenticação e a coleção são gerenciadas pelo Supabase; a busca do catálogo usa a Google Books API.

## Tecnologias

- React, JavaScript e Vite
- React Router DOM e Lucide React
- Supabase Auth e Postgres com Row Level Security (RLS)
- Google Books API
- LocalStorage para manter a sessão do Supabase e preservar bibliotecas locais antigas até sua importação

## Funcionalidades

- Cadastro, login por e-mail e senha, restauração de sessão e confirmação de e-mail conforme a configuração do Supabase.
- Biblioteca independente por usuário, protegida também pelas políticas RLS de `public.books`.
- Pesquisa de livros por título, autor ou assunto, paginação, consulta de detalhes e inclusão na biblioteca.
- Status `want-to-read`, `reading` e `completed`, progresso por página, avaliação de uma a cinco estrelas e favoritos.
- Painel com estatísticas, lista de leituras em andamento e livros adicionados recentemente.
- Busca, filtros, ordenação, visualização em grade ou lista e remoção de livros.
- Importação manual de uma coleção local antiga para a conta autenticada. A importação copia apenas livros e dados de leitura; não envia senhas ou hashes locais e não apaga a origem.
- Perfil, alteração do nome exibido, saída da conta e limpeza confirmada da biblioteca.

## Configuração

Instale as dependências, copie `.env.example` para `.env` e preencha os valores locais:

```bash
npm install
npm run dev
```

Configure `VITE_GOOGLE_BOOKS_API_KEY`, `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. No Vercel, cadastre as mesmas três variáveis como variáveis de ambiente de build e faça um novo deploy. A chave publishable do Supabase é usada no navegador; nunca use `service_role`, `SUPABASE_SECRET_KEY` ou outro segredo em variáveis com prefixo `VITE_` ou em arquivos versionados.

Em Supabase Auth, mantenha habilitado o método de e-mail e adicione os endereços local e de produção à lista de URLs de redirecionamento permitidas. Se a confirmação de e-mail estiver ativada, a pessoa confirma o cadastro pelo link recebido e depois entra no BookTrack.

## Banco de dados e RLS

A aplicação usa `public.books` com os campos `id`, `user_id`, `google_books_id`, `title`, `authors`, `description`, `page_count`, `thumbnail`, `status`, `current_page`, `rating`, `favorite` e `added_at`. `status` deve aceitar os valores `want-to-read`, `reading` e `completed`. `user_id` deve referenciar o usuário autenticado.

Na inspeção da tabela atual, os campos `publisher` e `published_date` não estavam presentes. A migração [202612160001_add_book_metadata.sql](supabase/migrations/202612160001_add_book_metadata.sql) os adiciona como texto para manter os metadados exibidos nas telas de detalhes. Aplique esse arquivo no SQL Editor do Supabase antes de usar a nova versão.

As políticas RLS devem permitir `SELECT`, `INSERT`, `UPDATE` e `DELETE` apenas quando `auth.uid() = user_id`; para inserção e atualização, a mesma condição deve ser aplicada com `WITH CHECK`. O cliente também filtra as operações pelo `user_id` da sessão, mas a autorização final continua sendo responsabilidade do RLS.

## Importação da biblioteca local antiga

Após entrar, abra **Conta** e escolha a coleção local a importar. Se houver mais de uma conta antiga no navegador, selecione explicitamente a origem correta. A importação ignora livros incompletos e duplicados na conta de destino. Os dados locais permanecem no navegador, então a importação pode ser repetida para incluir livros adicionados depois. As credenciais locais antigas nunca são copiadas para o Supabase.

A sessão Supabase fica salva pelo cliente oficial no LocalStorage do navegador e é restaurada nas próximas visitas. A biblioteca e os dados de leitura são consultados no Supabase. Apagar os dados do navegador encerra a sessão local, mas não apaga a biblioteca remota.

## Google Books API

As pesquisas usam `https://www.googleapis.com/books/v1/volumes`, solicitam até 12 resultados por página e dependem de conexão, cotas e restrições configuradas para a chave no Google Cloud. A busca falha com uma mensagem de configuração se `VITE_GOOGLE_BOOKS_API_KEY` estiver ausente.

## Build

```bash
npm run build
npm run preview
```
