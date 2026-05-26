const ABA_PRINCIPAL = "INTERLAGOS";

const ABA_LOGS = "LOGS";

const ABA_EQUIPES = "EQUIPES";

const ABA_FORNECEDORES = "FORNECEDORES";

// ======================================================
// MAPA DE COLUNAS
// ======================================================
const COLUNAS = {

  OS: 1,
  ETAPA: 2,
  ENDERECO: 3,
  NUMERO: 4,
  COMPLEMENTO: 5,
  BAIRRO: 6,
  SF: 7,
  AS: 8,
  DATA_COMPETENCIA: 9,
  TSS: 10,

  RESULTADO: 11,
  OBS: 12,
  EQUIPE: 13,
  DATA_RUA: 14,
  MEDIDA: 15,
  QTD: 16,
  FORNECEDOR: 17,

  ID_FLUXO: 18,
  OS_ORIGEM_FLUXO:19,
  STATUS_FLUXO: 20,
  MOTIVO_FLUXO: 21
};


// ======================================================
// GET
// ======================================================
function doGet(e) {

  const acao = e.parameter.acao;

  switch (acao) {

    case "getPlanejamento":
      return getPlanejamento();

    case "getFluxos":
      return getFluxos();

    case "getEmRua":
      return getEmRua();

    case "getHistorico":
      return getHistorico(e);

    case "getDashboard":
      return getDashboard();

    case "getEquipes":
      return getEquipes();

    case "getFornecedores":
      return getFornecedores();

    default:
      return resposta({
        sucesso: false,
        erro: "Ação inválida"
      });
  }
}


// ======================================================
// POST
// ======================================================
function doPost(e) {

  try {

    const dados =
      JSON.parse(
        e.postData.contents
      );

    switch (dados.acao) {

      case "atualizarEquipe":
        return atualizarEquipe(dados);

      case "materialEntregue":
        return materialEntregue(dados);

      case "vincularNovaOS":
        return vincularNovaOS(dados);

      case "executarOS":
        return executarOS(dados);

      case "naoExecutada":
        return naoExecutada(dados);

      case "salvarEquipe":
        return salvarEquipe(dados);

      case "salvarFornecedor":
        return salvarFornecedor(dados);

      case "importarPendencia":
        return importarPendencia(dados);

      case "solicitarMuseu":
        return solicitarMuseu(dados);

      default:

        return resposta({

          sucesso: false,

          erro:
            "Ação POST inválida"
        });
    }

  } catch (erro) {

    return resposta({

      sucesso: false,

      erro:
        erro.toString(),

      stack:
        erro.stack
    });
  }
}


// ======================================================
// GET PLANEJAMENTO
// ======================================================
function getPlanejamento() {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  const dados =
    aba.getDataRange().getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    const linha = dados[i];

    const resultadoExecucao =
      linha[COLUNAS.RESULTADO - 1];

    const obs =
      linha[COLUNAS.OBS - 1];

    const equipe =
      linha[COLUNAS.EQUIPE - 1];

    const dataRua =
      linha[COLUNAS.DATA_RUA - 1];

    const medida =
      linha[COLUNAS.MEDIDA - 1];

    const qtd =
      linha[COLUNAS.QTD - 1];

    const fornecedor =
      linha[COLUNAS.FORNECEDOR - 1];

    const statusFluxo =
      linha[COLUNAS.STATUS_FLUXO - 1];

    const semTratativa =

      !resultadoExecucao &&
      !obs &&
      !equipe &&
      !dataRua &&
      !medida &&
      !qtd &&
      !fornecedor &&
      !statusFluxo;

    if (!semTratativa)
      continue;

    resultado.push({

      linha: i + 1,

      os:
        linha[COLUNAS.OS - 1],

      etapa:
        linha[COLUNAS.ETAPA - 1],

      endereco:
        linha[COLUNAS.ENDERECO - 1],

      numero:
        linha[COLUNAS.NUMERO - 1],

      comp:
        linha[COLUNAS.COMPLEMENTO - 1],

      bairro:
        linha[COLUNAS.BAIRRO - 1],

      sf:
        linha[COLUNAS.SF - 1],

      as:
        linha[COLUNAS.AS - 1],

      dataCompetencia:
        linha[COLUNAS.DATA_COMPETENCIA - 1],

      tss:
        linha[COLUNAS.TSS - 1]
    });
  }

  resultado.sort((a, b) => {

    if (a.as < b.as) return -1;
    if (a.as > b.as) return 1;

    if (a.endereco < b.endereco) return -1;
    if (a.endereco > b.endereco) return 1;

    if (a.sf < b.sf) return -1;
    if (a.sf > b.sf) return 1;

    return 0;
  });

  return resposta({

    sucesso: true,

    total: resultado.length,

    dados: resultado
  });
}


