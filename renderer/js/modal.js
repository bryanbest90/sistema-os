let linhaFluxoAtual = null;


// =====================================================
// ABRIR MODAL
// =====================================================
function vincularNovaOS(linhaOriginal) {

  linhaFluxoAtual =
    linhaOriginal;

  document
    .getElementById(
      "modalNovaOS"
    )
    .classList
    .remove("hidden");

  document
    .getElementById(
      "inputNovaOS"
    )
    .value = "";
}


// =====================================================
// FECHAR MODAL
// =====================================================
function fecharModal() {

  document
    .getElementById(
      "modalNovaOS"
    )
    .classList
    .add("hidden");
}