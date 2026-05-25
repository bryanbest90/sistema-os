async function renderCadastroFornecedor() {

  tituloPagina.innerText =
    "🏭 Cadastro de Fornecedores";

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getFornecedores`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <div class="cadastro-topo">

      <input
        type="text"
        id="inputFornecedor"
        placeholder="Nome do fornecedor"
      >

      <button onclick="salvarFornecedor()">
        Salvar
      </button>

    </div>

    <table>

      <thead>
        <tr>
          <th>Nome</th>
        </tr>
      </thead>

      <tbody id="tabelaFornecedores"></tbody>

    </table>
  `;

  const tabela =
    document.getElementById(
      "tabelaFornecedores"
    );

  json.dados.forEach(fornecedor => {

    const tr =
      document.createElement("tr");

    tr.innerHTML = `
      <td>${fornecedor.nome}</td>
    `;

    tabela.appendChild(tr);
  });
}


async function salvarFornecedor() {

  const nome =
    document
      .getElementById(
        "inputFornecedor"
      )
      .value
      .trim();

  if (!nome) {

    alert("Digite um nome");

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
          "salvarFornecedor",

        nome
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    renderCadastroFornecedor();
  }
}