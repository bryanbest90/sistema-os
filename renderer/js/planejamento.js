// =====================================================
// PLANEJAMENTO
// =====================================================
async function renderPlanejamento() {

  tituloPagina.innerText =
    "📋 Planejamento Operacional";

  const resposta =
    await fetch(
      `${URL_BASE}?acao=getPlanejamento`
    );

  const json =
    await resposta.json();

  conteudo.innerHTML = `

    <div class="acoes">

      <select id="equipeSelect">

        <option value="">
          Selecionar equipe
        </option>

      </select>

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
  const respostaEquipes =
    await fetch(
      `${URL_BASE}?acao=getEquipes`
    );

  const jsonEquipes =
    await respostaEquipes.json();

  const selectEquipe =
    document.getElementById(
      "equipeSelect"
    );

  jsonEquipes.dados.forEach(equipe => {

    const option =
      document.createElement(
        "option"
      );

    option.value =
      equipe.nome;

    option.innerText =
      equipe.nome;

    selectEquipe.appendChild(
      option
    );
  });

  const tabela =
    document.getElementById(
      "tabelaPlanejamento"
    );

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
}

// =====================================================
// ENVIAR EQUIPE
// =====================================================
async function enviarEquipe() {

  const equipe =
    document.getElementById(
      "equipeSelect"
    ).value;

  if (!equipe) {

    alert("Selecione uma equipe");

    return;
  }

  const checkboxes =
    document.querySelectorAll(
      'input[type="checkbox"]:checked'
    );

  const linhas = [];

  checkboxes.forEach(cb => {
    linhas.push(Number(cb.value));
  });

  const resposta =
    await fetch(URL_BASE, {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        acao:
          "atualizarEquipe",

        equipe,

        linhas
      })
    });

  const json =
    await resposta.json();

  if (json.sucesso) {

    alert("Equipe enviada");

    renderPlanejamento();
  }
}