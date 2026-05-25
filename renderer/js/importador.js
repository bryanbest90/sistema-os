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
    document.getElementById(
      "arquivoInput"
    );

  const arquivo =
    input.files[0];

  if (!arquivo) {

    alert(
      "Selecione um arquivo"
    );

    return;
  }

  try {

    // =========================================
    // LÊ O XLSX
    // =========================================

    const dadosArquivo =
      await arquivo.arrayBuffer();

    const json =
      window.electronAPI
        .lerXLSX(dadosArquivo);

    // =========================================
    // ENVIA PARA API
    // =========================================

    const resposta =
      await fetch(URL_BASE, {

        method: "POST",

        headers: {
          "Content-Type":
            "application/json"
        },

        body: JSON.stringify({

          acao:
            "importarPendencia",

          linhas: json
        })
      });

    const retorno =
      await resposta.json();

    // =========================================
    // RESULTADO
    // =========================================

    document
      .getElementById(
        "resultadoImportacao"
      )
      .innerHTML = `

        <div class="card-dashboard">

          <h2>
            ✅ Importação concluída
          </h2>

          <span>
            ${retorno.importadas}
          </span>

          <p>
            linhas importadas
          </p>

          <hr>

          <p>
            ⛔ ${retorno.duplicadas}
            duplicadas ignoradas
          </p>

        </div>
      `;

  } catch (erro) {

    console.error(erro);

    alert(
      "Erro ao importar XLSX"
    );
  }
}