const URL_GET =
  "https://script.google.com/macros/s/AKfycbyXdkf70T_dJFKaC35YC2FDC9IacRUZ_tnJjkMLVD0JkRfIdeg5yBRLHQ1Jw4wn_bN0/exec?acao=getFluxos";

const URL_POST =
  "https://script.google.com/macros/s/AKfycbyXdkf70T_dJFKaC35YC2FDC9IacRUZ_tnJjkMLVD0JkRfIdeg5yBRLHQ1Jw4wn_bN0/exec";

const tabela =
  document.getElementById("tabelaFluxos");

async function carregarFluxos() {

  const resposta = await fetch(URL_GET);

  const json = await resposta.json();

  tabela.innerHTML = "";

  json.dados.forEach(fluxo => {

    const tr = document.createElement("tr");

    tr.innerHTML = `

      <td>${fluxo.os}</td>

      <td>
        ${fluxo.endereco},
        ${fluxo.numero}
      </td>

      <td>${fluxo.medida || ""}</td>

      <td>${fluxo.qtd || ""}</td>

      <td>${fluxo.fornecedor || ""}</td>

      <td>${fluxo.statusFluxo}</td>

      <td>

        <button
          onclick="materialEntregue(${fluxo.linha})"
        >
          Material chegou
        </button>

      </td>
    `;

    tabela.appendChild(tr);
  });
}


async function materialEntregue(linha) {

  const resposta = await fetch(URL_POST, {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({

      acao: "materialEntregue",

      linha
    })
  });

  const json = await resposta.json();

  if (json.sucesso) {

    alert("Material atualizado");

    carregarFluxos();
  }
}

carregarFluxos();