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
    document
      .getElementById(
        "inputBuscaOS"
      )
      .value
      .trim();

  if (!os) {

    alert("Digite uma OS");

    return;
  }

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getHistorico&os=${os}`
    );

  const json =
    await resposta.json();

  const container =
    document.getElementById(
      "resultadoHistorico"
    );

  if (!json.dados.length) {

    container.innerHTML = `
      <p>Nenhum histórico encontrado</p>
    `;

    return;
  }

  container.innerHTML = "";

  json.dados.forEach(log => {

    const item =
      document.createElement("div");

    item.className =
      "historico-item";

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
}