// ======================================================
// ENVIAR EQUIPE
// ======================================================
function atualizarEquipe(dados) {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  const equipe =
    dados.equipe;

  const linhas =
    dados.linhas;

  const hoje =
    new Date();

  linhas.forEach(numeroLinha => {

    aba
      .getRange(
        numeroLinha,
        COLUNAS.EQUIPE
      )
      .setValue(equipe);

    aba
      .getRange(
        numeroLinha,
        COLUNAS.DATA_RUA
      )
      .setValue(hoje);

    const os = aba
      .getRange(
        numeroLinha,
        COLUNAS.OS
      )
      .getValue();

    registrarLog({

      acao:
        "ENVIADA PARA EQUIPE",

      os
    });
  });

  return resposta({

    sucesso: true,

    totalAtualizado: linhas.length
  });
}


// ======================================================
// GET FLUXOS
// ======================================================
function getFluxos() {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  const dados =
    aba.getDataRange().getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    const linha =
      dados[i];

    const obs =
      linha[COLUNAS.OBS - 1];

    const obsTratada =
      String(obs)
        .trim()
        .toLowerCase();

    if (obsTratada !== "solicitar museu")
      continue;

    resultado.push({

      linha: i + 1,

      os:
        linha[COLUNAS.OS - 1],

      endereco:
        linha[COLUNAS.ENDERECO - 1],

      numero:
        linha[COLUNAS.NUMERO - 1],

      bairro:
        linha[COLUNAS.BAIRRO - 1],

      medida:
        linha[COLUNAS.MEDIDA - 1],

      qtd:
        linha[COLUNAS.QTD - 1],

      fornecedor:
        linha[COLUNAS.FORNECEDOR - 1],

      idFluxo:
        linha[COLUNAS.ID_FLUXO - 1],

      tipoFluxo:
        linha[COLUNAS.MOTIVO_FLUXO - 1],

      statusFluxo:
        linha[COLUNAS.STATUS_FLUXO - 1]
        || "AGUARDANDO MATERIAL"
    });
  }

  return resposta({

    sucesso: true,

    total: resultado.length,

    dados: resultado
  });
}


// ======================================================
// MATERIAL ENTREGUE
// ======================================================
function materialEntregue(dados) {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  aba
    .getRange(
      dados.linha,
      COLUNAS.STATUS_FLUXO
    )
    .setValue("MATERIAL ENTREGUE");

  const os = aba
    .getRange(
      dados.linha,
      COLUNAS.OS
    )
    .getValue();

  const idFluxo = aba
    .getRange(
      dados.linha,
      COLUNAS.ID_FLUXO
    )
    .getValue();

  registrarLog({

    acao:
      "MATERIAL ENTREGUE",

    os,

    idFluxo
  });

  return resposta({

    sucesso: true
  });
}


