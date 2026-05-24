const URL_GET = "https://script.google.com/macros/s/AKfycbyXdkf70T_dJFKaC35YC2FDC9IacRUZ_tnJjkMLVD0JkRfIdeg5yBRLHQ1Jw4wn_bN0/exec?acao=getPlanejamento";

const URL_POST = "https://script.google.com/macros/s/AKfycbyXdkf70T_dJFKaC35YC2FDC9IacRUZ_tnJjkMLVD0JkRfIdeg5yBRLHQ1Jw4wn_bN0/exec";

const tabela = document.getElementById("tabelaOS");

const btnEnviar = document.getElementById("btnEnviar");

const equipeSelect = document.getElementById("equipeSelect");

let dadosAtuais = [];


// =============================
// CARREGAR OS
// =============================
async function carregarOS() {

  const resposta = await fetch(URL_GET);

  const json = await resposta.json();

  dadosAtuais = json.dados;

  tabela.innerHTML = "";

  json.dados.forEach(os => {

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <input type="checkbox" value="${os.linha}">
      </td>

      <td>${os.os}</td>
      <td>${os.tss}</td>
      <td>${os.endereco}, ${os.numero}</td>
      <td>${os.bairro}</td>
      <td>${os.sf}</td>
      <td>${os.as}</td>
    `;

    tabela.appendChild(tr);
  });
}


// =============================
// ENVIAR EQUIPE
// =============================
btnEnviar.addEventListener("click", async () => {

  const equipe = equipeSelect.value;

  if (!equipe) {
    alert("Selecione uma equipe");
    return;
  }

  const checkboxes = document.querySelectorAll(
    'input[type="checkbox"]:checked'
  );

  const linhas = [];

  checkboxes.forEach(cb => {
    linhas.push(Number(cb.value));
  });

  if (linhas.length === 0) {
    alert("Selecione ao menos uma OS");
    return;
  }

  const resposta = await fetch(URL_POST, {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      acao: "atualizarEquipe",
      equipe,
      linhas
    })
  });

  const json = await resposta.json();

  if (json.sucesso) {

    alert("Equipe enviada com sucesso");

    carregarOS();
  }
});
function abrirFluxos() {

  window.location.href = "fluxos.html";
}
carregarOS();