const express = require('express');
const usuarioController = require('./controllers/usuario');
const consumoController = require('./controllers/consumo');

const router = express.Router();

// Usuários
router.post('/usuarios', usuarioController.cadastrar);
router.get('/usuarios', usuarioController.listar);
router.get('/usuarios/:id', usuarioController.buscarPorId);
router.put('/usuarios/:id', usuarioController.atualizar);
router.delete('/usuarios/:id', usuarioController.excluir);

// Login
router.post('/login', usuarioController.login);

// Consumos
router.post('/consumos', consumoController.cadastrar);
router.get('/consumos', consumoController.listar);
router.get('/consumos/resumo/media', consumoController.mediaConsumo);
router.get('/consumos/:id', consumoController.buscarPorId);
router.put('/consumos/:id', consumoController.atualizar);
router.delete('/consumos/:id', consumoController.excluir);

module.exports = router;
