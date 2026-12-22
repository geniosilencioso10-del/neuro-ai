
# NEURO AI

Plataforma de inteligência artificial com autenticação, conversas,
pesquisa na Internet, análise de páginas e base de conhecimento.

## Requisitos

- Node.js 20 ou superior
- PostgreSQL
- Serviço de IA compatível com a API OpenAI Chat Completions

## Instalação local

1. Instalar as dependências:

   npm install

2. Criar um ficheiro `.env` a partir de `.env.example`.

3. Preencher:
   - DATABASE_URL
   - JWT_SECRET
   - ADMIN_KEY
   - AI_BASE_URL
   - AI_MODEL
   - AI_API_KEY, se o serviço exigir

4. Iniciar:

   npm start

5. Abrir:

   http://localhost:3000

## Funcionalidades

- Registo e login
- Histórico privado de conversas
- Pesquisa na Internet
- Análise de páginas públicas
- Envio de conhecimento para revisão
- Recuperação de conhecimento aprovado
- Interface PWA adaptada a dispositivos móveis

## Conhecimento partilhado

O conteúdo enviado pelos utilizadores começa como não aprovado.
Só conteúdo aprovado é usado como contexto nas respostas.
As conversas privadas não são publicadas automaticamente.

## Modelo de IA

O servidor espera um endpoint compatível com:

POST /v1/chat/completions

Configura AI_BASE_URL, AI_MODEL e AI_API_KEY de acordo com
o fornecedor ou servidor de modelos que escolheres.

O projeto não inclui pesos de modelos nem aloja automaticamente
um modelo de linguagem.

## Segurança

Usa HTTPS em produção. Mantém as chaves secretas fora do GitHub.
Configura uma chave de administração forte e protege o processo
de aprovação de conhecimento.
