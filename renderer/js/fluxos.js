let listaFornecedores = [];


// =====================================================
// CARREGAR FORNECEDORES
// =====================================================
async function carregarFornecedores() {

  const json = await apiGet("getFornecedores");

  listaFornecedores = json.dados || [];
}


// =====================================================
// RENDER FLUXOS
// =====================================================
async function renderFluxos() {

  tituloPagina.innerText =
    "📦 Fluxos Especiais";

  mostrarLoading();

  try {

    const [, json] = await Promise.all([
      carregarFornecedores(),
      apiGet("getFluxos")
    ]);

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
            <option value="${f.nome}">${f.nome}</option>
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

    window.todosFluxos = json.dados || [];

    renderTabelaFluxos(window.todosFluxos);

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar os fluxos.");
  }
}


// =====================================================
// RENDER TABELA
// =====================================================
function renderTabelaFluxos(fluxos) {

  const tabela =
    document.getElementById("tabelaFluxos");

  tabela.innerHTML = "";

  if (!fluxos.length) {
    tabela.innerHTML = `
      <tr>
        <td colspan="9" style="text-align:center;color:#6b7280;padding:30px">
          Nenhum fluxo encontrado
        </td>
      </tr>
    `;
    return;
  }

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
          onchange="alterarFornecedor(${fluxo.linha}, this.value)"
        >

          <option value="">Selecionar</option>

          ${listaFornecedores.map(f => `
            <option
              value="${f.nome}"
              ${f.nome === fluxo.fornecedor ? "selected" : ""}
            >
              ${f.nome}
            </option>
          `).join("")}

        </select>

      </td>

      <td>${fluxo.medida || ""}</td>

      <td>${fluxo.qtd || ""}</td>

      <td>${fluxo.idFluxo || ""}</td>

      <td>${fluxo.tipoFluxo || ""}</td>

      <td>${fluxo.statusFluxo}</td>

      <td>

        ${fluxo.statusFluxo === "MATERIAL ENTREGUE"

          ? `
            <button
              onclick="vincularNovaOS(${fluxo.linha})"
            >
              🔗 Vincular nova OS
            </button>
          `

          : `
            <button
              onclick="materialEntregue(${fluxo.linha})"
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
    document.getElementById("filtroFornecedor").value;

  if (!fornecedor) {
    renderTabelaFluxos(window.todosFluxos);
    return;
  }

  const filtrados =
    window.todosFluxos.filter(fluxo =>
      fluxo.fornecedor === fornecedor
    );

  renderTabelaFluxos(filtrados);
}


// =====================================================
// COPIAR COBRANÇA
// =====================================================
function copiarCobrancaFornecedor() {

  const fornecedor =
    document.getElementById("filtroFornecedor").value;

  if (!fornecedor) {
    alert("Selecione um fornecedor");
    return;
  }

  const fluxos =
    window.todosFluxos.filter(fluxo =>
      fluxo.fornecedor === fornecedor
    );

  if (!fluxos.length) {
    alert("Nenhum fluxo encontrado para este fornecedor");
    return;
  }

  let texto =
`Boa tarde.

Segue relação de materiais pendentes:

`;

  fluxos.forEach(fluxo => {
    texto +=
`• OS ${fluxo.os} - ${fluxo.endereco}, ${fluxo.numero} - ${fluxo.medida} - QTD ${fluxo.qtd}\n`;
  });

  texto +=
`
Favor informar previsão de entrega.
`;

  navigator.clipboard.writeText(texto)
    .then(() => alert("Cobrança copiada!"))
    .catch(() => alert("Não foi possível copiar. Verifique as permissões do app."));
}


// =====================================================
// ALTERAR FORNECEDOR
// =====================================================
async function alterarFornecedor(linha, fornecedor) {

  if (!fornecedor) return;

  try {

    const json = await apiPost({
      acao: "alterarFornecedor",
      linha,
      fornecedor
    });

    if (!json.sucesso) {
      alert(json.erro || "Erro ao alterar fornecedor");
      renderFluxos();
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
    renderFluxos();
  }
}


// =====================================================
// MATERIAL ENTREGUE
// =====================================================
async function materialEntregue(linha) {

  try {

    const json = await apiPost({
      acao: "materialEntregue",
      linha
    });

    if (json.sucesso) {
      alert("Material atualizado!");
      renderFluxos();
    } else {
      alert(json.erro || "Erro ao atualizar material");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}


// =====================================================
// CONFIRMAR NOVA OS (usa linhaFluxoAtual de modal.js)
// =====================================================
async function confirmarNovaOS() {

  const novaOS =
    document.getElementById("inputNovaOS").value.trim();

  if (!novaOS) {
    alert("Digite a nova OS");
    return;
  }

  if (linhaFluxoAtual === null) {
    alert("Nenhum fluxo selecionado");
    fecharModal();
    return;
  }

  try {

    const json = await apiPost({
      acao: "vincularNovaOS",
      linhaOriginal: linhaFluxoAtual,
      novaOS
    });

    if (json.sucesso) {
      fecharModal();
      alert("Fluxo vinculado com sucesso!");
      renderFluxos();
    } else {
      alert(json.erro || "Erro ao vincular OS");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}