// ======================================================
// VINCULAR NOVA OS
// ======================================================
function vincularNovaOS(dados) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_PRINCIPAL
      );

  const linhaOriginal =
    dados.linhaOriginal;

  const novaOS =
    dados.novaOS;

  const dadosPlanilha =
    aba.getDataRange().getValues();

  // =====================================
  // DADOS DA ORIGINAL
  // =====================================

  const linhaOriginalDados =

    dadosPlanilha[
      linhaOriginal - 1
    ];

  const idFluxo =

    linhaOriginalDados[
      COLUNAS.ID_FLUXO - 1
    ];

  const osOrigem =

    linhaOriginalDados[
      COLUNAS.OS_ORIGEM_FLUXO - 1
    ];

  const tipoFluxo =

    linhaOriginalDados[
      COLUNAS.MOTIVO_FLUXO - 1
    ];

  // =====================================
  // PROCURA NOVA OS
  // =====================================

  for (let i = 1; i < dadosPlanilha.length; i++) {

    const linha =
      dadosPlanilha[i];

    const os =
      String(
        linha[COLUNAS.OS - 1]
      );

    if (os !== String(novaOS))
      continue;

    // =================================
    // HERDA FLUXO
    // =================================

    aba
      .getRange(
        i + 1,
        COLUNAS.ID_FLUXO
      )
      .setValue(idFluxo);

    aba
      .getRange(
        i + 1,
        COLUNAS.OS_ORIGEM_FLUXO
      )
      .setValue(osOrigem);

    aba
      .getRange(
        i + 1,
        COLUNAS.MOTIVO_FLUXO
      )
      .setValue(tipoFluxo);

    aba
      .getRange(
        i + 1,
        COLUNAS.STATUS_FLUXO
      )
      .setValue(
        "MATERIAL ENTREGUE"
      );

    // =================================
    // HERDA DADOS
    // =================================

    aba
      .getRange(
        i + 1,
        COLUNAS.OBS
      )
      .setValue(

        linhaOriginalDados[
          COLUNAS.OBS - 1
        ]
      );

    aba
      .getRange(
        i + 1,
        COLUNAS.MEDIDA
      )
      .setValue(

        linhaOriginalDados[
          COLUNAS.MEDIDA - 1
        ]
      );

    aba
      .getRange(
        i + 1,
        COLUNAS.QTD
      )
      .setValue(

        linhaOriginalDados[
          COLUNAS.QTD - 1
        ]
      );

    aba
      .getRange(
        i + 1,
        COLUNAS.FORNECEDOR
      )
      .setValue(

        linhaOriginalDados[
          COLUNAS.FORNECEDOR - 1
        ]
      );

    registrarLog({

      acao:
        "NOVA OS VINCULADA",

      os: novaOS,

      idFluxo
    });

    return resposta({

      sucesso: true,

      idFluxo
    });
  }

  return resposta({

    sucesso: false,

    erro:
      "Nova OS não encontrada"
  });
}

// ======================================================
// GET EM RUA
// ======================================================
function getEmRua() {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  const dados =
    aba.getDataRange().getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    const linha =
      dados[i];

    const equipe =
      linha[COLUNAS.EQUIPE - 1];

    const resultadoExecucao =
      linha[COLUNAS.RESULTADO - 1];

    if (!equipe)
      continue;

    if (resultadoExecucao)
      continue;

    resultado.push({

      linha: i + 1,

      os:
        linha[COLUNAS.OS - 1],

      endereco:
        linha[COLUNAS.ENDERECO - 1],

      numero:
        linha[COLUNAS.NUMERO - 1],

      bairro:
        linha[COLUNAS.BAIRRO - 1],

      equipe,

      dataRua:
        linha[COLUNAS.DATA_RUA - 1]
    });
  }

  return resposta({

    sucesso: true,

    dados: resultado
  });
}


// ======================================================
// EXECUTAR OS
// ======================================================
function executarOS(dados) {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  aba
    .getRange(
      dados.linha,
      COLUNAS.RESULTADO
    )
    .setValue("EXECUTADO");

  const os = aba
    .getRange(
      dados.linha,
      COLUNAS.OS
    )
    .getValue();

  const idFluxo = aba
    .getRange(
      dados.linha,
      COLUNAS.ID_FLUXO
    )
    .getValue();

  registrarLog({

    acao:
      "OS EXECUTADA",

    os,

    idFluxo
  });

  return resposta({

    sucesso: true
  });
}


