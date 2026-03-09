# Order API - Sistema de Gestão de Pedidos

API REST desenvolvida em Node.js com Express e SQLite para gerenciamento de pedidos.

## Instalação

```bash
npm install
```

## Executar

```bash
npm start
```

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

## Endpoints

### 1. POST /order
Cria um novo pedido com transformação de dados.

**Exemplo de requisição:**
```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 150.50,
  "dataCriacao": "2026-03-09T10:30:00Z",
  "itens": [
    {
      "idItem": "PROD001",
      "quantidadeItem": 2,
      "valorItem": 75.25
    },
    {
      "idItem": "PROD002",
      "quantidadeItem": 1,
      "valorItem": 75.25
    }
  ]
}
```

**Resposta (201):**
```json
{
  "message": "Pedido criado com sucesso",
  "order": {
    "orderId": "v10089015vdb",
    "value": "150.50",
    "creationDate": "2026-03-09T10:30:00.000Z",
    "items": [...]
  }
}
```

### 2. GET /order/:orderId
Busca um pedido específico pelo ID.

**Exemplo:** `GET /order/v10089015vdb`

### 3. GET /order/list
Lista todos os pedidos cadastrados.

### 4. PUT /order/:orderId
Atualiza um pedido existente.

### 5. DELETE /order/:orderId
Remove um pedido e seus itens associados.

## Estrutura do Banco de Dados

### Tabela Orders
- orderId (PK, STRING)
- value (DECIMAL)
- creationDate (DATE)

### Tabela Items
- id (PK, INTEGER, AUTO_INCREMENT)
- productId (STRING)
- quantity (INTEGER)
- price (DECIMAL)
- orderId (FK -> Orders.orderId)

## Regras de Transformação

- `numeroPedido` (ex: v10089015vdb-01) → `orderId` (ex: v10089015vdb) - remove sufixo "-01"
- `valorTotal` → `value`
- `dataCriacao` → `creationDate`
- `idItem` → `productId`
- `quantidadeItem` → `quantity`
- `valorItem` → `price`
