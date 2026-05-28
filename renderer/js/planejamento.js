// =====================================================
// PLANEJAMENTO
// =====================================================
async function renderPlanejamento() {

  tituloPagina.innerText =
    "📋 Planejamento Operacional";

  mostrarLoading();

  try {

    const [json, jsonEquipes] = await Promise.all([
      apiGet("getPlanejamento"),
      apiGet("getEquipes")
    ]);

    conteudo.innerHTML = `

      <div class="acoes">

        <select id="equipeSelect">

          <option value="">
            Selecionar equipe
          </option>

        </select>

        <button onclick="enviarEquipe()">
          Enviar para equipe
        </button>

      </div>

      <table>

        <thead>

          <tr>
            <th></th>
            <th>OS</th>
            <th>TSS</th>
            <th>Endereço</th>
            <th>Bairro</th>
            <th>SF</th>
            <th>AS</th>
          </tr>

        </thead>

        <tbody id="tabelaPlanejamento"></tbody>

      </table>
    `;

    const selectEquipe =
      document.getElementById("equipeSelect");

    jsonEquipes.dados.forEach(equipe => {

      const option =
        document.createElement("option");

      option.value = equipe.nome;
      option.innerText = equipe.nome;

      selectEquipe.appendChild(option);
    });

    const tabela =
      document.getElementById("tabelaPlanejamento");

    json.dados.forEach(os => {

      const tr =
        document.createElement("tr");

      tr.innerHTML = `

        <td>
          <input
            type="checkbox"
            value="${os.linha}"
          >
        </td>

        <td>${os.os}</td>

        <td>${os.tss}</td>

        <td>
          ${os.endereco},
          ${os.numero}
        </td>

        <td>${os.bairro}</td>

        <td>${os.sf}</td>

        <td>${os.as}</td>
      `;

      tabela.appendChild(tr);
    });

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar o planejamento.");
  }
}


// =====================================================
// ENVIAR EQUIPE
// =====================================================
async function enviarEquipe() {

  const equipe =
    document.getElementById("equipeSelect").value;

  if (!equipe) {
    alert("Selecione uma equipe");
    return;
  }

  const checkboxes =
    document.querySelectorAll('input[type="checkbox"]:checked');

  const linhas = [];

  checkboxes.forEach(cb => {
    linhas.push(Number(cb.value));
  });

  if (!linhas.length) {
    alert("Selecione pelo menos uma OS");
    return;
  }

  try {

    const json = await apiPost({
      acao: "atualizarEquipe",
      equipe,
      linhas
    });

    if (json.sucesso) {
      alert("Equipe enviada com sucesso!");
      renderPlanejamento();
    } else {
      alert(json.erro || "Erro ao enviar para equipe");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}
