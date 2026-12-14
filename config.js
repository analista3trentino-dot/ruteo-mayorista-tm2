// =====================================================================
//  RUTEO CANAL MAYORISTA TM2 · configuración
// ---------------------------------------------------------------------
//  Las contraseñas NO están escritas: se guardan como "huella" (h:...).
//  Para una contraseña nueva, pedila a quien mantiene la app.
// =====================================================================

// Supervisoras (código → nombre y contraseña)
const SUPERVISORAS = {
  "TM21": {nombre: "Liz Cáceres",   zona: "Luque / Abasto",          clave: "h:k4eganr"},
  "TM22": {nombre: "Emilia Grossi", zona: "San Lorenzo / Capiatá",   clave: "h:kwgt7qy"},
};

// Equipo de cada supervisora. Si un repositor cambia de equipo, movelo acá.
// (Si no está en la lista, la app usa la supervisora que figura en sus marcaciones.)
const EQUIPOS = {
  "TM21": ["TM2111", "TM2112", "TM2115", "TM2117", "TM2211", "TM2212"],
  "TM22": ["TM2116", "TM2213", "TM2214", "TM2215", "TM2314", "TM2315"],
};

// Contraseña de cada repositor (cada uno la pone una sola vez en su celular)
const CLAVES_REPOSITOR = {
  "TM2111": "h:kyjcz3s",
  "TM2112": "h:kyjf4ik",
  "TM2115": "h:kyjcu4z",
  "TM2116": "h:kyjhhem",
  "TM2117": "h:kyjdrr3",
  "TM2211": "h:kyjhn6o",
  "TM2212": "h:kyjdrqw",
  "TM2213": "h:kyjbakz",
  "TM2214": "h:kyjek8n",
  "TM2215": "h:kyjgtsz",
  "TM2314": "h:kyjbe39",
  "TM2315": "h:kyjf7th",
};

// Carteras VACANTES (sin repositor asignado todavía).
// Entran sin contraseña y se ven con el cartel "Vacante".
// Agregá acá el código de la cartera, entre comillas. Ej.: const VACANTES = ["TM2118"];
// (También funciona si en el Excel de ruteo el nombre del repositor dice "VACANTE".)
const VACANTES = [];

// Vista general (las dos supervisoras): analista / jefatura
const CLAVE_GENERAL = "h:k1e3ujbq";

// Hora de entrada esperada (para marcar llegadas tarde)
const HORA_ENTRADA = "08:00";

// Soporte (WhatsApp en la portada)
const SOPORTE = {nombre: "Mariza", telefono: "0974655445"};

// Fotos de marcas y productos (misma carpeta de Drive que usa Ruteo TR1)
const FOTOS_URL = "https://script.google.com/macros/s/AKfycbwD4J2ho6VOFvZ2TAgkJYiM4ZZIusm7xXcmj3kJNp_JWjVHCNnj3ERJ5mTDxL7HAmxLPw/exec";
const FOTOS_CLAVE = "trentino-fotos-2026";
const MARCAS_CARPETA = "1mGNL79KR9Mpu_MEDXRj5Dtx6xCuQIAZG";
