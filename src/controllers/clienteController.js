  const { clienteModel } = require("../models/clienteModel");

  const clienteController = {

    // --------------------------------------------------------
    // LISTAR TODOS OS CLIENTES
    // GET /clientes
    // --------------------------------------------------------

    listarClientes: async (req, res) => {
      try {
        const clientes = await clienteModel.buscarTodos();

        return res.status(200).json({
          message: "Lista de clientes",
          total: clientes.length, data: clientes,
        });

      } catch (error) {
        console.error("Erro ao listar clientes:", error);
        return res.status(500).json({
          error: "Erro interno ao buscar clientes.",
        });
      }
    },

    // --------------------------------------------------------
    // CADASTRAR CLIENTE
    // POST /clientes
    // --------------------------------------------------------

    criarCliente: async (req, res) => {
      try {
        const { nomeCompleto, cpf, telefone, email, logradouro,
          numero, bairro, cidade, estado, cep, } = req.body;

        if (!nomeCompleto || !cpf) {
          return res.status(400).json({
            error: "Nome completo e CPF são obrigatórios.",
          });
        }

        // verificar duplicidade de CPF
        const clienteExistente = await clienteModel.buscarPorCpf(cpf);

        if (clienteExistente && clienteExistente.length > 0) {
          return res.status(409).json({
            error: "Já existe um cliente cadastrado com este CPF.",
          });
        }

        // salvar no banco
        const novoCliente = await clienteModel.inserirCliente
          ({
            nomeCompleto, cpf, telefone, email,
            logradouro, numero, bairro, cidade, estado, cep,
          });

        return res.status(201).json({
          message: "Cliente cadastrado com sucesso!", cliente: novoCliente,
        });

      } catch (error) {
        console.error("Erro ao criar cliente:", error);
        return res.status(500).json({error: "Erro interno ao cadastrar cliente.",
        });
      }
    },

    // --------------------------------------------------------
    // ATUALIZAR CLIENTE
    // PUT /clientes/:idCliente
    // --------------------------------------------------------

    atualizarCliente: async (req, res) => {
      try {
        const {idCliente} = req.params;

        if (!idCliente) {
          return res.status(400).json({ error: "ID do cliente é obrigatório." });
        }

        const cliente = await clienteModel.buscarUm(idCliente);

        if (!cliente || cliente.length === 0) {
          return res.status(404).json({
            error: "Cliente não encontrado.",
          });
        }

        const clienteAtual = cliente[0];

        // pega somente os dados enviados
        const dadosAtualizados = {
          nomeCompleto: req.body.nomeCompleto ?? clienteAtual.nomeCompleto,
          cpf: req.body.cpf ?? clienteAtual.cpf,
          telefone: req.body.telefone ?? clienteAtual.telefone,
          email: req.body.email ?? clienteAtual.email,
          logradouro: req.body.logradouro ?? clienteAtual.logradouro,
          numero: req.body.numero ?? clienteAtual.numero,
          bairro: req.body.bairro ?? clienteAtual.bairro,
          cidade: req.body.cidade ?? clienteAtual.cidade,
          estado: req.body.estado ?? clienteAtual.estado,
          cep: req.body.cep ?? clienteAtual.cep,
        };

        await clienteModel.atualizarCliente(idCliente, dadosAtualizados);

        return res.status(200).json({
          message: "Cliente atualizado com sucesso!",
          cliente: { idCliente, ...dadosAtualizados },
        });

      } catch (error) {
        console.error("Erro ao atualizar cliente:", error);
        return res.status(500).json({
          error: "Erro interno ao atualizar cliente.",
        });
      }
    },

    // --------------------------------------------------------
    // DELETAR CLIENTE
    // DELETE /clientes/:idCliente
    // --------------------------------------------------------
    deletarCliente: async (req, res) => {
      try {
        const { idCliente } = req.params;

        if (!idCliente) {
          return res.status(400).json({ error: "ID do cliente é obrigatório." });
        }

        const cliente = await clienteModel.buscarUm(idCliente);

        if (!cliente || cliente.length === 0) {
          return res.status(404).json({
            error: "Cliente não encontrado.",
          });
        }

        await clienteModel.deletarCliente(idCliente);

        return res.status(200).json({
          message: "Cliente removido com sucesso.",
        });

      } catch (error) {
        console.error("Erro ao deletar cliente:", error);
        return res.status(500).json({
          error: "Erro interno ao deletar cliente.",
        });
      }
    },
  };

  module.exports = { clienteController };