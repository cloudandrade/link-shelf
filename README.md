# LinkShelf

**Uma prateleira escura para organizar seus links.**

Agregador minimalista com pastas, sessão por e-mail e visual dark shelf. Sem senha: você entra com o e-mail e os links acompanham você em qualquer dispositivo.

<p align="center">
  <img src="docs/screenshots/02-pastas.png" alt="LinkShelf — pastas" width="820" />
</p>

---

## O que ele faz

- Guarda links em **pastas** (grupos) ou soltos em **Sem grupo**
- Esconde o conteúdo até você abrir a pasta
- Cria link ou pasta pelo botão **Criar** — formulários em modal
- Ações com menu **⋯** (editar, excluir, renomear)
- Feedback com **toasts**
- Persistência automática: **JSON local** ou **MongoDB Atlas**

---

## Telas

### Entrada

Informe o e-mail uma vez. Ele fica salvo neste aparelho (`localStorage`).

<img src="docs/screenshots/01-login.jpg" alt="Tela de login" width="820" />

### Pastas

Sua prateleira: abra uma pasta para ver os links.

<img src="docs/screenshots/02-pastas.png" alt="Grade de pastas" width="820" />

### Criar

Um botão, duas opções — novo link ou nova pasta.

<img src="docs/screenshots/03-menu-criar.png" alt="Menu criar" width="820" />

### Modal de link

O formulário só aparece quando você precisa.

<img src="docs/screenshots/04-modal-link.png" alt="Modal novo link" width="820" />

### Dentro da pasta

Lista limpa com favicon, descrição e menu de ações.

<img src="docs/screenshots/05-pasta-aberta.png" alt="Pasta aberta com links" width="820" />

### Ações

Editar ou excluir pelo menu de três pontos.

<img src="docs/screenshots/06-acoes-link.png" alt="Menu de ações do link" width="820" />

---

## Como usar

### 1. Instalar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### 2. Entrar

1. Digite seu e-mail e clique em **Abrir prateleira**
2. Use **Criar** para adicionar um link ou uma pasta
3. Clique em uma pasta para ver os links
4. Use **⋯** para editar, renomear ou excluir
5. O ícone de saída troca o e-mail neste aparelho

### 3. Banco de dados

| Situação | O que acontece |
|----------|----------------|
| `MONGODB_URI` **vazio** | Dados em `data/db.json` (ótimo para desenvolver) |
| `MONGODB_URI` **preenchido** | Usa MongoDB Atlas automaticamente |

Em produção / Atlas, no `.env.local`:

```env
MONGODB_URI=mongodb+srv://usuario:senha@cluster.xxxxx.mongodb.net/linkshelf?retryWrites=true&w=majority
```

Libere o IP da sua máquina (ou `0.0.0.0/0` para teste) e use um usuário com leitura/escrita.

> Não há autenticação por senha — o e-mail é o identificador. Adequado para uso pessoal / demos.

---

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/session` | Cria/recupera usuário por e-mail |
| `GET` | `/api/session?email=` | Busca usuário |
| `GET` | `/api/groups?email=` | Lista pastas |
| `POST` | `/api/groups` | Cria pasta (`email`, `name`) |
| `PUT` | `/api/groups/[id]` | Renomeia pasta |
| `DELETE` | `/api/groups/[id]?email=` | Remove pasta **e** seus links |
| `GET` | `/api/links?email=` | Lista links |
| `POST` | `/api/links` | Cria link (`email`, `title`, `url`, `description?`, `groupId?`) |
| `PUT` | `/api/links/[id]` | Atualiza link |
| `DELETE` | `/api/links/[id]?email=` | Remove link |

---

## Stack

- **Next.js** (App Router) + **React**
- Persistência dual: JSON file ou **MongoDB** + Mongoose
- Sessão em `localStorage`
- UI dark shelf (Syne + DM Sans)

---

## Scripts

```bash
npm run dev      # desenvolvimento
npm run build    # build de produção
npm run start    # sobe o build
npm run lint     # eslint
```

Para regenerar os prints do README (com o `dev` rodando):

```bash
npm run screenshots
```

---

<p align="center">
  <sub>LinkShelf — organize. abra. compartilhe.</sub>
</p>
