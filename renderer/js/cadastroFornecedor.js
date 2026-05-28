// =====================================================
// CADASTRO DE FORNECEDORES
// =====================================================
async function renderCadastroFornecedor() {

  tituloPagina.innerText =
    "🏭 Cadastro de Fornecedores";

  mostrarLoading();

  try {

    const json = await apiGet("getFornecedores");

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
      document.getElementById("tabelaFornecedores");

    json.dados.forEach(fornecedor => {

      const tr =
        document.createElement("tr");

      tr.innerHTML = `<td>${fornecedor.nome}</td>`;

      tabela.appendChild(tr);
    });

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar os fornecedores.");
  }
}


async function salvarFornecedor() {

  const nome =
    document.getElementById("inputFornecedor").value.trim();

  if (!nome) {
    alert("Digite um nome para o fornecedor");
    return;
  }

  try {

    const json = await apiPost({
      acao: "salvarFornecedor",
      nome
    });

    if (json.sucesso) {
      renderCadastroFornecedor();
    } else {
      alert(json.erro || "Erro ao salvar fornecedor");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}
