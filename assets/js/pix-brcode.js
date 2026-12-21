/**
 * TEARTE — Gerador EMVCo BR Code (Pix)
 * Segue a especificação do Banco Central do Brasil para QR Code Estático com valor definido.
 * Exporta window.TEARTE_PIX (navegador) e module.exports (Node.js para testes automatizados).
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.TEARTE_PIX = factory();
  }
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  function tlv(id, value) {
    var str = String(value);
    if (str.length > 99) {
      throw new Error("Campo EMV " + id + " excede 99 caracteres.");
    }
    return id + String(str.length).padStart(2, "0") + str;
  }

  function normalizeAscii(str, maxLen, fallback) {
    var clean = String(str || fallback || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
    if (!clean) clean = String(fallback || "RECEBEDOR");
    return clean.slice(0, maxLen).trim();
  }

  function normalizeTxid(txid) {
    var clean = String(txid || "***")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase()
      .slice(0, 25);
    return clean || "***";
  }

  function crc16ccitt(payload) {
    var crc = 0xFFFF;
    for (var i = 0; i < payload.length; i++) {
      crc ^= (payload.charCodeAt(i) & 0xFF) << 8;
      for (var bit = 0; bit < 8; bit++) {
        if (crc & 0x8000) {
          crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
        } else {
          crc = (crc << 1) & 0xFFFF;
        }
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function buildPayload(opts) {
    if (!opts || !opts.key) {
      throw new Error("Chave Pix obrigatória.");
    }
    var key = String(opts.key).trim();
    var merchantName = normalizeAscii(opts.merchantName, 25, "THAIS AGUIAR");
    var merchantCity = normalizeAscii(opts.merchantCity, 15, "SAO PAULO");
    var txid = normalizeTxid(opts.txid);
    var amountNum = Number(opts.amount);
    if (!isFinite(amountNum) || amountNum <= 0) {
      throw new Error("Valor Pix inválido.");
    }
    var amountStr = amountNum.toFixed(2);

    var merchantAccountInfo =
      tlv("00", "br.gov.bcb.pix") +
      tlv("01", key);

    var additionalData = tlv("05", txid);

    var payloadWithoutCrc =
      tlv("00", "01") +
      tlv("26", merchantAccountInfo) +
      tlv("52", "0000") +
      tlv("53", "986") +
      tlv("54", amountStr) +
      tlv("58", "BR") +
      tlv("59", merchantName) +
      tlv("60", merchantCity) +
      tlv("62", additionalData) +
      "6304";

    var crc = crc16ccitt(payloadWithoutCrc);
    return payloadWithoutCrc + crc;
  }

  function parseTLV(str) {
    var result = {};
    var idx = 0;
    while (idx < str.length) {
      var id = str.slice(idx, idx + 2);
      var len = parseInt(str.slice(idx + 2, idx + 4), 10);
      if (isNaN(len)) throw new Error("Tamanho TLV inválido na posição " + idx);
      var val = str.slice(idx + 4, idx + 4 + len);
      if (val.length !== len) throw new Error("Campo TLV truncado: " + id);
      result[id] = val;
      idx += 4 + len;
    }
    return result;
  }

  function verifyPayload(payload) {
    if (typeof payload !== "string" || payload.length < 20) return false;
    var body = payload.slice(0, -4);
    var givenCrc = payload.slice(-4).toUpperCase();
    return body.slice(-4) === "6304" && crc16ccitt(body) === givenCrc;
  }

  return {
    tlv: tlv,
    crc16ccitt: crc16ccitt,
    buildPayload: buildPayload,
    parseTLV: parseTLV,
    verifyPayload: verifyPayload
  };
});
