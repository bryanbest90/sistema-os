const URL_BASE =
  "https://script.google.com/macros/s/AKfycbyXdkf70T_dJFKaC35YC2FDC9IacRUZ_tnJjkMLVD0JkRfIdeg5yBRLHQ1Jw4wn_bN0/exec";

const conteudo =
  document.getElementById("conteudo");

const tituloPagina =
  document.getElementById("tituloPagina");


// =====================================================
// LOADING
// =====================================================
function mostrarLoading() {
  conteudo.innerHTML = `
    <div class="loading">
      <span>Carregando...</span>
    </div>
  `;
}

function mostrarErro(mensagem) {
  conteudo.innerHTML = `
    <div class="erro-box">
      <p>⚠️ ${mensagem}</p>
      <p>Verifique sua conexão e tente novamente.</p>
    </div>
  `;
}


// =====================================================
// FETCH CENTRALIZADO
// =====================================================
async function apiFetch(url, opcoes) {

  const resposta = await fetch(url, opcoes);

  if (!resposta.ok) {
    throw new Error(
      `Erro HTTP ${resposta.status}`
    );
  }

  return resposta.json();
}

async function apiGet(acao, params) {

  let url = `${URL_BASE}?acao=${acao}`;

  if (params) {
    for (const [chave, valor] of Object.entries(params)) {
      url += `&${chave}=${encodeURIComponent(valor)}`;
    }
  }

  return apiFetch(url);
}

async function apiPost(dados) {

  return apiFetch(URL_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(dados)
  });
}
