async function renderCadastroEquipe() {

  tituloPagina.innerText =
    "👷 Cadastro de Equipes";

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getEquipes`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <div class="cadastro-topo">

      <input
        type="text"
        id="inputEquipe"
        placeholder="Nome da equipe"
      >

      <button onclick="salvarEquipe()">
        Salvar
      </button>

    </div>

    <table>

      <thead>
        <tr>
          <th>Nome</th>
        </tr>
      </thead>

      <tbody id="tabelaEquipes"></tbody>

    </table>
  `;

  const tabela =
    document.getElementById(
      "tabelaEquipes"
    );

  json.dados.forEach(equipe => {

    const tr =
      document.createElement("tr");

    tr.innerHTML = `
      <td>${equipe.nome}</td>
    `;

    tabela.appendChild(tr);
  });
}


async function salvarEquipe() {

  const nome =
    document
      .getElementById(
        "inputEquipe"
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
          "salvarEquipe",

        nome
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    renderCadastroEquipe();
  }
}