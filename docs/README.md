## API Reference

### Produto

#### GET /Clientes
- **Descrição**: Obtém uma lista de clientes
- **Response**: Array de clientes

#### POST /Clientes
- **Descrição**: Cria um novo produto
- **Body**: 
---
{
*nomeCliente*: "clienteExemplo",
"cpfCliente": 123.123.123-12
}
---
- **Response**:
---
{
    "message": "Cliente cadastrado com sucesso!"
}
---

### clientes 
## API

### clientes

### GET /clientes
-**Descrição**: lista de clientes
-**Responde**: Array

#### POST /clientes
-**Descrição**: Novo cliente
---

{
    "nomeCliente": "clienteUm"
    "cpfCliente": "12345678901"
}
---

-**response**:
---
{
    "message": "cadastro do cliente concluído!"
}