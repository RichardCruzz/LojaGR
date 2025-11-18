const { pedidoModel } = require("../models/pedidoModel");
const { clienteModel } = require("../models/clienteModel");
const { entregaModel } = require("../models/entregaModel"); // Importar o novo Model

const pedidoController = {

    // --------------------------------------------------------
    // LISTAR TODOS OS PEDIDOS (com informações de entrega, se disponíveis)
    // GET /pedidos
    // --------------------------------------------------------
    
    listarPedidos: async (req, res) => {
        try {
            // Assumindo que pedidoModel.buscarTodosComEntrega lista todos os pedidos 
            // e faz um JOIN com a tabela de entregas para trazer o valor final e status.
            const pedidos = await pedidoModel.buscarTodosComEntrega();

            res.status(200).json({
                message: "Lista de pedidos e entregas",
                total: pedidos.length,
                data: pedidos
            });
        } catch (error) {
            console.error("Erro ao listar pedidos:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao listar os pedidos!" });
        }
    },

    // --------------------------------------------------------
    // REGISTRAR NOVO PEDIDO E REALIZAR CÁLCULO AUTOMÁTICO
    // POST /pedidos
    // --------------------------------------------------------
    registrarPedido: async (req, res) => {
        try {
            const {
                idCliente,
                dataPedido,
                tipoEntrega, // normal ou urgente
                distanciaKm,
                pesoKg,
                valorBaseKm,
                valorBaseKg,
                // Status de pagamento e itens não são relevantes neste contexto
            } = req.body;

            // Validação de campos obrigatórios (adaptada para Logística)
            if (
                !idCliente ||
                !dataPedido ||
                !tipoEntrega ||
                !distanciaKm ||
                !pesoKg ||
                !valorBaseKm ||
                !valorBaseKg
            ) {
                return res.status(400).json({ erro: "Todos os campos obrigatórios do pedido são necessários (Cliente ID, Data, Tipo, Distância, Peso, Bases de KM/KG)." });
            }

            // Garante que o ID do cliente é válido (Mantendo a validação de 36 caracteres/UUID)
            if (idCliente.length !== 36) {
                return res.status(400).json({ erro: "ID do cliente inválido!" });
            }

            // 1. Verificação do Cliente
            const cliente = await clienteModel.buscarUm(idCliente);
            if (!cliente || cliente.length !== 1) {
                return res.status(404).json({ erro: "Cliente não encontrado!" });
            }

            // 2. Pré-processamento e Validação dos Dados
            const dist = parseFloat(distanciaKm);
            const peso = parseFloat(pesoKg);
            const baseKm = parseFloat(valorBaseKm);
            const baseKg = parseFloat(valorBaseKg);

            if (isNaN(dist) || isNaN(peso) || isNaN(baseKm) || isNaN(baseKg)) {
                return res.status(400).json({ erro: "Distância, peso e valores base devem ser numéricos." });
            }

            // 3. CÁLCULO DA ENTREGA (Regras de Negócio)

            const valorDistancia = dist * baseKm;
            const valorPeso = peso * baseKg;
            const valorBaseEntrega = valorDistancia + valorPeso;

            let acrescimo = 0.0;
            let desconto = 0.0;
            let taxaExtra = 0.0;

            // Acréscimo (Urgência: 20%)
            if (tipoEntrega.toLowerCase() === "urgente") {
                acrescimo = valorBaseEntrega * 0.20;
            }

            let valorProvisorio = valorBaseEntrega + acrescimo;

            // Desconto (Valor Alto: 10% se > R$500)
            if (valorProvisorio > 500.00) {
                desconto = valorProvisorio * 0.10;
            }

            let valorFinal = valorProvisorio - desconto;

            // Taxa Extra (Peso: R$ 15,00 se > 50 kg)
            if (peso > 50.0) {
                taxaExtra = 15.00;
            }

            // Valor Final (ajustado pela Taxa Extra)
            valorFinal = valorFinal + taxaExtra;

            // Arredonda para 2 casas decimais (para inserção no DB)
            const resultadoCalculado = {
                valorDistancia: parseFloat(valorDistancia.toFixed(2)),
                valorPeso: parseFloat(valorPeso.toFixed(2)),
                acrescimo: parseFloat(acrescimo.toFixed(2)),
                desconto: parseFloat(desconto.toFixed(2)),
                taxaExtra: parseFloat(taxaExtra.toFixed(2)),
                valorFinal: parseFloat(valorFinal.toFixed(2)),
                statusEntrega: 'calculado',
            };

            // 4. Inserção no Banco de Dados (Pedido e Entrega)

            // 4.1. Inserir o Pedido (assumindo que retorna o ID)
            const novoPedidoResult = await pedidoModel.inserirPedido({
                idCliente, dataPedido, tipoEntrega, distanciaKm: dist, pesoKg: peso,
                valorBaseKm: baseKm, valorBaseKg: baseKg
            });

            // Se você usa UUIDs, o ID já está no `idCliente`, mas para pedidos (ID auto-incremento):
            const idPedido = novoPedidoResult.insertId || novoPedidoResult.id_pedido;

            // 4.2. Inserir o Cálculo na tabela de Entregas (Relacionamento 1:1)
            await entregaModel.inserirEntrega({
                idPedido,
                ...resultadoCalculado
            });

            res.status(201).json({
                message: "Pedido e cálculo registrados com sucesso!",
                idPedido: idPedido,
                detalhesCalculo: resultadoCalculado
            });

        } catch (error) {
            console.error("Erro ao registrar pedido:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao registrar o pedido!" });
        }
    },

    // --------------------------------------------------------
    // ATUALIZAR STATUS DE ENTREGA (Adaptado do atualizarPedido original)
    // PUT /pedidos/:idPedido/status ou PUT /entregas/:idPedido
    // --------------------------------------------------------
    atualizarStatusEntrega: async (req, res) => {
        try {
            const { idPedido } = req.params;
            const { statusEntrega } = req.body; // Apenas o status é relevante

            if (idPedido.length !== 36) { // Mantendo sua validação de ID
                return res.status(400).json({ erro: "ID do pedido inválido" });
            }

            // Verifica se o status enviado é válido
            const statusValidos = ['em transito', 'entregue', 'cancelado'];
            if (!statusEntrega || !statusValidos.includes(statusEntrega.toLowerCase())) {
                return res.status(400).json({
                    erro: "Status de entrega inválido. Use: 'em transito', 'entregue' ou 'cancelado'."
                });
            }

            // 1. Verifica se o pedido existe (opcional, mas bom para 404)
            const pedido = await pedidoModel.buscarUm(idPedido);
            if (!pedido || pedido.length !== 1) {
                return res.status(404).json({ erro: "Pedido não encontrado!" });
            }

            // 2. Atualiza o status na tabela 'entregas'
            const result = await entregaModel.atualizarStatus(idPedido, statusEntrega);

            if (result.affectedRows === 0) {
                // Deve ser 404 se o pedido existir, mas a entrega não (impossível se o POST funcionar)
                return res.status(404).json({ erro: "Entrega não encontrada para este pedido." });
            }

            res.status(200).json({ mensagem: `Status do Pedido ${idPedido} atualizado para ${statusEntrega}.` });

        } catch (error) {
            console.error("Erro ao atualizar status de entrega:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao atualizar o status!" });
        }
    },

    // --------------------------------------------------------
    // DELETAR PEDIDO (Mantido da base original)
    // DELETE /pedidos/:idPedido
    // --------------------------------------------------------
    deletarPedido: async (req, res) => {
        try {
            const { idPedido } = req.params;

            if (idPedido.length !== 36) {
                return res.status(400).json({ erro: "ID do pedido inválido" });
            }

            const pedido = await pedidoModel.buscarUm(idPedido);

            if (!pedido || pedido.length !== 1) {
                return res.status(404).json({ erro: "Pedido não encontrado!" });
            }

            // A exclusão do pedido geralmente deve excluir a entrega via CASCADE no BD
            await pedidoModel.deletarPedido(idPedido);

            res.status(200).json({ mensagem: "Pedido deletado com sucesso!" });

        } catch (error) {
            console.error("Erro ao deletar pedido:", error);
            res.status(500).json({ erro: "Erro interno no servidor ao deletar o pedido!" });
        }
    }
}

module.exports = { pedidoController };