const { clienteModel } = require("../models/clienteModel");

const clienteController = {
  //----------------------
  // LISTAR TODOS OS CLIENTES
  // GET /clientes
  //----------------------
  listarClientes: async (req, res) => {
    try {
      const clientes = await clienteModel.buscarTodos();

      if (!clientes || clientes.length === 0) {
        return res.status(404).json({ message: "Nenhum cliente encontrado." });
      }

      res.status(200).json(clientes);
    } catch (error) {
      console.error("Erro ao listar clientes:", error);
      res.status(500).json({ message: "Erro no servidor ao buscar clientes." });
    }
  },

  //----------------------
  // CRIAR UM CLIENTE NOVO
  // POST /clientes
  /*
    Exemplo JSON:
    {
      "nomeCliente": "Moacir",
      "cpfCliente": "23456544323"
    }
  */
  //----------------------
  criarCliente: async (req, res) => {
    try {
      const { nomeCliente, cpfCliente } = req.body;

      if (!nomeCliente || !cpfCliente) {
        return res.status(400).json({
          message: "Nome e CPF do cliente são obrigatórios.",
        });
      }

      // Verifica se já existe um cliente com o mesmo CPF
      const clienteExistente = await clienteModel.buscarPorCpf(cpfCliente);
      if (clienteExistente.length > 0) {
        return res
          .status(409)
          .json({ message: "CPF já cadastrado para outro cliente." });
      }

      // Insere o novo cliente
      await clienteModel.inserirCliente(nomeCliente, cpfCliente);

      res.status(201).json({
        message: "Cliente cadastrado com sucesso!",
        cliente: { nomeCliente, cpfCliente },
      });
    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      res.status(500).json({ message: "Erro no servidor ao cadastrar cliente." });
    }
  },

  //----------------------
  // ATUALIZAR UM CLIENTE
  // PUT /clientes/:idCliente
  /*
    Exemplo JSON:
    {
      "nomeCliente": "Novo nome",
      "cpfCliente": "12345678900"
    }
  */
  //----------------------
  atualizarCliente: async (req, res) => {
    try {
      const { idCliente } = req.params;
      const { nomeCliente, cpfCliente } = req.body;

      if (!idCliente) {
        return res.status(400).json({ erro: "ID do cliente é obrigatório!" });
      }

      const cliente = await clienteModel.buscarUm(idCliente);

      if (!cliente || cliente.length === 0) {
        return res.status(404).json({ erro: "Cliente não encontrado!" });
      }

      const clienteAtual = cliente[0];

      const nomeAtualizado = nomeCliente ?? clienteAtual.nomeCliente;
      const cpfAtualizado = cpfCliente ?? clienteAtual.cpfCliente;

      await clienteModel.atualizarCliente(idCliente, nomeAtualizado, cpfAtualizado);

      res.status(200).json({
        message: "Cliente atualizado com sucesso!",
        cliente: { idCliente, nomeCliente: nomeAtualizado, cpfCliente: cpfAtualizado },
      });
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      res
        .status(500)
        .json({ erro: "Erro no servidor ao atualizar cliente." });
    }
  },

  //----------------------
  // DELETAR UM CLIENTE
  // DELETE /clientes/:idCliente
  //----------------------
  deletarCliente: async (req, res) => {
    try {
      const { idCliente } = req.params;

      if (!idCliente) {
        return res.status(400).json({ erro: "ID do cliente é obrigatório!" });
      }

      const cliente = await clienteModel.buscarUm(idCliente);

      if (!cliente || cliente.length === 0) {
        return res.status(404).json({ erro: "Cliente não encontrado!" });
      }

      await clienteModel.deletarCliente(idCliente);

      res.status(200).json({ message: "Cliente deletado com sucesso!" });
    } catch (error) {
      console.error("Erro ao deletar cliente:", error);
      res
        .status(500)
        .json({ erro: "Erro no servidor ao deletar cliente." });
    }
  },
};

module.exports = { clienteController };