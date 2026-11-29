// Prepara www/ (la cartella che Capacitor impacchetta nell'APK) a partire dai file
// dell'app web nella radice del repo. La radice resta intatta: GitHub Pages continua
// a servire la PWA esattamente come prima.
// Differenze della copia per l'app: aggiunge capacitor.js (ponte verso i plugin nativi)
// e non include il service worker (nell'app i file sono già locali).
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const out = path.join(root, "www");

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "icons"), { recursive: true });

fs.copyFileSync(path.join(root, "manifest.json"), path.join(out, "manifest.json"));
fs.readdirSync(path.join(root, "icons")).forEach(f =>
  fs.copyFileSync(path.join(root, "icons", f), path.join(out, "icons", f)));
fs.copyFileSync(
  require.resolve("@capacitor/core/dist/capacitor.js"),
  path.join(out, "capacitor.js"));

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const marker = "<script>\n(function(){";
if (!html.includes(marker)) throw new Error("Script principale non trovato in index.html");
html = html.replace(marker, '<script src="capacitor.js"></script>\n' + marker);
fs.writeFileSync(path.join(out, "index.html"), html);
console.log("www/ pronta");
