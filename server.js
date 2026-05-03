
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN;

const produtos = {
  "azteca": {
    "nome": "Estádio Azteca",
    "preco": 203.99
  },
  "att": {
    "nome": "AT&T Stadium",
    "preco": 174.84
  },
  "mercedes": {
    "nome": "Mercedes-Benz Stadium",
    "preco": 174.84
  }
};

app.post("/api/criar-pix", async (req, res) => {
  const produto = produtos[req.body.id];
  if (!produto) return res.status(400).json({erro:"Produto inválido"});

  const pagamento = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      transaction_amount: produto.preco,
      description: produto.nome,
      payment_method_id: "pix",
      payer: {
        email: "cliente@email.com"
      }
    })
  });

  const data = await pagamento.json();
  res.json({
  id: data.id,
  payment_id: data.id,
  transaction_id: data.id,
  status: data.status,
  qr_code: data.point_of_interaction.transaction_data.qr_code,
  copia_cola: data.point_of_interaction.transaction_data.qr_code,
  qr_code_base64: data.point_of_interaction.transaction_data.qr_code_base64
});

app.listen(PORT, () => console.log("Servidor rodando na porta " + PORT));
