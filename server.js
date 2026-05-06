const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN;

const produtos = {
  azteca: {
    nome: "Estádio Azteca",
    preco: 203.99
  },

  att: {
    nome: "Troféu Oficial do Campeonato do Mundo™ da FIFA",
    preco: 174.84
  },

  mercedes: {
    nome: "Mercedes-Benz Stadium",
    preco: 219.99
  }
};

app.get("/", (req, res) => {
  res.json({
    status: "Servidor PIX rodando"
  });
});

app.post("/api/criar-pix", async (req, res) => {
  try {

    const produto = produtos[req.body.id];

    if (!produto) {
      return res.status(400).json({
        erro: "Produto inválido"
      });
    }

    const pagamento = await fetch(
      "https://api.mercadopago.com/v1/payments",
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
          "X-Idempotency-Key": Date.now().toString()
        },

        body: JSON.stringify({
          transaction_amount: Number(produto.preco),
          description: produto.nome,
          payment_method_id: "pix",

          payer: {
            email: "cliente@email.com",
            first_name: "Cliente",
            last_name: "Checkout"
          }
        })
      }
    );

    const data = await pagamento.json();

    console.log(data);

    if (!pagamento.ok) {
      return res.status(400).json({
        erro: "Erro Mercado Pago",
        detalhe: data
      });
    }

    return res.json({
      id: data.id,
      payment_id: data.id,
      transaction_id: data.id,
      status: data.status,

      qr_code:
        data.point_of_interaction?.transaction_data?.qr_code,

      copia_cola:
        data.point_of_interaction?.transaction_data?.qr_code,

      qr_code_base64:
        data.point_of_interaction?.transaction_data?.qr_code_base64
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      erro: "Erro interno",
      detalhe: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
