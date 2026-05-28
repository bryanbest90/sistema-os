// =====================================================
// DASHBOARD
// =====================================================
async function renderDashboard() {

  tituloPagina.innerText =
    "📊 Dashboard Operacional";

  mostrarLoading();

  try {

    const json = await apiGet("getDashboard");

    conteudo.innerHTML = `

      <div class="dashboard-grid">

        <div class="card-dashboard">
          <h2>🚚 Em Rua</h2>
          <span>${json.emRua}</span>
        </div>

        <div class="card-dashboard">
          <h2>✅ Executadas Hoje</h2>
          <span>${json.executadasHoje}</span>
        </div>

        <div class="card-dashboard">
          <h2>❌ Não Executadas</h2>
          <span>${json.naoExecutadas}</span>
        </div>

        <div class="card-dashboard">
          <h2>📦 Fluxos Pendentes</h2>
          <span>${json.fluxosPendentes}</span>
        </div>

      </div>
    `;

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar o dashboard.");
  }
}