// ======================================================
// NÃO EXECUTADA
// ======================================================
function naoExecutada(dados) {

  const planilha =
    SpreadsheetApp.getActiveSpreadsheet();

  const aba =
    planilha.getSheetByName(ABA_PRINCIPAL);

  const os = aba
    .getRange(
      dados.linha,
      COLUNAS.OS
    )
    .getValue();

  const idFluxo = aba
    .getRange(
      dados.linha,
      COLUNAS.ID_FLUXO
    )
    .getValue();

  aba
    .getRange(
      dados.linha,
      COLUNAS.EQUIPE
    )
    .clearContent();

  aba
    .getRange(
      dados.linha,
      COLUNAS.DATA_RUA
    )
    .clearContent();

  registrarLog({

    acao:
      "OS NÃO EXECUTADA",

    os,

    idFluxo
  });

  return resposta({

    sucesso: true
  });
}


// ======================================================
// LOGS
// ======================================================
function registrarLog({

  acao,
  os,
  idFluxo = ""

}) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const abaLogs =
    planilha
      .getSheetByName(
        ABA_LOGS
      );

  abaLogs.appendRow([

    new Date(),

    acao,

    os,

    idFluxo
  ]);
}

function getHistorico(e) {

  const os =
    String(
      e.parameter.os
    );

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const abaLogs =
    planilha
      .getSheetByName(
        ABA_LOGS
      );

  const dados =
    abaLogs
      .getDataRange()
      .getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    const linha =
      dados[i];

    const osLog =
      String(linha[2]);

    if (osLog !== os)
      continue;

    resultado.push({

      data:
        Utilities.formatDate(
          new Date(linha[0]),
          Session.getScriptTimeZone(),
          "dd/MM/yyyy HH:mm"
        ),

      acao:
        linha[1],

      os:
        linha[2],

      idFluxo:
        linha[3]
    });
  }

  return resposta({

    sucesso: true,

    dados: resultado
  });
}

function getDashboard() {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_PRINCIPAL
      );

  const abaLogs =
    planilha
      .getSheetByName(
        ABA_LOGS
      );

  const dados =
    aba
      .getDataRange()
      .getValues();

  const logs =
    abaLogs
      .getDataRange()
      .getValues();

  let emRua = 0;

  let executadasHoje = 0;

  let naoExecutadas = 0;

  let fluxosPendentes = 0;

  const hoje =
    Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "dd/MM/yyyy"
    );

  // =========================================
  // INTERLAGOS
  // =========================================

  for (let i = 1; i < dados.length; i++) {

    const linha =
      dados[i];

    const equipe =
      linha[COLUNAS.EQUIPE - 1];

    const resultado =
      linha[COLUNAS.RESULTADO - 1];

    const obs =
      String(
        linha[COLUNAS.OBS - 1]
      )
      .trim()
      .toLowerCase();

    const statusFluxo =
      linha[
        COLUNAS.STATUS_FLUXO - 1
      ];

    // =====================================
    // EM RUA
    // =====================================

    if (
      equipe &&
      !resultado
    ) {

      emRua++;
    }

    // =====================================
    // EXECUTADAS
    // =====================================

    if (
      resultado === "EXECUTADO"
    ) {

      executadasHoje++;
    }

    // =====================================
    // FLUXOS PENDENTES
    // =====================================

    if (
      obs === "solicitar museu" &&
      statusFluxo !==
        "MATERIAL ENTREGUE"
    ) {

      fluxosPendentes++;
    }
  }

  // =========================================
  // LOGS
  // =========================================

  for (let i = 1; i < logs.length; i++) {

    const linha =
      logs[i];

    const data =
      Utilities.formatDate(
        new Date(linha[0]),
        Session.getScriptTimeZone(),
        "dd/MM/yyyy"
      );

    const acao =
      linha[1];

    if (
      data === hoje &&
      acao ===
        "OS NÃO EXECUTADA"
    ) {

      naoExecutadas++;
    }
  }

  return resposta({

    sucesso: true,

    emRua,

    executadasHoje,

    naoExecutadas,

    fluxosPendentes
  });
}

