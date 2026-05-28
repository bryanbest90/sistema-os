// =====================================================
// CADASTRO DE EQUIPES
// =====================================================
async function renderCadastroEquipe() {

  tituloPagina.innerText =
    "👷 Cadastro de Equipes";

  mostrarLoading();

  try {

    const json = await apiGet("getEquipes");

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
      document.getElementById("tabelaEquipes");

    json.dados.forEach(equipe => {

      const tr =
        document.createElement("tr");

      tr.innerHTML = `<td>${equipe.nome}</td>`;

      tabela.appendChild(tr);
    });

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar as equipes.");
  }
}


async function salvarEquipe() {

  const nome =
    document.getElementById("inputEquipe").value.trim();

  if (!nome) {
    alert("Digite um nome para a equipe");
    return;
  }

  try {

    const json = await apiPost({
      acao: "salvarEquipe",
      nome
    });

    if (json.sucesso) {
      renderCadastroEquipe();
    } else {
      alert(json.erro || "Erro ao salvar equipe");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}
