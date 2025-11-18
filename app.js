const express = require("express");
const app = express();
const { clienteRoutes } = require("./src/routes/clientesRoutes");
const {produtosRoutes} = require("./src/routes/produtoRoutes");
const { entregaRoutes } = require("./src/routes/entregaRoutes");

const PORT = 8081;

app.use(express.json());


app.use("/", clienteRoutes);
app.use("/", produtosRoutes);
app.use("/", entregaRoutes);

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
