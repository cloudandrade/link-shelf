# LinkShelf — Agregador de links

App Next.js (React + API Routes) com sessão local por e-mail e persistência no MongoDB Atlas.

## Como funciona

1. Na primeira visita, o usuário informa o e-mail.
2. O e-mail é salvo em `localStorage` neste dispositivo (sessão local).
3. Usuário e links ficam no MongoDB, atrelados ao e-mail.
4. Em outro dispositivo, basta informar o mesmo e-mail para acessar os mesmos dados.

Não há autenticação por senha — o e-mail é o identificador.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### Banco local com JSON (padrão)

Se `MONGODB_URI` estiver vazio, os dados vão para `data/db.json`. Não precisa de MongoDB para desenvolver.

### MongoDB Atlas

Basta definir a URI — o app usa o Atlas automaticamente:

```env
MONGODB_URI=mongodb+srv://...
```

No Atlas, libere o IP da sua máquina (ou `0.0.0.0/0` para teste) e use um usuário com leitura/escrita.

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/session` | Cria/recupera usuário por e-mail |
| `GET` | `/api/session?email=` | Busca usuário |
| `GET` | `/api/groups?email=` | Lista grupos do e-mail |
| `POST` | `/api/groups` | Cria grupo (`email`, `name`) |
| `PUT` | `/api/groups/[id]` | Renomeia/atualiza grupo |
| `DELETE` | `/api/groups/[id]?email=` | Remove grupo e seus links |
| `GET` | `/api/links?email=` | Lista links do e-mail |
| `POST` | `/api/links` | Cria link (`email`, `title`, `url`, `description?`, `groupId?`) |
| `PUT` | `/api/links/[id]` | Atualiza link (inclui `groupId`) |
| `DELETE` | `/api/links/[id]?email=` | Remove link |

## Stack

- Next.js (App Router)
- React
- MongoDB + Mongoose
- `localStorage` para sessão
