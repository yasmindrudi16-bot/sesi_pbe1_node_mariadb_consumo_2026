# Gestão de Consumo de Energia

## Descrição
API REST desenvolvida com Node.js, Express e MariaDB para gerenciar usuários e registros de consumo de energia elétrica. O projeto oferece cadastro, consulta, atualização e exclusão de usuários e consumos, autenticação por login e um resumo com média e total de consumo em kWh.

## Diagrama de Classes
O diagrama está em `docs/diagrama_classes.png`. O arquivo editável `docs/diagrama_classes.drawio` também está disponível para abrir no [draw.io](https://app.diagrams.net/).

![Diagrama de Classes](docs/diagrama_classes.png)

## Tecnologias
- Node.js
- Express
- MariaDB
- mysql2 (conexão com o banco)
- Insomnia ou Postman (testes)
- draw.io (diagrama)

## Estrutura de pastas
```text
backend_energia/
├── db/
│   └── script.sql
├── docs/
│   ├── diagrama_classes.png
│   └── diagrama_classes.drawio
├── src/
│   ├── controllers/
│   │   ├── consumo.js
│   │   └── usuario.js
│   ├── db.js
│   └── routes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Como configurar e executar

1. Instale Node.js e MariaDB (ou MySQL compatível).
2. Abra o terminal na pasta do projeto.
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Crie o banco e as tabelas. No HeidiSQL, DBeaver ou terminal MariaDB, execute todo o conteúdo de `db/script.sql`.
   **Atenção:** o script começa com `DROP DATABASE`; isso apaga e recria o banco `gestao_consumo`.
5. Copie `.env.example` para `.env` e ajuste usuário, senha, host e porta do seu MariaDB.
6. Inicie a API:
   ```bash
   npm run dev
   ```
7. Acesse `http://localhost:3000`. A resposta deve indicar que a API está online.

## Rotas da API

Todas as rotas recebem e retornam JSON.

### Usuários — RF001

| Método | Rota | Descrição |
|---|---|---|
| POST | `/usuarios` | Cadastrar usuário |
| GET | `/usuarios` | Listar usuários |
| GET | `/usuarios/:id` | Buscar usuário por ID |
| PUT | `/usuarios/:id` | Atualizar usuário |
| DELETE | `/usuarios/:id` | Excluir usuário |

Exemplo de cadastro (`POST /usuarios`):
```json
{
  "nome": "Maria Silva",
  "email": "maria@email.com",
  "senha": "senha123"
}
```

### Login — RF002

| Método | Rota | Descrição |
|---|---|---|
| POST | `/login` | Validar e-mail e senha |

Exemplo (`POST /login`):
```json
{
  "email": "jacinto@email.com",
  "senha": "senha123"
}
```

### Consumo — RF003

| Método | Rota | Descrição |
|---|---|---|
| POST | `/consumos` | Cadastrar consumo |
| GET | `/consumos` | Listar consumos |
| GET | `/consumos/:id` | Buscar consumo por ID |
| PUT | `/consumos/:id` | Atualizar consumo |
| DELETE | `/consumos/:id` | Excluir consumo |

Exemplo de cadastro (`POST /consumos`):
```json
{
  "usuarioId": 1,
  "local": "Sala de aula do 1 ano B",
  "equipamento": "Ar condicionado",
  "consumoKwh": 185.4,
  "mesReferencia": "2026-09",
  "status": "Elevado"
}
```

Valores aceitos para `status`: `Baixo`, `Normal` ou `Elevado`.

### Resumo — RF004

| Método | Rota | Descrição |
|---|---|---|
| GET | `/consumos/resumo/media` | Retorna quantidade de registros, média e total em kWh |

A média é calculada com `AVG(consumoKwh)` considerando todos os registros cadastrados.

## Passo a passo para testar no Insomnia ou Postman

1. Inicie o MariaDB e execute `db/script.sql`.
2. Inicie o servidor com `npm run dev`.
3. Crie uma requisição no Insomnia/Postman e informe `http://localhost:3000` como endereço-base.
4. Para testar o login dos dados de exemplo, envie `POST /login` com `jacinto@email.com` e `senha123`.
5. Teste `GET /usuarios` e `GET /consumos`.
6. Teste o cadastro de usuário e consumo usando os exemplos JSON acima.
7. Teste atualização com `PUT /usuarios/1` ou `PUT /consumos/1`, enviando somente os campos que deseja alterar.
8. Teste a exclusão com `DELETE /consumos/1`. Excluir um usuário que possua consumos vinculados retorna erro 409, preservando a integridade referencial.
9. Consulte `GET /consumos/resumo/media` para conferir a média de consumo.

### Prints dos testes
Insira nesta seção as capturas de tela reais feitas no Insomnia ou Postman após executar as requisições. Salve as imagens, por exemplo, em `docs/prints/` e adicione-as aqui:

```markdown
![Teste de login](docs/prints/login.png)
![Listagem de consumos](docs/prints/listar-consumos.png)
![Média de consumo](docs/prints/media-consumo.png)
```

**Observação:** os prints precisam ser feitos no seu computador após executar a API; não foram incluídas capturas fictícias.

## Observação sobre senhas
O script fornecido na atividade utiliza a função `PASSWORD()` do MariaDB, por isso o cadastro e o login deste projeto usam a mesma função para manter compatibilidade com os dados de exemplo. `PASSWORD()` não é indicado para aplicações reais. Em um sistema de produção, utilize uma biblioteca de hash apropriada, como `bcrypt`, e nunca armazene senhas com mecanismos obsoletos ou reversíveis.

## GitHub
Crie o repositório `sesi_pbe1_node_mariadb_consumo_2026` e envie o conteúdo desta pasta. O diretório `node_modules` e o arquivo `.env` não devem ser enviados, pois estão listados no `.gitignore`.
