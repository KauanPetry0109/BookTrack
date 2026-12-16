# BookTrack — biblioteca pessoal

BookTrack é uma aplicação web para pesquisar livros, organizar uma biblioteca pessoal e acompanhar o progresso de leitura. O projeto foi desenvolvido com React e JavaScript como demonstração de componentes, hooks, navegação e consumo de uma API pública.

## Objetivos

- Reunir em um só lugar os livros que você quer ler, está lendo ou concluiu.
- Acompanhar páginas lidas, avaliações e favoritos.
- Praticar desenvolvimento frontend com dados persistidos localmente.

## Tecnologias

- React e JavaScript
- Vite
- React Router DOM
- CSS puro
- Lucide React
- Google Books API
- LocalStorage do navegador

## Funcionalidades

- Dashboard com estatísticas calculadas a partir da biblioteca salva.
- Cadastro e login locais, com uma biblioteca independente para cada conta neste navegador.
- Perfil acessível pelo botão de usuário no cabeçalho, edição do nome e troca de conta.
- Pesquisa de livros por título, autor ou assunto no catálogo Google Books, com paginação, estados de carregamento, erros e detalhes.
- Biblioteca com busca, filtro por status e favoritos, ordenação por título ou data de inclusão e visualização em grade ou lista.
- Detalhes do livro com edição de status, página atual, avaliação e favorito.
- Barra de progresso calculada com a página atual e a quantidade total de páginas.
- Páginas de favoritos e configurações, incluindo alteração do nome e limpeza confirmada da biblioteca.
- Notificações e confirmações para ações importantes.
- Layout adaptável para computadores, tablets e celulares.

## Executar localmente

É necessário ter Node.js instalado. No terminal, dentro da pasta do projeto, execute:

```bash
npm install
npm run dev
```

Antes de iniciar, copie `.env.example` para `.env` e substitua o valor de exemplo por uma chave da Google Books API. Reinicie o servidor Vite depois de alterar `.env`. O Vite mostrará o endereço local para abrir no navegador (normalmente `http://localhost:5173`). Para gerar e conferir a versão de produção:

```bash
npm run build
npm run preview
```

## Google Books API

As pesquisas usam o endpoint `https://www.googleapis.com/books/v1/volumes` e enviam a variável `VITE_GOOGLE_BOOKS_API_KEY` como parâmetro `key`. Sem essa variável, a aplicação informa como configurá-la e não envia uma pesquisa sem chave. O serviço solicita até 12 resultados por página e permite carregar mais quando existem resultados adicionais. O acesso depende de conexão com a internet, das cotas do projeto e das restrições configuradas para a chave no Google Cloud.

O arquivo `.env` é ignorado pelo Git. Como a aplicação é frontend, a chave é usada no navegador para consultar a API; restrinja-a no Google Cloud para a Google Books API e para as origens locais/de produção esperadas. Nunca coloque a chave verdadeira no `.env.example` nem em mensagens de erro ou logs.

Os resultados da API só são salvos na biblioteca quando a pessoa escolhe adicioná-los. Os dados locais da coleção são independentes da disponibilidade momentânea da API. Livros sem capa, descrição ou outros metadados recebem alternativas de apresentação.

## LocalStorage

As contas e suas bibliotecas são salvas em `booktrack.accounts`, e a sessão atual em `booktrack.session`. A primeira conta criada importa a biblioteca antiga, caso existam dados em `booktrack.books` e `booktrack.settings`. Cada conta mantém livros e preferências separados no LocalStorage. As senhas são derivadas com PBKDF2 antes de salvar; não são enviadas a um servidor. Essa autenticação local serve para separar perfis neste navegador, sem backend nem sincronização entre dispositivos ou recuperação online de senha. Limpar os dados do navegador remove as contas e bibliotecas locais.

O estado de cada livro inclui um identificador local, o ID do Google Books, dados bibliográficos, status, página atual, avaliação, favorito e data de inclusão. O status de leitura pode ser `want-to-read`, `reading` ou `completed`.

## Estrutura do projeto

```text
src/
├── components/
│   ├── books/       # cartões, pesquisa, detalhes e progresso
│   ├── common/      # estados vazios, carregamento, confirmação e toast
│   └── layout/      # sidebar, cabeçalho e layout de navegação
├── contexts/        # contexto compartilhado da biblioteca
├── hooks/           # estado da biblioteca e persistência local
├── pages/           # dashboard, explorar, biblioteca, livro, favoritos e configurações
├── services/        # integração com Google Books
├── styles/          # CSS global, layout, componentes e páginas
├── utils/           # cálculos e formatação de livros
├── App.jsx
└── main.jsx
```

## Privacidade e limites

BookTrack não possui conta de usuário nem envia a biblioteca pessoal a um servidor. A pesquisa de catálogo é feita diretamente no Google Books a partir do navegador. Os dados pessoais da coleção ficam no LocalStorage do navegador em uso.
