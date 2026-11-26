require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./src/db');
const routes = require('./src/routes');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({
    mensagem: 'API Gestão de Consumo de Energia',
    status: 'online'
  });
});

app.use(routes);

app.use((req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
});

async function iniciarServidor() {
  try {
    const conexao = await db.getConnection();
    await conexao.ping();
    conexao.release();

    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
      console.log('Conexão com MariaDB realizada com sucesso.');
    });
  } catch (erro) {
    console.error('Não foi possível conectar ao MariaDB:', erro.message);
    process.exit(1);
  }
}

iniciarServidor();
