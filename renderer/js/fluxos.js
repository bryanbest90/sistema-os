async function renderFluxos() {

  tituloPagina.innerText =
    "📦 Fluxos Especiais";

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getFluxos`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <table>

      <thead>

        <tr>
          <th>OS</th>
          <th>Endereço</th>
          <th>Fornecedor</th>
          <th>Medida</th>
          <th>Qtd</th>
          <th>ID Fluxo</th>
          <th>Tipo</th>
          <th>Status</th>
          <th>Ação</th>
        </tr>

      </thead>

      <tbody id="tabelaFluxos"></tbody>

    </table>
  `;

  const tabela =
    document.getElementById(
      "tabelaFluxos"
    );

  json.dados.forEach(fluxo => {

    const tr =
      document.createElement("tr");

    tr.innerHTML = `

      <td>${fluxo.os}</td>

      <td>
        ${fluxo.endereco},
        ${fluxo.numero}
      </td>

      <td>
        ${fluxo.fornecedor || ""}
      </td>

      <td>
        ${fluxo.medida || ""}
      </td>

      <td>
        ${fluxo.qtd || ""}
      </td>

      <td>
        ${fluxo.idFluxo || ""}
      </td>

      <td>
        ${fluxo.tipoFluxo || ""}
      </td>

      <td>
        ${fluxo.statusFluxo}
      </td>

      <td>

        ${fluxo.statusFluxo === "MATERIAL ENTREGUE"

          ? `

            <button
              onclick="
                vincularNovaOS(
                  ${fluxo.linha}
                )
              "
            >
              🔗 Vincular nova OS
            </button>

          `

          : `

            <button
              onclick="
                materialEntregue(
                  ${fluxo.linha}
                )
              "
            >
              📦 Material chegou
            </button>

          `
        }

      </td>
    `;

    tabela.appendChild(tr);
  });
}


// =====================================================
// MATERIAL ENTREGUE
// =====================================================
async function materialEntregue(linha) {

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "materialEntregue",

        linha
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    alert(
      "Material atualizado"
    );

    renderFluxos();
  }
}


// =====================================================
// CONFIRMAR NOVA OS
// =====================================================
async function confirmarNovaOS() {

  const novaOS =
    document
      .getElementById(
        "inputNovaOS"
      )
      .value
      .trim();

  if (!novaOS) {

    alert(
      "Digite a nova OS"
    );

    return;
  }

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "vincularNovaOS",

        linhaOriginal:
          linhaFluxoAtual,

        novaOS
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    fecharModal();

    alert(
      "Fluxo vinculado com sucesso"
    );

    renderFluxos();

  } else {

    alert(json.erro);
  }
}