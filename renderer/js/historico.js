// =====================================================
// HISTÓRICO
// =====================================================
async function renderHistorico() {

  tituloPagina.innerText =
    "📜 Histórico Operacional";

  conteudo.innerHTML = `

    <div class="historico-topo">

      <input
        type="text"
        id="inputBuscaOS"
        placeholder="Digite a OS"
      >

      <button onclick="buscarHistorico()">
        Buscar
      </button>

    </div>

    <div id="resultadoHistorico"></div>
  `;
}

async function buscarHistorico() {

  const os =
    document.getElementById("inputBuscaOS").value.trim();

  if (!os) {
    alert("Digite uma OS");
    return;
  }

  const container =
    document.getElementById("resultadoHistorico");

  container.innerHTML = `<p style="color:#6b7280">Buscando...</p>`;

  try {

    const json = await apiGet("getHistorico", { os });

    if (!json.dados.length) {

      container.innerHTML = `
        <p>Nenhum histórico encontrado para a OS <strong>${os}</strong>.</p>
      `;
      return;
    }

    container.innerHTML = "";

    json.dados.forEach(log => {

      const item =
        document.createElement("div");

      item.className = "historico-item";

      item.innerHTML = `

        <div class="historico-data">
          ${log.data}
        </div>

        <div class="historico-acao">
          ${log.acao}
        </div>

        <div class="historico-fluxo">
          ${log.idFluxo || ""}
        </div>
      `;

      container.appendChild(item);
    });

  } catch (erro) {

    console.error(erro);
    container.innerHTML = `
      <p style="color:#dc2626">
        ⚠️ Falha ao buscar histórico. Verifique sua conexão.
      </p>
    `;
  }
}
