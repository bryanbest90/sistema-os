const {

  app,
  BrowserWindow

} = require("electron");

const path =
  require("path");


function criarJanela() {

  const janela =
    new BrowserWindow({

      width: 1400,

      height: 900,

      webPreferences: {

        preload: path.join(
          __dirname,
          "preload.js"
        ),

        contextIsolation: true,

        nodeIntegration: false,

        sandbox: false
      }
    });

  janela.loadFile(
    "renderer/index.html"
  );
}


app.whenReady().then(() => {

  criarJanela();
});