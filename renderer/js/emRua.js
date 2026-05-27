async function renderEmRua() {

  tituloPagina.innerText =
    "🚚 Em Rua";

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getEmRua`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <table>

      <thead>

        <tr>
          <th>Equipe</th>
          <th>OS</th>
          <th>Endereço</th>
          <th>Bairro</th>
          <th>Ação</th>
        </tr>

      </thead>

      <tbody id="tabelaEmRua"></tbody>

    </table>
  `;

  const tabela =
    document.getElementById(
      "tabelaEmRua"
    );

  json.dados.forEach(os => {

    const tr =
      document.createElement("tr");

    tr.innerHTML = `

      <td>${os.equipe}</td>

      <td>${os.os}</td>

      <td>
        ${os.endereco},
        ${os.numero}
      </td>

      <td>${os.bairro}</td>

      <td>

        <button
          onclick="
            executarOS(
              ${os.linha}
            )
          "
        >
          ✅ Executado
        </button>

        <button
          onclick="
            naoExecutada(
              ${os.linha}
            )
          "
        >
          ❌ Não executada
        </button>

        <button
          onclick='
            abrirModalMuseu(
              ${JSON.stringify(os)}
            )
          '
        >
          📦 Solicitar Museu
        </button>

      </td>
    `;

    tabela.appendChild(tr);
  });
}


// =====================================================
// EXECUTAR OS
// =====================================================
async function executarOS(linha) {

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "executarOS",

        linha
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    alert(
      "OS executada"
    );

    renderEmRua();
  }
}


// =====================================================
// NÃO EXECUTADA
// =====================================================
async function naoExecutada(linha) {

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "naoExecutada",

        linha
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    alert(
      "OS devolvida ao planejamento"
    );

    renderEmRua();
  }
}

// =====================================================
// SOLICITAR MUSEU
// =====================================================
// =====================================================
// CONFIRMAR SOLICITAÇÃO MUSEU
// =====================================================
async function confirmarSolicitacaoMuseu(
  linha
) {

  const medida =
    document
      .getElementById(
        "medidaMuseu"
      )
      .value;

  const qtd =
    document
      .getElementById(
        "qtdMuseu"
      )
      .value;

  const fornecedor =
    document
      .getElementById(
        "fornecedorMuseu"
      )
      .value;

  const inputFoto =
    document
      .getElementById(
        "fotoMuseu"
      );

  let fotoBase64 = "";
  let nomeArquivo = "";

  // =====================================
  // FOTO
  // =====================================

  if (
    inputFoto.files &&
    inputFoto.files[0]
  ) {

    const arquivo =
      inputFoto.files[0];

    nomeArquivo =
      arquivo.name;

    fotoBase64 =
      await converterArquivoBase64(
        arquivo
      );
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
          "solicitarMuseu",

        linha,

        medida,

        qtd,

        fornecedor,

        fotoBase64,

        nomeArquivo
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    document
      .getElementById(
        "modalMuseu"
      )
      .remove();

    alert(
      "Fluxo criado"
    );

    renderEmRua();

  } else {

    alert(
      json.erro || "Erro"
    );
  }
}

// =====================================================
// MODAL SOLICITAR MUSEU
// =====================================================
function abrirModalMuseu(os) {

  const modal =
    document.createElement("div");

  modal.id =
    "modalMuseu";

  modal.innerHTML = `

    <div
      style="
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.5);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:9999;
      "
    >

      <div
        style="
          background:#fff;
          padding:20px;
          border-radius:10px;
          width:500px;
          display:flex;
          flex-direction:column;
          gap:10px;
        "
      >

        <h2>
          📦 Solicitar Museu
        </h2>

        <input
          value="OS: ${os.os}"
          disabled
        >

        <input
          value="Endereço: ${os.endereco}"
          disabled
        >

        <input
          value="Número: ${os.numero}"
          disabled
        >

        <input
          value="Bairro: ${os.bairro}"
          disabled
        >

        <label>
          Medida
        </label>

        <input id="medidaMuseu">

        <label>
          Quantidade
        </label>

        <input id="qtdMuseu">

        <label>
          Fornecedor
        </label>

        <input id="fornecedorMuseu">

        <label>
          Foto
        </label>

        <input
          type="file"
          id="fotoMuseu"
        >

        <div
          style="
            display:flex;
            justify-content:flex-end;
            gap:10px;
            margin-top:10px;
          "
        >

          <button
            onclick="
              document
                .getElementById(
                  'modalMuseu'
                )
                .remove()
            "
          >
            Cancelar
          </button>

          <button
            onclick="
              confirmarSolicitacaoMuseu(
                ${os.linha}
              )
            "
          >
            Salvar
          </button>

        </div>

      </div>

    </div>
  `;

  document.body.appendChild(
    modal
  );
}

// =====================================================
// CONVERTER BASE64
// =====================================================
function converterArquivoBase64(
  arquivo
) {

  return new Promise((resolve) => {

    const reader =
      new FileReader();

    reader.onload = () => {

      const resultado =
        reader.result
          .split(",")[1];

      resolve(resultado);
    };

    reader.readAsDataURL(
      arquivo
    );
  });
}