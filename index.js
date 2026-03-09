const express = require('express');
const sequelize = require('./database');
const Order = require('./models/Order');
const Item = require('./models/Item');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Função para transformar os dados de entrada
function transformOrderData(inputData) {
  // Validação dos campos obrigatórios
  if (!inputData.numeroPedido) {
    throw new Error('Campo "numeroPedido" é obrigatório');
  }
  if (!inputData.valorTotal) {
    throw new Error('Campo "valorTotal" é obrigatório');
  }
  if (!inputData.dataCriacao) {
    throw new Error('Campo "dataCriacao" é obrigatório');
  }
  if (!inputData.itens || !Array.isArray(inputData.itens) || inputData.itens.length === 0) {
    throw new Error('Campo "itens" é obrigatório e deve conter ao menos um item');
  }

  // Remove o sufixo "-01" do numeroPedido
  const orderId = inputData.numeroPedido.replace(/-\d+$/, '');
  
  return {
    orderId,
    value: inputData.valorTotal,
    creationDate: inputData.dataCriacao,
    items: inputData.itens.map(item => ({
      productId: item.idItem,
      quantity: item.quantidadeItem,
      price: item.valorItem
    }))
  };
}

// POST /order - Criar um novo pedido
app.post('/order', async (req, res) => {
  try {
    // Validação básica do body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ 
        error: 'Corpo da requisição vazio',
        exemplo: {
          numeroPedido: "v10089015vdb-01",
          valorTotal: 150.50,
          dataCriacao: "2026-03-09T10:30:00Z",
          itens: [
            {
              idItem: "PROD001",
              quantidadeItem: 2,
              valorItem: 75.25
            }
          ]
        }
      });
    }

    const transformedData = transformOrderData(req.body);
    
    // Verifica se o pedido já existe
    const existingOrder = await Order.findByPk(transformedData.orderId);
    if (existingOrder) {
      return res.status(400).json({ 
        error: 'Pedido já existe',
        orderId: transformedData.orderId 
      });
    }

    // Cria o pedido
    const order = await Order.create({
      orderId: transformedData.orderId,
      value: transformedData.value,
      creationDate: transformedData.creationDate
    });

    // Cria os itens associados
    const items = await Promise.all(
      transformedData.items.map(item =>
        Item.create({
          ...item,
          orderId: order.orderId
        })
      )
    );

    res.status(201).json({
      message: 'Pedido criado com sucesso',
      order: {
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate,
        items
      }
    });
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ error: 'Erro ao criar pedido', details: error.message });
  }
});

// GET /order/:orderId - Buscar um pedido específico
app.get('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findByPk(orderId, {
      include: [{
        model: Item,
        attributes: ['id', 'productId', 'quantity', 'price']
      }]
    });

    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    res.json(order);
  } catch (error) {
    console.error('Erro ao buscar pedido:', error);
    res.status(500).json({ error: 'Erro ao buscar pedido', details: error.message });
  }
});

// GET /order/list - Listar todos os pedidos
app.get('/order/list', async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{
        model: Item,
        attributes: ['id', 'productId', 'quantity', 'price']
      }],
      order: [['creationDate', 'DESC']]
    });

    res.json({
      total: orders.length,
      orders
    });
  } catch (error) {
    console.error('Erro ao listar pedidos:', error);
    res.status(500).json({ error: 'Erro ao listar pedidos', details: error.message });
  }
});

// PUT /order/:orderId - Atualizar um pedido
app.put('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const transformedData = transformOrderData(req.body);

    // Atualiza o pedido
    await order.update({
      value: transformedData.value,
      creationDate: transformedData.creationDate
    });

    // Remove itens antigos e cria novos
    await Item.destroy({ where: { orderId } });
    
    const items = await Promise.all(
      transformedData.items.map(item =>
        Item.create({
          ...item,
          orderId
        })
      )
    );

    res.json({
      message: 'Pedido atualizado com sucesso',
      order: {
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate,
        items
      }
    });
  } catch (error) {
    console.error('Erro ao atualizar pedido:', error);
    res.status(500).json({ error: 'Erro ao atualizar pedido', details: error.message });
  }
});

// DELETE /order/:orderId - Remover um pedido
app.delete('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    // Remove o pedido (os itens são removidos automaticamente pelo CASCADE)
    await order.destroy();

    res.json({ 
      message: 'Pedido removido com sucesso',
      orderId 
    });
  } catch (error) {
    console.error('Erro ao remover pedido:', error);
    res.status(500).json({ error: 'Erro ao remover pedido', details: error.message });
  }
});

// Inicialização do servidor
async function startServer() {
  try {
    // Sincroniza os modelos com o banco de dados
    await sequelize.sync({ force: false });
    console.log('Banco de dados sincronizado');

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`API disponível em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();
