/**
 * TEARTE — Gerador vetorial de QR Code em SVG (Zero dependências)
 * Implementação conforme ISO/IEC 18004: Byte Mode, ECC Level M, Versões 1 a 10.
 * Exporta window.TEARTE_QR (navegador) e module.exports (Node.js para testes).
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.TEARTE_QR = factory();
  }
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  // Tabelas ISO/IEC 18004 — ECC Level M (versões 1..10)
  // [version, size, totalDataCW, ecPerBlock, g1Blocks, g1DataCW, g2Blocks, g2DataCW, alignmentCoords, remainderBits]
  var SPECS = [
    null,
    [1,  21,  16, 10, 1, 16, 0,  0, [],            0],
    [2,  25,  28, 16, 1, 28, 0,  0, [6, 18],       7],
    [3,  29,  44, 26, 1, 44, 0,  0, [6, 22],       7],
    [4,  33,  64, 18, 2, 32, 0,  0, [6, 26],       7],
    [5,  37,  86, 24, 2, 43, 0,  0, [6, 30],       7],
    [6,  41, 108, 16, 4, 27, 0,  0, [6, 34],       7],
    [7,  45, 124, 18, 4, 31, 0,  0, [6, 22, 38],   0],
    [8,  49, 154, 22, 2, 38, 2, 39, [6, 24, 42],   0],
    [9,  53, 182, 22, 3, 36, 2, 37, [6, 26, 46],   0],
    [10, 57, 216, 26, 4, 43, 1, 44, [6, 28, 50],   0]
  ];
  // Nota: remainderBits para V7-V10 na ISO/IEC 18004 é 0 (V7..V13 tem 0 bits de resto: 196*8 = 1568, módulo 1568? Vamos validar no código!)

  // GF(256) com polinômio primitivo 0x11D
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (var j = 255; j < 512; j++) {
      EXP[j] = EXP[j - 255];
    }
    LOG[0] = 0;
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var res = new Array(ecCount).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res.shift();
      res.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
      else bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
    }
    return bytes;
  }

  function selectVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var dataCW = SPECS[v][2];
      var countBits = v <= 9 ? 8 : 16;
      var maxBytes = Math.floor((dataCW * 8 - 4 - countBits) / 8);
      if (byteLen <= maxBytes) return v;
    }
    throw new Error("Conteúdo excede a capacidade máxima do QR Code (versão 10, nível M).");
  }

  function buildDataCodewords(bytes, version) {
    var spec = SPECS[version];
    var totalDataCW = spec[2];
    var countBits = version <= 9 ? 8 : 16;

    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Modo Byte = 0100
    pushBits(0x4, 4);
    pushBits(bytes.length, countBits);
    for (var i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    // Terminador (até 4 bits 0)
    var maxBits = totalDataCW * 8;
    var terminator = Math.min(4, maxBits - bits.length);
    pushBits(0, terminator);

    // Alinhar ao múltiplo de 8
    while (bits.length % 8 !== 0) bits.push(0);

    var cw = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      cw.push(byte);
    }

    // Preenchimento alternado 0xEC / 0x11
    var padIdx = 0;
    while (cw.length < totalDataCW) {
      cw.push(padIdx % 2 === 0 ? 0xEC : 0x11);
      padIdx++;
    }
    return cw;
  }

  function interleaveBlocks(dataCW, version) {
    var spec = SPECS[version];
    var ecPerBlock = spec[3];
    var g1Blocks = spec[4];
    var g1Len = spec[5];
    var g2Blocks = spec[6];
    var g2Len = spec[7];

    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;

    for (var i = 0; i < g1Blocks; i++) {
      var blk1 = dataCW.slice(offset, offset + g1Len);
      offset += g1Len;
      dataBlocks.push(blk1);
      ecBlocks.push(rsComputeEC(blk1, ecPerBlock));
    }
    for (var j = 0; j < g2Blocks; j++) {
      var blk2 = dataCW.slice(offset, offset + g2Len);
      offset += g2Len;
      dataBlocks.push(blk2);
      ecBlocks.push(rsComputeEC(blk2, ecPerBlock));
    }

    var finalCW = [];
    var maxDataLen = Math.max(g1Len, g2Len);
    for (var c = 0; c < maxDataLen; c++) {
      for (var d = 0; d < dataBlocks.length; d++) {
        if (c < dataBlocks[d].length) finalCW.push(dataBlocks[d][c]);
      }
    }
    for (var e = 0; e < ecPerBlock; e++) {
      for (var f = 0; f < ecBlocks.length; f++) {
        finalCW.push(ecBlocks[f][e]);
      }
    }
    return finalCW;
  }

  function bchFormatInfo(mask) {
    // ECC Level M = 00
    var data = (0 << 3) | mask;
    var val = data << 10;
    var gen = 0x537;
    for (var i = 14; i >= 10; i--) {
      if ((val >>> i) & 1) {
        val ^= gen << (i - 10);
      }
    }
    return ((data << 10) | val) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    var val = version << 12;
    var gen = 0x1F25;
    for (var i = 17; i >= 12; i--) {
      if ((val >>> i) & 1) {
        val ^= gen << (i - 12);
      }
    }
    return (version << 12) | val;
  }

  function createMatrix(size) {
    var m = [];
    var r = [];
    for (var y = 0; y < size; y++) {
      m.push(new Array(size).fill(0));
      r.push(new Array(size).fill(false));
    }
    return { mod: m, reserved: r, size: size };
  }

  function setModule(mat, x, y, dark, reserve) {
    mat.mod[y][x] = dark ? 1 : 0;
    if (reserve) mat.reserved[y][x] = true;
  }

  function placeFinder(mat, ox, oy) {
    for (var dy = -1; dy <= 7; dy++) {
      for (var dx = -1; dx <= 7; dx++) {
        var x = ox + dx;
        var y = oy + dy;
        if (x < 0 || y < 0 || x >= mat.size || y >= mat.size) continue;
        var inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
        var isDark = false;
        if (inOuter) {
          var onBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6;
          var inCenter = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          isDark = onBorder || inCenter;
        }
        setModule(mat, x, y, isDark, true);
      }
    }
  }

  function placeAlignment(mat, cx, cy) {
    for (var dy = -2; dy <= 2; dy++) {
      for (var dx = -2; dx <= 2; dx++) {
        var isDark = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
        setModule(mat, cx + dx, cy + dy, isDark, true);
      }
    }
  }

  function placeFunctionPatterns(mat, version) {
    var s = mat.size;
    placeFinder(mat, 0, 0);
    placeFinder(mat, s - 7, 0);
    placeFinder(mat, 0, s - 7);

    // Alignment patterns
    var coords = SPECS[version][8];
    for (var i = 0; i < coords.length; i++) {
      for (var j = 0; j < coords.length; j++) {
        var cx = coords[i];
        var cy = coords[j];
        // Pular cantos ocupados pelos finder patterns
        if ((cx === 6 && cy === 6) ||
            (cx === 6 && cy === coords[coords.length - 1]) ||
            (cx === coords[coords.length - 1] && cy === 6)) {
          continue;
        }
        placeAlignment(mat, cx, cy);
      }
    }

    // Timing patterns
    for (var t = 8; t < s - 8; t++) {
      setModule(mat, t, 6, t % 2 === 0, true);
      setModule(mat, 6, t, t % 2 === 0, true);
    }

    // Dark module fixo (4*v + 9, 8)
    setModule(mat, 8, s - 8, true, true);

    // Reservar áreas de format info
    for (var k = 0; k <= 8; k++) {
      if (k !== 6) {
        mat.reserved[8][k] = true;
        mat.reserved[k][8] = true;
      }
    }
    for (var n = 0; n < 8; n++) {
      mat.reserved[8][s - 1 - n] = true;
    }
    for (var m = 0; m < 7; m++) {
      mat.reserved[s - 1 - m][8] = true;
    }

    // Version info (V7+)
    if (version >= 7) {
      var vInfo = bchVersionInfo(version);
      for (var idx = 0; idx < 18; idx++) {
        var bit = ((vInfo >>> idx) & 1) === 1;
        var a = Math.floor(idx / 3);
        var b = idx % 3;
        setModule(mat, s - 11 + b, a, bit, true);
        setModule(mat, a, s - 11 + b, bit, true);
      }
    }
  }

  function placeFormatInfo(mat, mask) {
    var s = mat.size;
    var fmt = bchFormatInfo(mask);

    for (var i = 0; i < 15; i++) {
      var bit = ((fmt >>> i) & 1) === 1;

      // Vertical (canto superior esquerdo & inferior esquerdo)
      if (i < 6) {
        mat.mod[i][8] = bit ? 1 : 0;
      } else if (i < 8) {
        mat.mod[i + 1][8] = bit ? 1 : 0;
      } else {
        mat.mod[s - 15 + i][8] = bit ? 1 : 0;
      }

      // Horizontal (canto superior esquerdo & superior direito)
      if (i < 8) {
        mat.mod[8][s - 1 - i] = bit ? 1 : 0;
      } else if (i < 9) {
        mat.mod[8][15 - i] = bit ? 1 : 0;
      } else {
        mat.mod[8][14 - i] = bit ? 1 : 0;
      }
    }
  }

  function maskBit(mask, x, y) {
    switch (mask) {
      case 0: return (y + x) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (y + x) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return ((y * x) % 2 + (y * x) % 3) === 0;
      case 6: return (((y * x) % 2 + (y * x) % 3) % 2) === 0;
      case 7: return (((y + x) % 2 + (y * x) % 3) % 2) === 0;
      default: return false;
    }
  }

  function placeData(mat, finalCW, version) {
    var s = mat.size;
    var bits = [];
    for (var i = 0; i < finalCW.length; i++) {
      for (var b = 7; b >= 0; b--) bits.push((finalCW[i] >>> b) & 1);
    }
    var rem = SPECS[version][9];
    for (var r = 0; r < rem; r++) bits.push(0);

    var bitIdx = 0;
    var upward = true;
    for (var right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < s; vert++) {
        var y = upward ? s - 1 - vert : vert;
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          if (!mat.reserved[y][x]) {
            var bit = bitIdx < bits.length ? bits[bitIdx++] : 0;
            mat.mod[y][x] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function penaltyScore(mod) {
    var s = mod.length;
    var score = 0;

    // Regra 1: sequências horizontais e verticais >= 5
    for (var y = 0; y < s; y++) {
      var runH = 1;
      var runV = 1;
      for (var x = 1; x < s; x++) {
        if (mod[y][x] === mod[y][x - 1]) runH++;
        else { if (runH >= 5) score += 3 + (runH - 5); runH = 1; }
        if (mod[x][y] === mod[x - 1][y]) runV++;
        else { if (runV >= 5) score += 3 + (runV - 5); runV = 1; }
      }
      if (runH >= 5) score += 3 + (runH - 5);
      if (runV >= 5) score += 3 + (runV - 5);
    }

    // Regra 2: blocos 2x2 da mesma cor
    for (var r = 0; r < s - 1; r++) {
      for (var c = 0; c < s - 1; c++) {
        var v = mod[r][c];
        if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Regra 3: padrões parecidos com finder
    function checkFinderPattern(arr) {
      var p1 = "10111010000";
      var p2 = "00001011101";
      var str = arr.join("");
      var count = 0;
      for (var i = 0; i <= str.length - 11; i++) {
        var sub = str.slice(i, i + 11);
        if (sub === p1 || sub === p2) count++;
      }
      return count * 40;
    }
    for (var y3 = 0; y3 < s; y3++) {
      score += checkFinderPattern(mod[y3]);
      var col = [];
      for (var x3 = 0; x3 < s; x3++) col.push(mod[x3][y3]);
      score += checkFinderPattern(col);
    }

    // Regra 4: proporção de módulos escuros
    var darkCount = 0;
    for (var r4 = 0; r4 < s; r4++) {
      for (var c4 = 0; c4 < s; c4++) darkCount += mod[r4][c4];
    }
    var percent = (darkCount * 100) / (s * s);
    var prev5 = Math.abs(Math.floor(percent / 5) * 5 - 50) / 5;
    var next5 = Math.abs(Math.ceil(percent / 5) * 5 - 50) / 5;
    score += Math.min(prev5, next5) * 10;

    return score;
  }

  function encodeMatrix(text) {
    var bytes = utf8Bytes(String(text));
    var version = selectVersion(bytes.length);
    var spec = SPECS[version];
    var size = spec[1];

    var dataCW = buildDataCodewords(bytes, version);
    var finalCW = interleaveBlocks(dataCW, version);

    var baseMat = createMatrix(size);
    placeFunctionPatterns(baseMat, version);
    placeData(baseMat, finalCW, version);

    var bestScore = Infinity;
    var bestMod = null;
    var bestMask = 0;

    for (var mask = 0; mask < 8; mask++) {
      var trial = {
        size: size,
        reserved: baseMat.reserved,
        mod: baseMat.mod.map(function (row) { return row.slice(); })
      };
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          if (!trial.reserved[y][x] && maskBit(mask, x, y)) {
            trial.mod[y][x] ^= 1;
          }
        }
      }
      placeFormatInfo(trial, mask);
      var sc = penaltyScore(trial.mod);
      if (sc < bestScore) {
        bestScore = sc;
        bestMod = trial.mod;
        bestMask = mask;
      }
    }

    return { version: version, size: size, mask: bestMask, modules: bestMod };
  }

  function renderSVG(text, opts) {
    opts = opts || {};
    var margin = typeof opts.margin === "number" ? opts.margin : 4;
    var fg = opts.fg || "#200017";
    var bg = opts.bg || "#FFFFFF";
    var sizePx = opts.size || 240;

    var qr = encodeMatrix(text);
    var total = qr.size + margin * 2;
    var pathParts = [];

    for (var y = 0; y < qr.size; y++) {
      for (var x = 0; x < qr.size; x++) {
        if (qr.modules[y][x] === 1) {
          pathParts.push("M" + (x + margin) + "," + (y + margin) + "h1v1h-1z");
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total + '" ' +
      'width="' + sizePx + '" height="' + sizePx + '" role="img" ' +
      'aria-label="QR Code Pix" shape-rendering="crispEdges">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + bg + '"/>' +
      '<path d="' + pathParts.join("") + '" fill="' + fg + '"/>' +
      "</svg>"
    );
  }

  return {
    encodeMatrix: encodeMatrix,
    renderSVG: renderSVG,
    bchFormatInfo: bchFormatInfo,
    bchVersionInfo: bchVersionInfo,
    SPECS: SPECS
  };
});
