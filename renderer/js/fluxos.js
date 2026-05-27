let listaFornecedores = [];


// =====================================================
// CARREGAR FORNECEDORES
// =====================================================
async function carregarFornecedores() {

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getFornecedores`
    );

  const json =
    await resposta.json();

  listaFornecedores =
    json.dados || [];
}


// =====================================================
// RENDER FLUXOS
// =====================================================
async function renderFluxos() {

  tituloPagina.innerText =
    "📦 Fluxos Especiais";

  // =====================================
  // FORNECEDORES
  // =====================================

  await carregarFornecedores();

  // =====================================
  // FLUXOS
  // =====================================

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getFluxos`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <div
      style="
        display:flex;
        gap:10px;
        align-items:center;
        margin-bottom:15px;
      "
    >

      <select id="filtroFornecedor">

        <option value="">
          Todos fornecedores
        </option>

        ${listaFornecedores.map(f => `

          <option value="${f.nome}">
            ${f.nome}
          </option>

        `).join("")}

      </select>

      <button onclick="aplicarFiltroFornecedor()">
        🔍 Filtrar
      </button>

      <button onclick="copiarCobrancaFornecedor()">
        📋 Copiar cobrança WhatsApp
      </button>

    </div>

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

  window.todosFluxos =
    json.dados || [];

  renderTabelaFluxos(
    window.todosFluxos
  );
}


// =====================================================
// RENDER TABELA
// =====================================================
function renderTabelaFluxos(fluxos) {

  const tabela =
    document.getElementById(
      "tabelaFluxos"
    );

  tabela.innerHTML = "";

  fluxos.forEach(fluxo => {

    const tr =
      document.createElement("tr");

    tr.innerHTML = `

      <td>${fluxo.os}</td>

      <td>
        ${fluxo.endereco},
        ${fluxo.numero}
      </td>

      <td>

        <select
          onchange="
            alterarFornecedor(
              ${fluxo.linha},
              this.value
            )
          "
        >

          <option value="">
            Selecionar
          </option>

          ${listaFornecedores.map(f => `

            <option
              value="${f.nome}"
              ${f.nome === fluxo.fornecedor
                ? "selected"
                : ""
              }
            >
              ${f.nome}
            </option>

          `).join("")}

        </select>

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
// FILTRO FORNECEDOR
// =====================================================
function aplicarFiltroFornecedor() {

  const fornecedor =
    document
      .getElementById(
        "filtroFornecedor"
      )
      .value;

  if (!fornecedor) {

    renderTabelaFluxos(
      window.todosFluxos
    );

    return;
  }

  const filtrados =
    window.todosFluxos.filter(fluxo =>

      fluxo.fornecedor ===
      fornecedor
    );

  renderTabelaFluxos(
    filtrados
  );
}


// =====================================================
// COPIAR COBRANÇA
// =====================================================
function copiarCobrancaFornecedor() {

  const fornecedor =
    document
      .getElementById(
        "filtroFornecedor"
      )
      .value;

  if (!fornecedor) {

    alert(
      "Selecione um fornecedor"
    );

    return;
  }

  const fluxos =
    window.todosFluxos.filter(fluxo =>

      fluxo.fornecedor ===
      fornecedor
    );

  if (!fluxos.length) {

    alert(
      "Nenhum fluxo encontrado"
    );

    return;
  }

  let texto =

`Boa tarde.

Segue relação de materiais pendentes:

`;

  fluxos.forEach(fluxo => {

    texto +=

`• OS ${fluxo.os} - ${fluxo.endereco}, ${fluxo.numero} - ${fluxo.medida} - QTD ${fluxo.qtd}
`;
  });

  texto +=

`
Favor informar previsão de entrega.
`;

  navigator.clipboard.writeText(texto);

  alert(
    "Cobrança copiada"
  );
}


// =====================================================
// ALTERAR FORNECEDOR
// =====================================================
async function alterarFornecedor(
  linha,
  fornecedor
) {

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "alterarFornecedor",

        linha,

        fornecedor
      })
    });

  const json =
    await resposta.json();

  if (!json.sucesso) {

    alert(
      "Erro ao alterar fornecedor"
    );

    return;
  }

  renderFluxos();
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