// =====================================================
// IMPORTADOR
// =====================================================
async function renderImportador() {

  tituloPagina.innerText =
    "📥 Importar Pendente";

  conteudo.innerHTML = `

    <div class="importador-box">

      <input
        type="file"
        id="arquivoInput"
        accept=".xlsx"
      >

      <button onclick="importarArquivo()">
        Importar XLSX
      </button>

    </div>

    <div id="resultadoImportacao"></div>
  `;
}


// =====================================================
// IMPORTAR ARQUIVO
// =====================================================
async function importarArquivo() {

  const input =
    document.getElementById("arquivoInput");

  const arquivo = input.files[0];

  if (!arquivo) {
    alert("Selecione um arquivo XLSX");
    return;
  }

  const btn =
    document.querySelector(".importador-box button");

  btn.disabled = true;
  btn.textContent = "Importando...";

  const resultado =
    document.getElementById("resultadoImportacao");

  resultado.innerHTML = `<p style="color:#6b7280">Lendo arquivo...</p>`;

  try {

    const dadosArquivo =
      await arquivo.arrayBuffer();

    const json =
      window.electronAPI.lerXLSX(dadosArquivo);

    if (!json || !json.length) {
      resultado.innerHTML = `<p style="color:#dc2626">⚠️ Arquivo vazio ou sem dados válidos.</p>`;
      return;
    }

    resultado.innerHTML = `<p style="color:#6b7280">Enviando ${json.length} linhas para a API...</p>`;

    const retorno = await apiPost({
      acao: "importarPendencia",
      linhas: json
    });

    resultado.innerHTML = `

      <div class="card-dashboard">

        <h2>✅ Importação concluída</h2>

        <span>${retorno.importadas}</span>

        <p>linhas importadas</p>

        <hr>

        <p>⛔ ${retorno.duplicadas} duplicadas ignoradas</p>

      </div>
    `;

  } catch (erro) {

    console.error(erro);

    resultado.innerHTML = `
      <p style="color:#dc2626">
        ⚠️ Erro ao importar: ${erro.message || "Verifique o arquivo e tente novamente."}
      </p>
    `;

  } finally {

    btn.disabled = false;
    btn.textContent = "Importar XLSX";
  }
}
