const { entregaModel } = require("../models/entregaModel");

const entregaController = {
    // --------------------------------------------------------
    // LISTAR TODAS AS ENTREGAS
    // GET /entregas
    // --------------------------------------------------------
    listarEntregas: async (req, res) => {
        try {
            // Este método precisará ser implementado no entregaModel.js
            const entregas = await entregaModel.buscarTodas();

            res.status(200).json({
                message: "Lista de todas as entregas com detalhes de cálculo",
                total: entregas.length, 
                data: entregas
            });
        } catch (error) {
            console.error("Erro ao listar entregas:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao listar as entregas." });
        }
    },

    // --------------------------------------------------------
    // ATUALIZAR STATUS DE ENTREGA
    // PUT /entregas/:idPedido
    // --------------------------------------------------------
    atualizarStatusEntrega: async (req, res) => {
        try {
            const { idPedido } = req.params; // Usamos o ID do Pedido para referência
            const { statusEntrega } = req.body;
            
            if (!idPedido || idPedido.length !== 36) {
                return res.status(400).json({ erro: "ID do pedido inválido ou ausente." });
            }

            // Validação do novo status
            const statusValidos = ['em transito', 'entregue', 'cancelado'];
            if (!statusEntrega || !statusValidos.includes(statusEntrega.toLowerCase())) {
                return res.status(400).json({
                    erro: "Status de entrega inválido. Use: 'em transito', 'entregue' ou 'cancelado'."
                });
            }

            // Chama a função do Model para atualizar
            const result = await entregaModel.atualizarStatus(idPedido, statusEntrega);

            if (result.affectedRows === 0) {
                return res.status(404).json({ erro: "Entrega não encontrada ou ID do Pedido incorreto." });
            }
            
            res.status(200).json({ 
                mensagem: `Status da entrega para o Pedido ${idPedido} atualizado para ${statusEntrega}.` 
            });

        } catch (error) {
            console.error("Erro ao atualizar status de entrega:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao atualizar o status." });
        }
    },
    
    // --------------------------------------------------------
    // BUSCAR DETALHES DE UMA ENTREGA (VIA ID DO PEDIDO)
    // GET /entregas/:idPedido
    // --------------------------------------------------------
    buscarEntregaPorPedido: async (req, res) => {
        try {
            const { idPedido } = req.params;

            if (idPedido.length !== 36) {
                return res.status(400).json({ erro: "ID do pedido inválido." });
            }
            
            // Este método precisará ser implementado no entregaModel.js
            const entrega = await entregaModel.buscarPorPedidoId(idPedido);

            if (!entrega || entrega.length === 0) {
                return res.status(404).json({ erro: "Detalhes da entrega não encontrados para este pedido." });
            }

            res.status(200).json({ 
                message: "Detalhes da entrega encontrados.",
                data: entrega[0]
            });
            
        } catch (error) {
            console.error("Erro ao buscar detalhes da entrega:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao buscar a entrega." });
        }
    }
};

module.exports = { entregaController };