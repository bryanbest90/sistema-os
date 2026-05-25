console.log("PRELOAD OK");

const {

  contextBridge

} = require("electron");

const XLSX =
  require("xlsx");


contextBridge.exposeInMainWorld(

  "electronAPI",

  {

    teste() {

      return "OK";
    },

    lerXLSX(arrayBuffer) {

      const workbook =
        XLSX.read(arrayBuffer, {

          type: "array"
        });

      const primeiraAba =
        workbook.SheetNames[0];

      const worksheet =
        workbook.Sheets[
          primeiraAba
        ];

      return XLSX.utils.sheet_to_json(
        worksheet
      );
    }
  }
);