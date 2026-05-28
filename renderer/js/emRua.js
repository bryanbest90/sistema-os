// =====================================================
// EM RUA
// =====================================================
async function renderEmRua() {

  tituloPagina.innerText =
    "🚚 Em Rua";

  mostrarLoading();

  try {

    const json = await apiGet("getEmRua");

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
      document.getElementById("tabelaEmRua");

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
            onclick="executarOS(${os.linha})"
          >
            ✅ Executado
          </button>

          <button
            onclick="naoExecutada(${os.linha})"
          >
            ❌ Não executada
          </button>

          <button
            onclick='abrirModalMuseu(${JSON.stringify(os)})'
          >
            📦 Solicitar Museu
          </button>

        </td>
      `;

      tabela.appendChild(tr);
    });

  } catch (erro) {

    console.error(erro);
    mostrarErro("Não foi possível carregar as OS em rua.");
  }
}


// =====================================================
// EXECUTAR OS
// =====================================================
async function executarOS(linha) {

  try {

    const json = await apiPost({
      acao: "executarOS",
      linha
    });

    if (json.sucesso) {
      alert("OS executada com sucesso!");
      renderEmRua();
    } else {
      alert(json.erro || "Erro ao executar OS");
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
  }
}


// =====================================================
// NÃO EXECUTADA — abre modal de motivo
// =====================================================
function naoExecutada(linha) {

  const modal = document.createElement("div");
  modal.id = "modalNaoExecutada";

  modal.innerHTML = `
    <div
      style="
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.5);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:9999;
      "
    >
      <div
        style="
          background:#fff;
          padding:28px;
          border-radius:14px;
          width:460px;
          display:flex;
          flex-direction:column;
          gap:16px;
        "
      >

        <h2 style="font-size:20px">❌ OS não executada</h2>

        <p style="color:#6b7280;font-size:14px">
          Informe o motivo (opcional). A OS voltará para o Planejamento.
        </p>

        <textarea
          id="motivoNaoExecutada"
          placeholder="Ex: Morador ausente, piso interno, aguardando material..."
          style="
            padding:12px;
            border:1px solid #d1d5db;
            border-radius:10px;
            font-size:14px;
            min-height:100px;
            resize:vertical;
            font-family:inherit;
          "
        ></textarea>

        <div style="display:flex;justify-content:flex-end;gap:10px">

          <button
            onclick="document.getElementById('modalNaoExecutada').remove()"
            style="background:#6b7280"
          >
            Cancelar
          </button>

          <button
            id="btnConfirmarNaoExecutada"
            onclick="confirmarNaoExecutada(${linha})"
          >
            Confirmar
          </button>

        </div>

      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("motivoNaoExecutada").focus();
}


// =====================================================
// CONFIRMAR NÃO EXECUTADA
// =====================================================
async function confirmarNaoExecutada(linha) {

  const motivo =
    document.getElementById("motivoNaoExecutada").value.trim();

  const btn =
    document.getElementById("btnConfirmarNaoExecutada");

  btn.disabled = true;
  btn.textContent = "Salvando...";

  try {

    const json = await apiPost({
      acao: "naoExecutada",
      linha,
      motivo
    });

    if (json.sucesso) {
      document.getElementById("modalNaoExecutada").remove();
      alert("OS devolvida ao planejamento.");
      renderEmRua();
    } else {
      alert(json.erro || "Erro ao devolver OS");
      btn.disabled = false;
      btn.textContent = "Confirmar";
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
    btn.disabled = false;
    btn.textContent = "Confirmar";
  }
}


// =====================================================
// MODAL SOLICITAR MUSEU
// =====================================================
function abrirModalMuseu(os) {

  const modal =
    document.createElement("div");

  modal.id = "modalMuseu";

  modal.innerHTML = `

    <div
      style="
        position:fixed;
        inset:0;
        background:rgba(0,0,0,0.5);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:9999;
      "
    >

      <div
        style="
          background:#fff;
          padding:20px;
          border-radius:10px;
          width:500px;
          display:flex;
          flex-direction:column;
          gap:10px;
        "
      >

        <h2>📦 Solicitar Museu</h2>

        <input value="OS: ${os.os}" disabled>
        <input value="Endereço: ${os.endereco}" disabled>
        <input value="Número: ${os.numero}" disabled>
        <input value="Bairro: ${os.bairro}" disabled>

        <label>Medida</label>
        <input id="medidaMuseu">

        <label>Quantidade</label>
        <input id="qtdMuseu" type="number" min="1">

        <label>Fornecedor</label>
        <input id="fornecedorMuseu">

        <label>Foto</label>
        <input type="file" id="fotoMuseu" accept="image/*">

        <div
          style="
            display:flex;
            justify-content:flex-end;
            gap:10px;
            margin-top:10px;
          "
        >

          <button
            onclick="document.getElementById('modalMuseu').remove()"
          >
            Cancelar
          </button>

          <button
            id="btnSalvarMuseu"
            onclick="confirmarSolicitacaoMuseu(${os.linha})"
          >
            Salvar
          </button>

        </div>

      </div>

    </div>
  `;

  document.body.appendChild(modal);
}


// =====================================================
// CONFIRMAR SOLICITAÇÃO MUSEU
// =====================================================
async function confirmarSolicitacaoMuseu(linha) {

  const medida =
    document.getElementById("medidaMuseu").value.trim();

  const qtd =
    document.getElementById("qtdMuseu").value.trim();

  const fornecedor =
    document.getElementById("fornecedorMuseu").value.trim();

  if (!medida || !qtd) {
    alert("Preencha Medida e Quantidade.");
    return;
  }

  const btnSalvar =
    document.getElementById("btnSalvarMuseu");

  btnSalvar.disabled = true;
  btnSalvar.textContent = "Salvando...";

  const inputFoto =
    document.getElementById("fotoMuseu");

  let fotoBase64 = "";
  let nomeArquivo = "";

  if (inputFoto.files && inputFoto.files[0]) {

    const arquivo = inputFoto.files[0];
    nomeArquivo = arquivo.name;
    fotoBase64 = await converterArquivoBase64(arquivo);
  }

  try {

    const json = await apiPost({
      acao: "solicitarMuseu",
      linha,
      medida,
      qtd,
      fornecedor,
      fotoBase64,
      nomeArquivo
    });

    if (json.sucesso) {

      document.getElementById("modalMuseu").remove();
      alert("Fluxo criado com sucesso!");
      renderEmRua();

    } else {

      alert(json.erro || "Erro ao criar fluxo");
      btnSalvar.disabled = false;
      btnSalvar.textContent = "Salvar";
    }

  } catch (erro) {

    console.error(erro);
    alert("Falha na conexão. Tente novamente.");
    btnSalvar.disabled = false;
    btnSalvar.textContent = "Salvar";
  }
}


// =====================================================
// CONVERTER BASE64
// =====================================================
function converterArquivoBase64(arquivo) {

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result.split(",")[1]);
    };

    reader.onerror = () => {
      reject(new Error("Falha ao ler o arquivo"));
    };

    reader.readAsDataURL(arquivo);
  });
}
