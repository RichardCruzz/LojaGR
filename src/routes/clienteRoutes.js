const express = require("express");
const router = express.Router();
const { clienteController } = require("../controllers/clienteController");

//------------------------------
// ROTAS DE CLIENTES
//------------------------------

// GET /clientes -> Lista todos os clientes
router.get("/clientes", clienteController.listarClientes);

// POST /clientes -> Criar um novo cliente
router.post("/clientes", clienteController.criarCliente);

// PUT /clientes/:idCliente -> Atualizar um cliente
router.put("/clientes/:idCliente", clienteController.atualizarCliente);

// DELETE /clientes/:idCliente -> Deletar um cliente
router.delete("/clientes/:idCliente", clienteController.deletarCliente);

module.exports = { clienteRoutes: router };