// ======================================================
// EQUIPES
// ======================================================
function getEquipes() {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_EQUIPES
      );

  const dados =
    aba
      .getDataRange()
      .getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    if (!dados[i][0])
      continue;

    resultado.push({

      nome: dados[i][0]
    });
  }

  return resposta({

    sucesso: true,

    dados: resultado
  });
}


function salvarEquipe(dados) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_EQUIPES
      );

  aba.appendRow([

    dados.nome
  ]);

  return resposta({

    sucesso: true
  });
}


// ======================================================
// FORNECEDORES
// ======================================================
function getFornecedores() {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_FORNECEDORES
      );

  const dados =
    aba
      .getDataRange()
      .getValues();

  const resultado = [];

  for (let i = 1; i < dados.length; i++) {

    if (!dados[i][0])
      continue;

    resultado.push({

      nome: dados[i][0]
    });
  }

  return resposta({

    sucesso: true,

    dados: resultado
  });
}

function salvarFornecedor(dados) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_FORNECEDORES
      );

  aba.appendRow([

    dados.nome
  ]);

  return resposta({

    sucesso: true
  });
}

function importarPendencia(dados) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_PRINCIPAL
      );

  const existentes =
    aba
      .getDataRange()
      .getValues();

  const mapaExistentes =
    {};

  // =====================================
  // MAPA EXISTENTE
  // =====================================

  for (let i = 1; i < existentes.length; i++) {

    const linha =
      existentes[i];

    const chave =
      String(linha[0]) +
      "_" +
      String(linha[9]);

    mapaExistentes[chave] =
      true;
  }

  let importadas = 0;

  let duplicadas = 0;

  // =====================================
  // IMPORTAÇÃO
  // =====================================

  dados.linhas.forEach(item => {

    const chave =

      String(item["Número OS"]) +
      "_" +
      String(item["TSS"]);

    if (mapaExistentes[chave]) {

      duplicadas++;

      return;
    }

    aba.appendRow([

      item["Número OS"] || "",
      item["Etapa"] || "",
      item["Endereço"] || "",
      item["Número"] || "",
      item["Complemento"] || "",
      item["Bairro"] || "",
      item["SF"] || "",
      item["AS"] || "",
      item["Data de Competência"] || "",
      item["TSS"] || ""
    ]);

    importadas++;
  });

  return resposta({

    sucesso: true,

    importadas,

    duplicadas
  });
}

function solicitarMuseu(dados) {

  const planilha =
    SpreadsheetApp
      .getActiveSpreadsheet();

  const aba =
    planilha
      .getSheetByName(
        ABA_PRINCIPAL
      );

  const linha =
    dados.linha;

  const osOriginal =

    aba.getRange(

      linha,
      COLUNAS.OS

    ).getValue();

  const idFluxo =

    "FLUXO-" +

    Utilities.getUuid()
      .substring(0, 8)
      .toUpperCase();

  // =====================================
  // OBS
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.OBS

  ).setValue(

    "Solicitar museu"
  );

  // =====================================
  // ID FLUXO
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.ID_FLUXO

  ).setValue(

    idFluxo
  );

  // =====================================
  // OS ORIGEM
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.OS_ORIGEM_FLUXO

  ).setValue(

    osOriginal
  );

  // =====================================
  // STATUS FLUXO
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.STATUS_FLUXO

  ).setValue(

    "AGUARDANDO MATERIAL"
  );

  // =====================================
  // TIPO FLUXO
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.MOTIVO_FLUXO

  ).setValue(

    "MUSEU"
  );

  // =====================================
  // REMOVE EQUIPE
  // =====================================

  aba.getRange(

    linha,
    COLUNAS.EQUIPE

  ).setValue("");

  registrarLog({

    acao:
      "SOLICITAR MUSEU",

    os:
      osOriginal,

    idFluxo
  });

  return resposta({

    sucesso: true
  });
}

// ======================================================
// RESPOSTA JSON
// ======================================================
function resposta(objeto) {

  return ContentService
    .createTextOutput(
      JSON.stringify(objeto)
    )
    .setMimeType(
      ContentService.MimeType.JSON
    );
}