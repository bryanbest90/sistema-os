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
          onclick="
            solicitarMuseu(
              ${os.linha}
            )
          "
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
async function solicitarMuseu(linha) {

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

        linha
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    alert(
      "Fluxo criado"
    );

    renderEmRua();
  }
}