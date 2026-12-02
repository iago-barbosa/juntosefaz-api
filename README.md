# Hatake Prints API

API da loja de produtos impressos em 3D, com pagamento via Pix pelo gateway Junto Se Faz.

> Front-end: [hatake-prints-web](https://github.com/iago-barbosa/juntosefaz-web)
> Deploy: [juntosefaz-web.vercel.app](https://juntosefaz-web.vercel.app) (front) · [juntosefaz-api.onrender.com/api/health](https://juntosefaz-api.onrender.com/api/health) (API)
>
> A API está no plano gratuito do Render: depois de um tempo sem uso, a primeira requisição pode levar até 1 minuto.

---

## Objetivo da aplicação

Projeto desenvolvido para o desafio técnico de Desenvolvedor Full Stack Júnior da empresa Junto Se Faz.
A aplicação consiste em uma loja virtual que permite navegar pelo catálogo, montar um pedido, pagar com Pix e acompanhar a confirmação do pagamento.

## Tecnologias utilizadas

| Camada         | Tecnologia              |
| -------------- | ----------------------- |
| Runtime        | Node.js 22 + Typescript |
| Framework HTTP | Express 5               |
| Banco de dados | PostgreSQL 16           |
| Validação      | Zod                     |
| Infra local    | Docker Compose (banco)  |
| Pagamento      | JuntoSeFaz              |

## Instruções para execução

**Pré-requisitos:** Node 20+, Docker.

```
# 1. Clonar e instalar
git clone https://github.com/iago-barbosa/juntosefaz-api.git
cd juntosefaz-api
npm install


# 2. Variáveis de ambiente
cp .env.example .env # preencha os valores (explicação na tabela abaixo)

# 3. Subir o banco (Postgres na porta 5433)
docker compose up -d

# 4. Criar tabelas e dados de exemplo
docker compose cp migrations/001_create_tables.sql db:/tmp/001.sql
docker compose exec db psql -U <DB_USER> -d <DB_NAME> -f /tmp/001.sql
docker compose cp migrations/002_seed.sql db:/tmp/002.sql
docker compose exec db psql -U <DB_USER> -d <DB_NAME> -f /tmp/002.sql

# troque o <DB_USER> e <DB_NAME> pelos valores do seu .env

# 5. Rodar em desenvolvimento
npm run dev
```

Teste: `GET http://localhost:3003/api/health` -> `{ "status": "ok" }`

**Windows:** não use `Get-Content arquivo.sql | docker compose exec...`; o Powershell corrompe os acentos. Por isso o `docker compose cp` com `psql -f`.

## Variáveis de ambiente

| Variável                          | Descrição                          | Exemplo                          |
| --------------------------------- | ---------------------------------- | -------------------------------- |
| `NODE_ENV`                        | Ambiente de execução               | `dev`                            |
| `PORT`                            | Porta da api                       | `3003`                           |
| `DB_HOST` / `DB_PORT`             | Endereço do Postgres               | `localhost`-`5433`               |
| `DB_USER`/`DB_PASSWORD`/`DB_NAME` | Credenciais do banco               | `user` / `senha` / `nome_banco`  |
| `JSF_API_URL`                     | URL da API do Gateway              | `https://sandbox.exemplo.com.br` |
| `JSF_API_TOKEN`                   | Token da conta sandbox             | `exemplodetoken123`              |
| `PAYMENT_GATEWAY`                 | Identificação do Gateway escolhido | `juntosefaz`                     |
| `FRONT_URL`                       | URL do front liberada no CORS      | `http://localhost:3000`          |

O token é obtido criando uma conta de testes no painel do gateway. **Nenhum segredo é versionado:** o `.env` está no `.gitignore` e só o `.env.example` (sem valores) vai para o repositório.

## Identificação do gateway escolhido

|                            |                                                      |
| -------------------------- | ---------------------------------------------------- |
| **Gateway**                | Junto Se Faz — https://www.juntosefaz.com.br/gateway |
| **Ambiente**               | Sandbox/Staging (sem movimentação de dinheiro real)  |
| **Meio de pagamento**      | Pix (QR Code + copia e cola)                         |
| **Documentação utilizada** | https://www.juntosefaz.com.br/gateway/docs#overview  |

**Por que este gateway:** além de ser o gateway da própria empresa do desafio, a documentação é objetiva e o fluxo de Pix é simples (criar a cobrança e aprová-la na sandbox), com conta staging liberada rapidamente.

## Explicação da integração com o gateway

### 1. Arquitetura (padrão Adapter)

- `PaymentGateway.ts` é a **interface** (o contrato): todo gateway precisa ter a função de criar Pix (`createPixCharge`) e a de simular pagamento (`simulatePayment`), e ambas devolvem o status já no formato da aplicação.
- `JuntoSeFazGateway.ts` é a **implementação** dessa interface para a Junto Se Faz. Só ela conhece a URL, o token, o formato do JSON e os nomes de status do gateway.
- Os services usam apenas o contrato, independentemente de qual gateway o implementa. Trocar ou somar outro gateway seria só criar outra classe que implementa a mesma interface, sem mexer no resto da estrutura de pagamento ou pedido.

### 2. Comunicação com a API da Junto Se Faz

- Todas as chamadas passam por um método privado que envia `Authorization: Bearer <JSF_API_TOKEN>` para a URL base `JSF_API_URL`. Os dois vêm do `.env`, são **validados com Zod na inicialização** (a API não sobe sem eles) e o token **nunca sai do back-end**.
- Se a API do gateway responder com erro, o detalhe vai para o log interno do servidor e o cliente recebe apenas **502** "Falha ao comunicar com o gateway de pagamento", sem vazar informações internas.
- O banco registra todos os valores em **centavos** (`INTEGER`) para evitar erro de arredondamento. Só na chamada ao gateway o valor é convertido para reais, que é o formato esperado pela API externa.
- Os status do gateway são mapeados para 4 status próprios (`succeeded`, `failed`, `expired` e `pending`), então a aplicação nunca depende dos nomes usados pela Junto Se Faz.

### 3. Criação do pagamento — `POST /api/orders`

1. O corpo é validado com Zod (itens, endereço e CEP). **O front nunca envia preço:** os preços são buscados no banco.
2. O back calcula subtotal, frete (pela faixa de CEP) e total, e grava **pedido + itens numa única transação** (`BEGIN`/`COMMIT`/`ROLLBACK`).
3. Depois do commit, chama `POST /charges` na Junto Se Faz com `method: "pix"`, `currency: "BRL"` e `reference: "order_<id>"`, que liga a cobrança ao pedido no painel do gateway.
4. Salva em `payments` o id da cobrança no gateway (`external_id`), o código Pix copia e cola e a validade (30 minutos).
5. Devolve ao front o `orderId`, os totais e o `pixCode`; o front gera o QR Code a partir desse código.

> A chamada ao gateway fica **fora da transação** de propósito, para a conexão com o banco não ficar presa esperando uma resposta de rede.

### 4. Consulta do pagamento — `GET /api/orders/:id`

- Retorna o pedido com o status do **último pagamento**: um pedido pode ter várias tentativas (1 pedido : N pagamentos).
- A consulta filtra pelo usuário, e um pedido de outra pessoa responde **404** (proteção contra IDOR).
- A página do pedido faz **polling** nessa rota a cada 3 segundos enquanto o pagamento está pendente.

### 5. Confirmação do pagamento — `POST /api/orders/:id/simulate-payment`

1. A sandbox da Junto Se Faz **não envia webhook**, então a aprovação é disparada por esta rota.
2. Antes de chamar o gateway, a API recusa com **404** se o pedido não for do usuário e com **400** se o pagamento já foi processado ou se o Pix venceu.
3. Chama `POST /charges/{external_id}/approve` no gateway.
4. Com a resposta, atualiza o pagamento e, se aprovado, o pedido para `paid`, **os dois na mesma transação**.
5. O polling do front recebe o novo status e a tela mostra "Pagamento confirmado".

### Limitações

- Sem webhook: a sandbox não oferece, por isso a confirmação é simulada.
- A validade de 30 minutos do Pix é definida pela aplicação, não lida da resposta do gateway.
- Se o gateway falhar depois que o pedido é gravado, o pedido fica sem pagamento; a melhoria prevista é uma rota para gerar um novo Pix.

## Principais funcionalidades

- Catálogo e detalhe dos produtos 3D
- Pedido com preço sempre vindo do banco
- Frete por região do Brasil com base no CEP, com simulação de frete antes de fechar a compra (`GET /api/shipping`)
  - Sul e Sudeste: `R$15,00`. Em compras a partir de `R$100,00` frete grátis
  - Norte e Nordeste: `R$30,00`.
  - Centro-oeste: `R$20,00`.
- Cobrança Pix, consulta do status e simulação de pagamento
- Validação de entrada com Zod e erros padronizados com a mensagem específica da validação (ex.: "CEP inválido") e 400 para JSON malformado (`{ "error": "mensagem"}`)
- Proteção contra IDOR: cada usuário só consulta os próprios pedidos (404 para pedidos de outros usuários)
- Histórico de pedidos do usuário, com o status de cada pagamento

### Documentação da API

| Método | Rota                                    | Descrição                      | Erros         |
| ------ | --------------------------------------- | ------------------------------ | ------------- |
| GET    | `/api/health`                           | Verifica API e banco           | 503           |
| GET    | `/api/products`                         | Lista produtos ativos          | —             |
| GET    | `/api/products/:id`                     | Detalhe do produto             | 400, 404      |
| GET    | `/api/shipping?zipCode=&subtotalCents=` | Estimativa de frete            | 400           |
| POST   | `/api/orders`                           | Cria pedido + cobrança Pix     | 400, 502      |
| GET    | `/api/orders/:id`                       | Pedido com status do pagamento | 400, 404      |
| POST   | `/api/orders/:id/simulate-payment`      | Aprova o Pix na sandbox        | 400, 404, 502 |
| GET    | `/api/orders `                          | Lista os pedidos do usuário    | —             |

### Decisões técnicas

- Camadas `routes → controller → service → repository`
- Transação (`BEGIN/COMMIT/ROLLBACK`) na criação do pedido e na confirmação do pagamento
- `AppError` + middleware central de erros; Zod vira 400
- `fakeAuth` temporário (usuário fixo) até existir login

### Diferenciais atendidos

- Docker Compose para o banco
- Documentação da API (tabela acima)
- Boas práticas de segurança: segredos fora do repositório, validação de entrada, preço só do banco, IDOR, headers de segurança com helmet, CORS restrito à URL do front e rate limit de 100 requisições por minuto por IP.
- Histórico de transações (página Meus pedidos)
- Deploy: front na Vercel, API e banco PostgreSQL no Render

## Melhorias futuras

Itens que ficaram de fora por causa do prazo, priorizando um fluxo completo e testado:

- **Login de verdade:** cadastro e login com senha em hash (`bcrypt`) e token JWT, substituindo o `fakeAuth`. A tabela `users` já existe e os pedidos já são filtrados por `user_id`, então a mudança fica concentrada em um middleware de autenticação e nas telas de login/cadastro.
- **Gerar novo Pix:** rota `POST /api/orders/:id/payments` para criar uma nova cobrança quando o Pix vencer ou falhar, com um botão na página do pedido. O banco já suporta várias tentativas por pedido (1 pedido : N pagamentos).
- **Status do Pix vencido no banco:** hoje o front identifica o Pix vencido pela data; o ideal é o back também marcar o pagamento como `expired`.
- **Webhook:** quando o gateway oferecer, confirmar o pagamento por webhook em vez da simulação, validando a assinatura e evitando processar o mesmo evento duas vezes.
- **Testes automatizados:** testes de integração das rotas (Vitest + Supertest) e testes unitários do cálculo de frete.

## Utilização de inteligência artificial

Usei IA durante todo o desenvolvimento, mas com uma regra definida por mim desde o primeiro dia: **a IA não escreve o código do projeto**. Ela lia os meus arquivos e auxiliava na solução de bugs e erros. As poucas exceções estão listadas abaixo, no item "Trechos gerados pela IA".

### Ferramentas utilizadas

- **Claude (Anthropic)**, usado por conversa em um projeto do Claude com acesso somente leitura às pastas `api/` e `web/` do meu computador.
- **GitHub Copilot**, usado só no primeiro dia de desenvolvimento, como sugestão de código no editor durante o setup inicial do back-end. Depois disso parei de usar, para manter a regra de escrever o código eu mesmo.

### Etapas do desenvolvimento em que foi utilizada

| Etapa          | Como a IA ajudou                                                                                                                                                                                                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planejamento   | Ideia e escopo da loja, roteiro dia a dia, leitura do enunciado e checagem dos requisitos obrigatórios.                                                                                                                                                                                                                                                               |
| Gateway        | Leitura e resumo da documentação da Junto Se Faz (endpoints, valor em reais, sandbox, simulação via `/approve`, mapeamento de status) e ajuda nos testes manuais da API deles pelo Postman. No início o plano era Stripe, que saiu das opções quando o enunciado foi atualizado. Foi utilizada nesse trecho pois nunca havia trabalhado com o Gateway da Junto Se Faz |
| Ambiente       | Debug da configuração Node + TypeScript em ESM (`nodenext`, extensão `.js` nos imports, `dotenv/config`), explicação e debug do Docker Compose, conflito com um Postgres local na porta 5432 (resolvido mapeando a 5433).                                                                                                                                             |
| Banco de dados | Revisão do MER que desenhei e do `001_create_tables.sql`.                                                                                                                                                                                                                                                                                                             |
| Back-end       | Revisão de cada arquivo que escrevi.                                                                                                                                                                                                                                                                                                                                  |
| Front-end      | Design system no Tailwind 4 (`@theme`, tokens de cor, sombra e animação), paleta de cores com contraste calculado, página do pedido com polling e QR Code.                                                                                                                                                                                                            |
| Debug          | Diagnóstico de erros pontuais e erros de ortografia, como a animação que não aparecia por causa do cache do Turbopack na pasta `.next`.                                                                                                                                                                                                                               |

### Funcionalidades ou trechos desenvolvidos com auxílio de IA

**Trechos gerados pela IA** (escritos por ela e copiados por mim, a meu pedido):

- `api/migrations/002_seed.sql`: os 8 produtos fictícios usados para popular o banco.
- `api/src/gateways/PaymentGateway.ts`: a interface do gateway (tipos de entrada e saída e os métodos `createPixCharge` e `simulatePayment`).
- `web/app/error.tsx`: a estrutura da página de erro, copiada para ganhar tempo.
- Seção "Explicação da integração com o gateway": escrevi a primeira versão dos itens 1 (Arquitetura) e 2 (Comunicação com a API). A IA reescreveu esses dois itens a partir do meu texto e redigiu os itens 3 a 5 e as Limitações com base no meu código. Revisei tudo e removi um diagrama que não sei desenvolver.
- Este texto da seção de IA, montado a partir do registro que fui fazendo durante o projeto.
- Setup inicial do back-end: sugestões de código do GitHub Copilot no editor, revisadas por mim (primeiro dia).
- `README.md` do repositório web, gerado parcialmente pela IA a partir das informações do projeto e revisado por mim.

**Escrito por mim com base em material de estudo da IA:**

- `JuntoSeFazGateway.ts`: a IA mostrou uma implementação de referência comentada linha a linha. Estudei e reescrevi a minha sozinho, e a revisão encontrou um bug silencioso na minha versão (`methood` digitado errado).

### Finalidade da utilização

- **Aprender** o que eu tinha pouca experiência: back-end com PostgreSQL, transações, Docker e integração com gateway.
- **Revisar** o meu código e achar bugs antes de testar, como `BEGIN` faltando na transação, SQL com erro de sintaxe e campo fora do `SELECT` que impedia a checagem do Pix expirado.
- **Ganhar tempo** em partes repetitivas ou fora do foco do desafio (seed, interface do gateway, página de erro).
- **Organizar** o trabalho dentro do prazo (roteiro e prioridades).

### Como o código foi revisado, validado e testado

- **Por mim:** todo o código, inclusive o que veio de sugestões do Copilot no primeiro dia, foi escrito ou lido e entendido por mim antes de entrar no projeto. Testei as rotas da API manualmente pelo Postman e o fluxo completo pelo navegador (catálogo, carrinho, checkout, pedido, simulação do pagamento e Pix expirado).
- **Pela IA, sem alterar meus arquivos:**
  - validou o `001_create_tables.sql`, o seed e a query com `LATERAL` rodando uma cópia num PostgreSQL 16 descartável;
  - rodou a API num ambiente descartável com um gateway falso (sem o meu token) e testou 10 cenários das rotas de pedido (criar, consultar, simular, repetir, 404, Pix vencido, produto inativo, id inválido);
  - rodou `tsc --noEmit` no front para checar os tipos;
  - calculou o contraste das cores da paleta (WCAG) por script.
- **Os trechos gerados pela IA** foram revisados por mim antes de copiar. No `error.tsx`, a revisão encontrou um problema na versão da própria IA: o botão "Tentar novamente" só chama `reset()` e não refaz a busca dos dados.
- **Sem testes automatizados:** por causa do prazo, optei por testes manuais.
