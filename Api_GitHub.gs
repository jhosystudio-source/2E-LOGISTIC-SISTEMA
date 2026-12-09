/**
 * 2E LOGISTIC — Puerta de entrada para la versión publicada en GitHub Pages.
 *
 * La página de GitHub envía cada consulta aquí (POST) y esta función la pasa a la
 * misma función api(accion, parametros) que ya usa el sistema dentro de Apps Script.
 * Nada de su lógica actual cambia.
 *
 * INSTALACIÓN (una sola vez):
 * 1) Cree este archivo en su proyecto de Apps Script (Archivo + → Secuencia de comandos → «Api_GitHub»).
 *    Si su proyecto YA tiene una función doPost, avíseme antes: no puede haber dos.
 * 2) Cambie la clave de abajo (CLAVE_NUEVA), elija la función establecerClaveWeb y pulse «Ejecutar».
 *    Luego puede volver a dejar CLAVE_NUEVA vacía: la clave queda guardada en las propiedades del proyecto.
 * 3) Implementar → Gestionar implementaciones → lápiz (editar):
 *      - Versión: «Nueva versión»
 *      - Ejecutar como: Yo
 *      - Quién tiene acceso: «Cualquier usuario» (incluido anónimo)
 *    Guardar. La URL /exec no cambia.
 */

function establecerClaveWeb() {
  var CLAVE_NUEVA = 'cambie-esta-clave'; // ← escriba aquí su clave (mínimo 8 caracteres)
  if (!CLAVE_NUEVA || CLAVE_NUEVA.length < 8 || CLAVE_NUEVA === 'cambie-esta-clave') {
    throw new Error('Escriba una clave propia de al menos 8 caracteres en CLAVE_NUEVA.');
  }
  PropertiesService.getScriptProperties().setProperty('CLAVE_WEB', CLAVE_NUEVA);
  Logger.log('Clave web guardada.');
}

function doPost(e) {
  var out;
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var clave = PropertiesService.getScriptProperties().getProperty('CLAVE_WEB');
    if (!clave) {
      out = { ok: false, error: 'El sistema aún no tiene clave web. Ejecute establecerClaveWeb en Apps Script.' };
    } else if (String(body.k || '') !== clave) {
      Utilities.sleep(800); // frena intentos repetidos de adivinar la clave
      out = { ok: false, clave: true, error: 'Clave de acceso incorrecta.' };
    } else {
      out = api(body.a, body.p || {});
    }
  } catch (err) {
    out = { ok: false, error: 'Error del servidor: ' + (err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
