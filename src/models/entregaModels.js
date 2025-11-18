const { pedidoModel } = require("../models/pedidoModel");
const { clienteModel } = require("../models/clienteModel");
const { produtoModel } = require("../models/produtoModel");
const pedidoController = {
    /**
     * Controlador que lista todos os pedidos do banco de dados.
     * 
     * @async
     * @function listarProdutos
     * @param {object} req - objeto da requisição (recebido do cliente HTTP)
     * @param {object} res - objeto da resposta (enviando ao cliente HTTP)
     * @returns {Promise<void>} Retorna uma resposta JSON com a lista de pedidos.
     * @throws Mostra no console e retorna o erro 500 se ocorrer falha ao buscar os pedidos.
     */
    listarPedidos: async (req, res) => {
        try {
            const pedidos = await pedidoModel.buscarTodos();

            res.status(200).json(pedidos);
        } catch (error) {
            console.error("Erro ao listar pedidos:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao listar o pedidos!" });
        }
    },

    criarPedido: async (req, res) => {
        try {

            const { idCliente, dataPedido, statusPagamento, itens } = req.body;

            if (idCliente == undefined || !dataPedido == undefined || !statusPagamento == undefined || itens.length < 1) {
                return res.status(400).json({ erro: "Campos obrigatóros não preenchidos!" });
            }

            if (idCliente.length != 36) {
                return res.status(400).json({ erro: "ID do cliente inválido!" });
            }

            const cliente = await clienteModel.buscarUm(idCliente);

            if (!cliente || cliente.length != 1) {
                return res.status(404).json({ erro: "Cliente não encontrado!" })
            }

            for (const item of itens) {
                const { idProduto, qtdItem } = item;

                if (idProduto == undefined || qtdItem == undefined) {
                    return res.status(400).json({ erro: "Campos obrigatóros não preenchidos!" });
                }

                if (idProduto.length != 36) {
                    return res.status(400).json({ erro: "id do produto inválido!" });
                }

                const produto = await produtoModel.buscarUm(idProduto);
                if (!produto || produto.length != 1) {
                    return res.status(400).json({ erro: "Produto não encontrado!" });
                }

            }

            await pedidoModel.inserirPedido(idCliente, dataPedido, statusPagamento, { itens });

            res.status(201).json({ message: "Pedido cadastrado com sucesso!" });

        } catch (error) {
            console.error("Erro ao cadastrar pedidos:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao cadastrar os pedidos!" });
        }
    },

    atualizarPedido: async (req, res) => {
        try {
            const { idPedido } = req.params;
            const { idCliente, dataPedido, statusPagamento } = req.body;

            if (idPedido.length != 36) {
                return res.status(400).json({ erro: "id do pedido inválido" });
            }

            const pedido = await pedidoModel.buscarUm(idPedido);

            if (!pedido || pedido.length !== 1) {
                return res.status(404).json({ erro: "Pedido não encontrado!" });
            }

            if (idCliente) {
                if (idCliente.length !== 36) {
                    return res.status(404).json({ erro: "id do cliente inválido!" });
                }

                const cliente = await clienteModel.buscarUm(idCliente);

                if (cliente || cliente.length !== 1) {
                    return res.status(404).json({ erro: "Cliente não encontrado!" });
                }

            }

            const pedidoAtual = pedido[0];

            const idClienteAtualizado = idCliente ?? pedidoAtual.idCliente;
            const dataPedidoAtualizado = dataPedido ?? pedidoAtual.dataPedido;
            const statusPagamentoAtualizado = statusPagamento ?? pedidoAtual.statusPagamento;

            await pedidoModel.atualizarPedido(idPedido, idClienteAtualizado, dataPedidoAtualizado, statusPagamentoAtualizado);

            res.status(200).json({ mensagem: "Pedido atualizado com sucesso!" });

        } catch (error) {
            console.error("Erro ao atualizar pedido:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao atualizar o pedido!" });
        }
    },

    deletarPedido: async (req, res) => {
        try {
            const { idPedido } = req.params;
           

            if (idPedido.length != 36) {
                return res.status(400).json({ erro: "id do pedido inválido" });
            }

            const pedido = await pedidoModel.buscarUm(idPedido);

            if (!pedido || pedido.length !== 1) {
                return res.status(404).json({ erro: "Pedido não encontrado!" });
            }

await pedidoModel.deletarPedido(idPedido);
res.status(200).json({ mensagem: "Peddo deletado com sucesso!!" });
        
        } catch (error) {
            console.error("Erro ao deletar pedido:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao deletar o pedido!" });
        }
    }

}

module.exports = { pedidoController };