/**
 * @module Server
 * @desc Pelatuk (*Trigger*) perapian utama pendirian dinding peladen (Express Instance).
 * @author Panenmas Agent
 * @version 1.0.1
 */

const app = require('./app');
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[Panenmas Luring] Komputasi Utama (Node.js API) mengudara di gerbang port http://localhost:${PORT} 🍃`);
});
