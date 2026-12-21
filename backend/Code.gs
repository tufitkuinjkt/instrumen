/**
 * Google Apps Script Backend untuk Formulir Supervisi PPKB Guru PAI
 * Menyimpan hasil Instrumen 1 dan Instrumen 5 ke Google Sheets
 * serta menyediakan Dashboard Visual (Bagan Umum & Individu)
 * dan migrasi kolom otomatis tanpa menghapus data yang sudah masuk.
 *
 * Cara pasang / pembaruan:
 * 1. Buka Google Spreadsheet Anda -> Extensions -> Apps Script.
 * 2. Hapus kode lama, tempel seluruh kode ini, lalu simpan (Ctrl + S).
 * 3. Pilih fungsi `initSheets` pada toolbar atas lalu klik Run (otomatis
 *    memindahkan isi kolom sheet lama agar urut sesuai form, serta membangun
 *    ulang 4 tab dashboard visual beserta bagannya).
 * 4. Klik Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 */

var SHEET_I1 = 'Resp_Instrumen_1';
var SHEET_I5 = 'Resp_Instrumen_5';
var DASH_UMUM_I1 = 'Dashboard_Umum_I1';
var DASH_INDIVIDU_I1 = 'Dashboard_Individu_I1';
var DASH_UMUM_I5 = 'Dashboard_Umum_I5';
var DASH_INDIVIDU_I5 = 'Dashboard_Individu_I5';

var I1_ITEM_KEYS = [
  'b1_1', 'b1_2', 'b1_3', 'b1_4', 'b1_5', 'b1_6',
  'b2_1', 'b2_2', 'b2_3', 'b2_4', 'b2_5', 'b2_6', 'b2_7', 'b2_8',
  'b2_9', 'b2_10', 'b2_11', 'b2_12', 'b2_13', 'b2_14', 'b2_15',
  'b3_1', 'b3_2', 'b3_3', 'b3_4', 'b3_5', 'b3_6', 'b3_7', 'b3_8', 'b3_9'
];

var I1_ASPECTS = [
  { label: '1A - Suasana positif & inklusif', indices: [0, 1] },
  { label: '1B - Tujuan & relevansi materi', indices: [2, 3] },
  { label: '1C - Keterlibatan awal & rasa ingin tahu', indices: [4, 5] },
  { label: '2A - Pendekatan MODERAT', indices: [6, 7, 8, 9, 10, 11, 12] },
  { label: '2B - Pembelajaran berkesadaran', indices: [13, 14] },
  { label: '2C - Pembelajaran bermakna', indices: [15, 16] },
  { label: '2D - Pembelajaran menggembirakan', indices: [17, 18] },
  { label: '2E - Sumber belajar / media', indices: [19, 20] },
  { label: '3A - Refleksi & pemaknaan', indices: [21, 22, 23] },
  { label: '3B - Aplikasi & transfer belajar', indices: [24, 25] },
  { label: '3C - Umpan balik & penguatan', indices: [26, 27] },
  { label: '3D - Evaluasi pembelajaran', indices: [28] },
  { label: '3E - Menutup sesi dengan jelas', indices: [29] }
];

var I5_ITEMS = [
  { no: 1, text: '1. Nama program atau kegiatan' },
  { no: 2, text: '2. Tujuan kegiatan' },
  { no: 3, text: '3. Jadwal kegiatan' },
  { no: 4, text: '4. Tempat dan waktu kegiatan' },
  { no: 5, text: '5. Struktur program' },
  { no: 6, text: '6. Daftar narasumber, pengajar, peserta' },
  { no: 7, text: '7. Daftar hadir peserta pelatihan' },
  { no: 8, text: '8. Daftar hadir pengajar' },
  { no: 9, text: '9. Semua peserta tes substansi terdaftar di LMS.' },
  { no: 10, text: '10. Pengajar terdaftar di LMS.' },
  { no: 11, text: '11. Setiap kelas berisi maksimal 40 peserta.' },
  { no: 12, text: '12. Setiap kelas memiliki minimal 2 pengajar.' },
  { no: 13, text: '13. Peserta dapat mengakses LMS.' },
  { no: 21, text: '21. Ruang belajar dapat menampung 30–40 peserta.' },
  { no: 22, text: '22. Daya listrik mencukupi kebutuhan laptop pengajar dan peserta.' },
  { no: 23, text: '23. Panitia memiliki ruang sekretariat.' },
  { no: 24, text: '24. Tempat ibadah memadai.' },
  { no: 25, text: '25. Toilet tersedia, kondisi baik dan bersih' },
  { no: 26, text: '26. Meja dan kursi cukup untuk semua pengajar dan peserta.' },
  { no: 27, text: '27. Jaringan internet memadai.' },
  { no: 28, text: '28. Sekretariat memiliki printer, laptop, dan perlengkapan pelatihan.' },
  { no: 29, text: '29. Proyektor LCD dan layar tersedia.' },
  { no: 30, text: '30. Pengeras suara, papan kertas (flipchart), dan spidol tersedia.' },
  { no: 31, text: '31. Steker, stopkontak, dan kabel tersedia.' },
  { no: 32, text: '32. Perlengkapan P3K tersedia.' }
];

// Urutan kolom Resp_Instrumen_5 mengikuti urutan form:
// 1-2: Timestamp, ID
// 3-8: Identitas (Program, Lokasi, Hari/Tanggal, Fasilitator, Supervisor, Ruangan)
// 9-58: Butir 1..32 & Catatan Butir 1..32 (mulai kolom I / indeks 9)
// 59: Catatan Umum (BG)
// 60-68: Ringkasan (BH..BP)
var I5_ITEM_START_COL = 9;
var I5_CATATAN_UMUM_COL = 59; // BG
var I5_RINGKASAN_START_COL = 60; // BH

var I5_SECTIONS = [
  { code: 'A', label: 'A - Isi buku panduan', indices: [0, 1, 2, 3, 4, 5], pctCol: 'BL' },
  { code: 'B', label: 'B - Ketersediaan daftar hadir', indices: [6, 7], pctCol: 'BM' },
  { code: 'C', label: 'C - Pengaturan kelas di LMS', indices: [8, 9, 10, 11, 12], pctCol: 'BN' },
  { code: 'E', label: 'E - Prasarana pelatihan', indices: [13, 14, 15, 16, 17], pctCol: 'BO' },
  { code: 'F', label: 'F - Sarana pelatihan', indices: [18, 19, 20, 21, 22, 23, 24], pctCol: 'BP' }
];

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'lookup' && e.parameter.responseId) {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    return jsonResponse(lookupResponseById(ss, e.parameter.responseId));
  }

  return jsonResponse({
    status: 'ok',
    service: 'Supervisi PPKB Guru PAI API',
    sheets: [
      SHEET_I1,
      DASH_UMUM_I1,
      DASH_INDIVIDU_I1,
      SHEET_I5,
      DASH_UMUM_I5,
      DASH_INDIVIDU_I5
    ],
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: 'error', message: 'Payload kosong.' });
    }

    var payload = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var action = payload.action || 'create';

    if (action === 'lookup') {
      return jsonResponse(lookupResponseById(ss, payload.responseId));
    }

    if (payload.instrument === 'instrumen_1') {
      var sheet1 = ensureResponseSheet(ss, SHEET_I1, getHeadersInstrumen1(), formatInstrumen1Columns);
      if (action === 'update') {
        return jsonResponse(updateInstrumen1(sheet1, payload));
      }
      appendInstrumen1(sheet1, payload);
      ensureDashboardUmumI1(ss, false);
      ensureDashboardIndividuI1(ss, false);
      return jsonResponse({
        status: 'success',
        sheet: SHEET_I1
      });
    }

    if (payload.instrument === 'instrumen_5') {
      var sheet5 = ensureResponseSheet(ss, SHEET_I5, getHeadersInstrumen5(), formatInstrumen5Columns);
      if (action === 'update') {
        return jsonResponse(updateInstrumen5(sheet5, payload));
      }
      appendInstrumen5(sheet5, payload);
      ensureDashboardUmumI5(ss, false);
      ensureDashboardIndividuI5(ss, false);
      return jsonResponse({
        status: 'success',
        sheet: SHEET_I5
      });
    }

    return jsonResponse({
      status: 'error',
      message: 'Jenis instrumen tidak dikenali.'
    });
  } catch (err) {
    return jsonResponse({
      status: 'error',
      message: err && err.message ? err.message : String(err)
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Jalankan fungsi ini untuk:
 * 1. Menyelaraskan & memindahkan kolom isi data lama agar sesuai urutan form terbaru.
 * 2. Membangun ulang 4 tab dashboard visual beserta bagan/grafiknya.
 */
function initSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureResponseSheet(ss, SHEET_I1, getHeadersInstrumen1(), formatInstrumen1Columns);
  ensureResponseSheet(ss, SHEET_I5, getHeadersInstrumen5(), formatInstrumen5Columns);
  ensureDashboardUmumI1(ss, true);
  ensureDashboardIndividuI1(ss, true);
  ensureDashboardUmumI5(ss, true);
  ensureDashboardIndividuI5(ss, true);
}

/**
 * Memastikan sheet respon memiliki header persis seperti `targetHeaders`.
 * Jika urutan header berubah (misal ada kolom baru atau perpindahan posisi),
 * seluruh baris data lama dipetakan ulang dan dipindahkan ke kolom yang sesuai.
 */
function ensureResponseSheet(ss, name, targetHeaders, formatterFn) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }

  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();

  if (lastRow === 0 || lastCol === 0) {
    sheet.appendRow(targetHeaders);
    styleResponseHeader(sheet, targetHeaders.length);
    return sheet;
  }

  var allData = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var oldHeaders = allData[0];

  if (headersMatchExact(oldHeaders, targetHeaders)) {
    return sheet;
  }

  // Peta nama header lama -> indeks kolom lama (beserta alias nama kolom terdahulu)
  var oldIndexMap = {};
  for (var c = 0; c < oldHeaders.length; c++) {
    var rawName = String(oldHeaders[c] || '').trim();
    if (!rawName) continue;
    var norm = normalizeHeaderKey(rawName);
    if (oldIndexMap[norm] === undefined) {
      oldIndexMap[norm] = c;
    }
  }

  var headerAliases = {
    'nama supervisor/observer': ['nama supervisor'],
    'catatan umum supervisor': ['catatan umum', 'catatan tambahan', 'catatan'],
    '% ya bag. a (isi buku panduan)': ['% ya bag. a (buku panduan)'],
    '% ya bag. b (ketersediaan daftar hadir)': ['% ya bag. b (daftar hadir)'],
    '% ya bag. c (pengaturan kelas di lms)': ['% ya bag. c (kelas lms)'],
    '% ya bag. e (prasarana pelatihan)': ['% ya bag. e (prasarana)'],
    '% ya bag. f (sarana pelatihan)': ['% ya bag. f (sarana)']
  };

  for (var itemIdx = 0; itemIdx < I5_ITEMS.length; itemIdx++) {
    var itemInfo = I5_ITEMS[itemIdx];
    headerAliases[normalizeHeaderKey(itemInfo.text)] = [
      'butir ' + itemInfo.no + ' (ya/tidak)'
    ];
  }

  var newMatrix = [targetHeaders];
  for (var r = 1; r < allData.length; r++) {
    var oldRow = allData[r];
    var newRow = [];
    for (var t = 0; t < targetHeaders.length; t++) {
      var targetName = targetHeaders[t];
      var normTarget = normalizeHeaderKey(targetName);
      var srcIdx = oldIndexMap[normTarget];

      if (srcIdx === undefined && headerAliases[normTarget]) {
        var aliases = headerAliases[normTarget];
        for (var a = 0; a < aliases.length; a++) {
          if (oldIndexMap[aliases[a]] !== undefined) {
            srcIdx = oldIndexMap[aliases[a]];
            break;
          }
        }
      }

      var val = srcIdx !== undefined ? oldRow[srcIdx] : '';
      if (targetName.indexOf('%') !== -1 && typeof val === 'string' && val.indexOf('%') !== -1) {
        var parsedPct = parseFloat(val.replace('%', '').replace(',', '.'));
        if (!isNaN(parsedPct)) {
          val = parsedPct / 100;
        }
      }
      newRow.push(val);
    }
    newMatrix.push(newRow);
  }

  sheet.clearContents();
  sheet.clearFormats();
  sheet.getRange(1, 1, newMatrix.length, targetHeaders.length).setValues(newMatrix);
  styleResponseHeader(sheet, targetHeaders.length);

  if (formatterFn && newMatrix.length > 1) {
    formatterFn(sheet, 2, newMatrix.length);
  }

  return sheet;
}

function headersMatchExact(oldHeaders, targetHeaders) {
  if (oldHeaders.length !== targetHeaders.length) return false;
  for (var i = 0; i < targetHeaders.length; i++) {
    if (String(oldHeaders[i] || '').trim() !== targetHeaders[i]) {
      return false;
    }
  }
  return true;
}

function normalizeHeaderKey(str) {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function styleResponseHeader(sheet, colCount) {
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange.setBackground('#1F3864');
  headerRange.setFontColor('#FFFFFF');
  headerRange.setFontWeight('bold');
  sheet.setFrozenRows(1);
}

/* ============================================================================
 * INSTRUMEN 1 – DATA & FORMATTING
 * ============================================================================ */

function getHeadersInstrumen1() {
  var headers = [
    'Timestamp Server',
    'ID Respon',
    'Nama Program/Kegiatan',
    'Lokasi / Penyelenggara',
    'Hari, Tanggal',
    'Nama Fasilitator',
    'Nama Supervisor/Observer',
    'Rata-rata Bag. 1',
    '% Capaian Bag. 1',
    'Rata-rata Bag. 2',
    '% Capaian Bag. 2',
    'Rata-rata Bag. 3',
    '% Capaian Bag. 3',
    'Butir Terisi',
    'Total Skor',
    'Rata-rata Keseluruhan',
    '% Capaian Keseluruhan',
    'Kelebihan',
    'Area yang Perlu Ditingkatkan',
    'Umpan Balik'
  ];

  for (var i = 0; i < I1_ITEM_KEYS.length; i++) {
    var key = I1_ITEM_KEYS[i].toUpperCase();
    headers.push('Skor ' + key);
    headers.push('Catatan ' + key);
  }

  return headers;
}

function buildRowInstrumen1(payload) {
  var id = payload.identity || {};
  var scores = payload.scores || {};
  var notes = payload.notes || {};
  var conc = payload.conclusion || {};
  var summary = payload.summary || {};
  var secs = summary.sections || [];
  var overall = summary.overall || {};

  var s1 = secs[0] || {};
  var s2 = secs[1] || {};
  var s3 = secs[2] || {};

  var row = [
    new Date(),
    payload.responseId || '',
    id.namaProgram || '',
    id.lokasi || '',
    id.hariTanggal || '',
    id.namaFasilitator || '',
    id.namaSupervisor || '',
    toNumericOrBlank(s1.rataRata),
    toRatioOrBlank(s1.persentase),
    toNumericOrBlank(s2.rataRata),
    toRatioOrBlank(s2.persentase),
    toNumericOrBlank(s3.rataRata),
    toRatioOrBlank(s3.persentase),
    overall.butirTerisi || 0,
    overall.totalSkor || 0,
    toNumericOrBlank(overall.rataRata),
    toRatioOrBlank(overall.persentase),
    conc.kelebihan || '',
    conc.areaDitingkatkan || '',
    conc.umpanBalik || ''
  ];

  for (var i = 0; i < I1_ITEM_KEYS.length; i++) {
    var key = I1_ITEM_KEYS[i];
    row.push(scores[key] !== undefined && scores[key] !== null ? Number(scores[key]) : '');
    row.push(notes[key] || '');
  }

  return row;
}

function appendInstrumen1(sheet, payload) {
  var row = buildRowInstrumen1(payload);
  sheet.appendRow(row);
  var lastRow = sheet.getLastRow();
  formatInstrumen1Columns(sheet, lastRow, lastRow);
}

function updateInstrumen1(sheet, payload) {
  var targetRow = findRowByResponseId(sheet, payload.responseId);
  if (targetRow === -1) {
    return { status: 'error', message: 'Nomor responden tidak ditemukan pada Instrumen 1.' };
  }
  var row = buildRowInstrumen1(payload);
  sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
  formatInstrumen1Columns(sheet, targetRow, targetRow);
  return { status: 'success', sheet: SHEET_I1, updated: true };
}

function formatInstrumen1Columns(sheet, startRow, endRow) {
  var numRows = endRow - startRow + 1;
  if (numRows < 1) return;
  sheet.getRange(startRow, 8, numRows, 1).setNumberFormat('0.00');
  sheet.getRange(startRow, 9, numRows, 1).setNumberFormat('0.0%');
  sheet.getRange(startRow, 10, numRows, 1).setNumberFormat('0.00');
  sheet.getRange(startRow, 11, numRows, 1).setNumberFormat('0.0%');
  sheet.getRange(startRow, 12, numRows, 1).setNumberFormat('0.00');
  sheet.getRange(startRow, 13, numRows, 1).setNumberFormat('0.0%');
  sheet.getRange(startRow, 16, numRows, 1).setNumberFormat('0.00');
  sheet.getRange(startRow, 17, numRows, 1).setNumberFormat('0.0%');
}

/* ============================================================================
 * INSTRUMEN 5 – DATA & FORMATTING (URUT SESUAI FORM)
 * ============================================================================ */

function getHeadersInstrumen5() {
  var headers = [
    'Timestamp Server',
    'ID Respon',
    'Nama program/kegiatan',
    'Lokasi / penyelenggara',
    'Hari, tanggal',
    'Nama fasilitator yang diamati',
    'Nama supervisor/observer',
    'Ruangan'
  ];

  for (var i = 0; i < I5_ITEMS.length; i++) {
    var item = I5_ITEMS[i];
    headers.push(item.text);
    headers.push('Catatan Butir ' + item.no);
  }

  headers.push('Catatan Umum Supervisor');
  headers.push('Butir Terjawab');
  headers.push('Total Ya');
  headers.push('Total Tidak');
  headers.push('% Ya Keseluruhan');
  headers.push('% Ya Bag. A (Isi buku panduan)');
  headers.push('% Ya Bag. B (Ketersediaan daftar hadir)');
  headers.push('% Ya Bag. C (Pengaturan kelas di LMS)');
  headers.push('% Ya Bag. E (Prasarana pelatihan)');
  headers.push('% Ya Bag. F (Sarana pelatihan)');

  return headers;
}

function buildRowInstrumen5(payload) {
  var id = payload.identity || {};
  var answers = payload.answers || {};
  var notes = payload.notes || {};
  var summary = payload.summary || {};
  var secs = summary.sections || [];
  var overall = summary.overall || {};

  var secMap = {};
  for (var s = 0; s < secs.length; s++) {
    secMap[secs[s].code] = secs[s];
  }

  function getSecRatio(secCode) {
    var sec = secMap[secCode];
    if (!sec) return '';
    return toRatioOrBlank(sec.persentaseYa);
  }

  var row = [
    new Date(),
    payload.responseId || '',
    id.namaProgram || '',
    id.lokasi || '',
    id.hariTanggal || '',
    id.namaFasilitator || '',
    id.namaSupervisor || '',
    id.ruangan || ''
  ];

  for (var i = 0; i < I5_ITEMS.length; i++) {
    var no = I5_ITEMS[i].no;
    var key = 'adm_' + no;
    row.push(answers[key] || '');
    row.push(notes[key] || '');
  }

  row.push(payload.generalNote || '');
  row.push(overall.terjawab || 0);
  row.push(overall.ya || 0);
  row.push(overall.tidak || 0);
  row.push(toRatioOrBlank(overall.persentaseYa));
  row.push(getSecRatio('A'));
  row.push(getSecRatio('B'));
  row.push(getSecRatio('C'));
  row.push(getSecRatio('E'));
  row.push(getSecRatio('F'));

  return row;
}

function appendInstrumen5(sheet, payload) {
  var row = buildRowInstrumen5(payload);
  sheet.appendRow(row);
  var lastRow = sheet.getLastRow();
  formatInstrumen5Columns(sheet, lastRow, lastRow);
}

function updateInstrumen5(sheet, payload) {
  var targetRow = findRowByResponseId(sheet, payload.responseId);
  if (targetRow === -1) {
    return { status: 'error', message: 'Nomor responden tidak ditemukan pada Instrumen 5.' };
  }
  var row = buildRowInstrumen5(payload);
  sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
  formatInstrumen5Columns(sheet, targetRow, targetRow);
  return { status: 'success', sheet: SHEET_I5, updated: true };
}

/* ============================================================================
 * TRACKING & PENCARIAN NOMOR RESPONDEN
 * ============================================================================ */

function findRowByResponseId(sheet, responseId) {
  var needle = String(responseId || '').trim().toUpperCase();
  if (!needle || !sheet) return -1;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  var ids = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toUpperCase() === needle) {
      return i + 2;
    }
  }
  return -1;
}

function lookupResponseById(ss, responseId) {
  var target = String(responseId || '').trim();
  if (!target) {
    return { status: 'error', message: 'Nomor responden wajib diisi.' };
  }

  var sheet1 = ss.getSheetByName(SHEET_I1);
  var rowIdx1 = findRowByResponseId(sheet1, target);
  if (rowIdx1 !== -1) {
    var row1 = sheet1.getRange(rowIdx1, 1, 1, getHeadersInstrumen1().length).getValues()[0];
    var scores = {};
    var notes1 = {};
    for (var i = 0; i < I1_ITEM_KEYS.length; i++) {
      var key1 = I1_ITEM_KEYS[i];
      var rawScore = row1[20 + i * 2];
      if (rawScore !== '' && rawScore !== null && !isNaN(Number(rawScore))) {
        scores[key1] = Number(rawScore);
      }
      var note1 = cellToText(ss, row1[21 + i * 2]);
      if (note1) notes1[key1] = note1;
    }

    return {
      status: 'success',
      instrument: 'instrumen_1',
      data: {
        responseId: cellToText(ss, row1[1]),
        identity: {
          namaProgram: cellToText(ss, row1[2]),
          lokasi: cellToText(ss, row1[3]),
          hariTanggal: cellToText(ss, row1[4]),
          namaFasilitator: cellToText(ss, row1[5]),
          namaSupervisor: cellToText(ss, row1[6])
        },
        scores: scores,
        notes: notes1,
        conclusion: {
          kelebihan: cellToText(ss, row1[17]),
          areaDitingkatkan: cellToText(ss, row1[18]),
          umpanBalik: cellToText(ss, row1[19])
        }
      }
    };
  }

  var sheet5 = ss.getSheetByName(SHEET_I5);
  if (sheet5) {
    sheet5 = ensureResponseSheet(ss, SHEET_I5, getHeadersInstrumen5(), formatInstrumen5Columns);
    var rowIdx5 = findRowByResponseId(sheet5, target);
    if (rowIdx5 !== -1) {
      var row5 = sheet5.getRange(rowIdx5, 1, 1, getHeadersInstrumen5().length).getValues()[0];
      var answers = {};
      var notes5 = {};
      for (var j = 0; j < I5_ITEMS.length; j++) {
        var no = I5_ITEMS[j].no;
        var key5 = 'adm_' + no;
        var ans = cellToText(ss, row5[8 + j * 2]);
        if (ans) answers[key5] = ans;
        var note5 = cellToText(ss, row5[9 + j * 2]);
        if (note5) notes5[key5] = note5;
      }

      return {
        status: 'success',
        instrument: 'instrumen_5',
        data: {
          responseId: cellToText(ss, row5[1]),
          identity: {
            namaProgram: cellToText(ss, row5[2]),
            lokasi: cellToText(ss, row5[3]),
            hariTanggal: cellToText(ss, row5[4]),
            namaFasilitator: cellToText(ss, row5[5]),
            namaSupervisor: cellToText(ss, row5[6]),
            ruangan: cellToText(ss, row5[7])
          },
          answers: answers,
          notes: notes5,
          generalNote: cellToText(ss, row5[58])
        }
      };
    }
  }

  return {
    status: 'error',
    message: 'Nomor responden "' + target + '" tidak ditemukan di database.'
  };
}

function cellToText(ss, val) {
  if (val === undefined || val === null) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, ss.getSpreadsheetTimeZone(), 'dd/MM/yyyy');
  }
  return String(val);
}

function formatInstrumen5Columns(sheet, startRow, endRow) {
  var numRows = endRow - startRow + 1;
  if (numRows < 1) return;
  sheet.getRange(startRow, 60, numRows, 3).setNumberFormat('0');
  sheet.getRange(startRow, 63, numRows, 6).setNumberFormat('0.0%');
}

/* ============================================================================
 * BAGIAN DASHBOARD VISUAL & BAGAN (UMUM & INDIVIDU)
 * ============================================================================ */

function ensureDashboardUmumI1(ss, forceRebuild) {
  var sheet = ss.getSheetByName(DASH_UMUM_I1);
  if (sheet && !forceRebuild) return sheet;

  sheet = prepareDashboardSheet(ss, DASH_UMUM_I1);
  setBanner(
    sheet,
    'DASHBOARD UMUM – INSTRUMEN 1 (OBSERVASI TATAP MUKA DI KELAS)',
    'Rekapitulasi seluruh responden secara agregat (otomatis terbarui saat data baru masuk).',
    4
  );

  // KPI Ringkasan Umum (Row 4-7)
  styleTableHeader(sheet.getRange('A4:B4'), ['Indikator Umum', 'Nilai']);
  sheet.getRange('A5:A7').setValues([
    ['Total Observasi Masuk'],
    ['Rata-rata Skor Keseluruhan (1–4)'],
    ['Rata-rata Persentase Capaian']
  ]);
  sheet.getRange('B5').setFormula("=COUNTA('" + SHEET_I1 + "'!B2:B)");
  sheet.getRange('B6').setFormula("=IFERROR(AVERAGE('" + SHEET_I1 + "'!P2:P), 0)");
  sheet.getRange('B7').setFormula("=IFERROR(AVERAGE('" + SHEET_I1 + "'!Q2:Q), 0)");
  sheet.getRange('B5').setNumberFormat('0');
  sheet.getRange('B6').setNumberFormat('0.00');
  sheet.getRange('B7').setNumberFormat('0.0%');
  styleDataBlock(sheet.getRange('A5:B7'));

  // Tabel 1: Rata-rata per Bagian (Row 9-12)
  styleTableHeader(sheet.getRange('A9:C9'), ['Bagian', 'Rata-rata Skor', 'Rata-rata Capaian']);
  sheet.getRange('A10:C12').setValues([
    ['Bagian 1: Kegiatan Awal', "=IFERROR(AVERAGE('" + SHEET_I1 + "'!H2:H), 0)", "=IFERROR(AVERAGE('" + SHEET_I1 + "'!I2:I), 0)"],
    ['Bagian 2: Kegiatan Inti', "=IFERROR(AVERAGE('" + SHEET_I1 + "'!J2:J), 0)", "=IFERROR(AVERAGE('" + SHEET_I1 + "'!K2:K), 0)"],
    ['Bagian 3: Kegiatan Penutup', "=IFERROR(AVERAGE('" + SHEET_I1 + "'!L2:L), 0)", "=IFERROR(AVERAGE('" + SHEET_I1 + "'!M2:M), 0)"]
  ]);
  sheet.getRange('B10:B12').setNumberFormat('0.00');
  sheet.getRange('C10:C12').setNumberFormat('0.0%');
  styleDataBlock(sheet.getRange('A10:C12'));

  // Tabel 2: Rata-rata per Aspek (13 Aspek, Row 14-27)
  styleTableHeader(sheet.getRange('A14:B14'), ['Aspek Observasi (13 Aspek)', 'Rata-rata Skor']);
  var aspectRows = [];
  for (var a = 0; a < I1_ASPECTS.length; a++) {
    var aspect = I1_ASPECTS[a];
    var colRefs = [];
    for (var j = 0; j < aspect.indices.length; j++) {
      var colLet = colLetter(21 + aspect.indices[j] * 2);
      colRefs.push("'" + SHEET_I1 + "'!" + colLet + '2:' + colLet);
    }
    aspectRows.push([aspect.label, '=IFERROR(AVERAGE(' + colRefs.join(', ') + '), 0)']);
  }
  sheet.getRange(15, 1, aspectRows.length, 2).setValues(aspectRows);
  sheet.getRange(15, 2, aspectRows.length, 1).setNumberFormat('0.00');
  styleDataBlock(sheet.getRange(15, 1, aspectRows.length, 2));

  // Tabel 3: Rekap per Fasilitator (Row 30+)
  sheet.getRange('A29').setValue('Rekapitulasi Rata-rata per Fasilitator').setFontWeight('bold').setFontColor('#1F3864');
  sheet.getRange('A30').setFormula(
    '=IFERROR(QUERY(\'' + SHEET_I1 + '\'!A:Q, "SELECT F, AVG(P), AVG(Q), COUNT(B) WHERE F <> \'\' GROUP BY F ORDER BY AVG(P) DESC LABEL F \'Nama Fasilitator\', AVG(P) \'Rata-rata Skor\', AVG(Q) \'Rata-rata % Capaian\', COUNT(B) \'Jml Observasi\'", 1), "Belum ada data")'
  );
  sheet.getRange('A30:D30').setBackground('#1F3864').setFontColor('#FFFFFF').setFontWeight('bold');
  sheet.getRange('B31:B60').setNumberFormat('0.00');
  sheet.getRange('C31:C60').setNumberFormat('0.0%');
  sheet.getRange('D31:D60').setNumberFormat('0');

  sheet.setColumnWidth(1, 290);
  sheet.setColumnWidth(2, 130);
  sheet.setColumnWidth(3, 145);
  sheet.setColumnWidth(4, 120);

  // Bagan 1: Skor per Bagian (Umum)
  var chart1 = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sheet.getRange('A9:B12'))
    .setNumHeaders(1)
    .setOption('title', 'Rata-rata Skor per Bagian (Umum)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#1F3864'])
    .setOption('vAxis', { minValue: 0, maxValue: 4, title: 'Skor (1–4)' })
    .setPosition(4, 6, 0, 0)
    .build();
  sheet.insertChart(chart1);

  // Bagan 2: Profil 13 Aspek (Umum)
  var chart2 = sheet.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sheet.getRange('A14:B27'))
    .setNumHeaders(1)
    .setOption('title', 'Profil Rata-rata Skor per Aspek (Seluruh Observasi)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#2B4C8C'])
    .setOption('hAxis', { minValue: 0, maxValue: 4, title: 'Rata-rata Skor (1–4)' })
    .setPosition(18, 6, 0, 0)
    .build();
  sheet.insertChart(chart2);

  // Bagan 3: Perbandingan antar Fasilitator (Umum)
  var chart3 = sheet.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sheet.getRange('A30:B55'))
    .setNumHeaders(1)
    .setOption('title', 'Perbandingan Rata-rata Skor antar Fasilitator')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#059669'])
    .setOption('hAxis', { minValue: 0, maxValue: 4, title: 'Rata-rata Skor (1–4)' })
    .setPosition(34, 6, 0, 0)
    .build();
  sheet.insertChart(chart3);

  return sheet;
}

function ensureDashboardIndividuI1(ss, forceRebuild) {
  var sheet = ss.getSheetByName(DASH_INDIVIDU_I1);
  if (sheet && !forceRebuild) return sheet;

  sheet = prepareDashboardSheet(ss, DASH_INDIVIDU_I1);
  setBanner(
    sheet,
    'DASHBOARD INDIVIDU – INSTRUMEN 1 (DETAIL PER RESPONDEN)',
    'Pilih ID Respon pada sel kuning B4, atau biarkan kosong untuk otomatis menampilkan respon terbaru.',
    4
  );

  // Selector Responden (Row 4-6)
  sheet.getRange('A4:A6').setValues([
    ['Pilih ID Respon (Dropdown)'],
    ['ID Respon Aktif'],
    ['Baris Sumber']
  ]).setFontWeight('bold').setBackground('#D9E2F3');
  sheet.getRange('B4').setBackground('#FFF2CC').setFontWeight('bold');
  sheet.getRange('C4').setValue('← Pilih ID dari daftar (kosong = terbaru)').setFontColor('#475569').setFontStyle('italic');

  var respSheet = ss.getSheetByName(SHEET_I1);
  if (respSheet) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInRange(respSheet.getRange('B2:B'), true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange('B4').setDataValidation(rule);
  }

  sheet.getRange('B5').setFormula(
    '=IF(LEN(B4)>0, B4, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$B$2:$B, COUNTA(\'' + SHEET_I1 + '\'!$B$2:$B)), ""))'
  );
  sheet.getRange('B6').setFormula('=IFERROR(MATCH(B5, \'' + SHEET_I1 + '\'!$B:$B, 0), 0)');
  styleDataBlock(sheet.getRange('B4:B6'));

  // Identitas Individu (Row 8-13)
  styleTableHeader(sheet.getRange('A8:B8'), ['Identitas Responden', 'Keterangan']);
  sheet.getRange('A9:B13').setValues([
    ['Nama Program/Kegiatan', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$C:$C, $B$6), "-")'],
    ['Lokasi / Penyelenggara', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$D:$D, $B$6), "-")'],
    ['Hari, Tanggal', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$E:$E, $B$6), "-")'],
    ['Nama Fasilitator', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$F:$F, $B$6), "-")'],
    ['Nama Supervisor/Observer', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$G:$G, $B$6), "-")']
  ]);
  styleDataBlock(sheet.getRange('A9:B13'));

  // Tabel Skor Individu per Bagian (Row 15-19)
  styleTableHeader(sheet.getRange('A15:C15'), ['Bagian', 'Rata-rata Skor', 'Capaian (%)']);
  sheet.getRange('A16:C19').setValues([
    ['Bagian 1: Kegiatan Awal', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$H:$H, $B$6), 0), 0)', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$I:$I, $B$6), 0), 0)'],
    ['Bagian 2: Kegiatan Inti', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$J:$J, $B$6), 0), 0)', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$K:$K, $B$6), 0), 0)'],
    ['Bagian 3: Kegiatan Penutup', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$L:$L, $B$6), 0), 0)', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$M:$M, $B$6), 0), 0)'],
    ['Keseluruhan', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$P:$P, $B$6), 0), 0)', '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I1 + '\'!$Q:$Q, $B$6), 0), 0)']
  ]);
  sheet.getRange('B16:B19').setNumberFormat('0.00');
  sheet.getRange('C16:C19').setNumberFormat('0.0%');
  styleDataBlock(sheet.getRange('A16:C18'));
  sheet.getRange('A19:C19').setBackground('#E2EFDA').setFontWeight('bold').setBorder(true, true, true, true, true, true);

  // Tabel Skor Individu per Aspek (Row 21-34)
  styleTableHeader(sheet.getRange('A21:B21'), ['Aspek Observasi (Individu)', 'Skor Aspek']);
  var indivAspectRows = [];
  for (var a = 0; a < I1_ASPECTS.length; a++) {
    var aspect = I1_ASPECTS[a];
    var idxArgs = [];
    for (var j = 0; j < aspect.indices.length; j++) {
      var colLet = colLetter(21 + aspect.indices[j] * 2);
      idxArgs.push('INDEX(\'' + SHEET_I1 + '\'!$' + colLet + ':$' + colLet + ', $B$6)');
    }
    indivAspectRows.push([
      aspect.label,
      '=IF($B$6>0, IFERROR(AVERAGE(' + idxArgs.join(', ') + '), 0), 0)'
    ]);
  }
  sheet.getRange(22, 1, indivAspectRows.length, 2).setValues(indivAspectRows);
  sheet.getRange(22, 2, indivAspectRows.length, 1).setNumberFormat('0.00');
  styleDataBlock(sheet.getRange(22, 1, indivAspectRows.length, 2));

  // Kesimpulan & Rekomendasi Individu (Row 36-39)
  styleTableHeader(sheet.getRange('A36:B36'), ['Kesimpulan & Rekomendasi Umum', 'Catatan Observer']);
  sheet.getRange('A37:B39').setValues([
    ['Kelebihan', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$R:$R, $B$6), "-")'],
    ['Area yang perlu ditingkatkan', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$S:$S, $B$6), "-")'],
    ['Umpan balik', '=IF($B$6>0, INDEX(\'' + SHEET_I1 + '\'!$T:$T, $B$6), "-")']
  ]);
  styleDataBlock(sheet.getRange('A37:B39'));
  sheet.getRange('B37:B39').setWrap(true);

  sheet.setColumnWidth(1, 290);
  sheet.setColumnWidth(2, 220);
  sheet.setColumnWidth(3, 140);

  // Bagan 1 Individu: Skor per Bagian
  var chart1 = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sheet.getRange('A15:B18'))
    .setNumHeaders(1)
    .setOption('title', 'Skor Individu per Bagian (Skala 1–4)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#1F3864'])
    .setOption('vAxis', { minValue: 0, maxValue: 4, title: 'Skor (1–4)' })
    .setPosition(4, 5, 0, 0)
    .build();
  sheet.insertChart(chart1);

  // Bagan 2 Individu: Profil Skor 13 Aspek
  var chart2 = sheet.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sheet.getRange('A21:B34'))
    .setNumHeaders(1)
    .setOption('title', 'Profil Skor Individu per Aspek (13 Aspek)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#059669'])
    .setOption('hAxis', { minValue: 0, maxValue: 4, title: 'Skor Aspek (1–4)' })
    .setPosition(19, 5, 0, 0)
    .build();
  sheet.insertChart(chart2);

  return sheet;
}

function ensureDashboardUmumI5(ss, forceRebuild) {
  var sheet = ss.getSheetByName(DASH_UMUM_I5);
  if (sheet && !forceRebuild) return sheet;

  sheet = prepareDashboardSheet(ss, DASH_UMUM_I5);
  setBanner(
    sheet,
    'DASHBOARD UMUM – INSTRUMEN 5 (ADMINISTRASI & SARANA PRASARANA)',
    'Rekapitulasi pemenuhan seluruh supervisi secara agregat (otomatis terbarui saat data baru masuk).',
    5
  );

  // KPI Umum (Row 4-8)
  styleTableHeader(sheet.getRange('A4:B4'), ['Indikator Umum', 'Nilai']);
  sheet.getRange('A5:A8').setValues([
    ['Total Supervisi Masuk'],
    ['Total Jawaban Ya (Seluruh Butir)'],
    ['Total Jawaban Tidak (Seluruh Butir)'],
    ['Rata-rata % Pemenuhan Keseluruhan']
  ]);
  sheet.getRange('B5').setFormula("=COUNTA('" + SHEET_I5 + "'!B2:B)");
  sheet.getRange('B6').setFormula("=IFERROR(SUM('" + SHEET_I5 + "'!BI2:BI), 0)");
  sheet.getRange('B7').setFormula("=IFERROR(SUM('" + SHEET_I5 + "'!BJ2:BJ), 0)");
  sheet.getRange('B8').setFormula("=IFERROR(B6/(B6+B7), 0)");
  sheet.getRange('B5:B7').setNumberFormat('0');
  sheet.getRange('B8').setNumberFormat('0.0%');
  styleDataBlock(sheet.getRange('A5:B8'));

  // Tabel 1: Rata-rata Pemenuhan per Bagian (Row 10-15)
  styleTableHeader(sheet.getRange('A10:D10'), ['Bagian', 'Rata-rata % Ya', 'Total Ya', 'Total Tidak']);
  var secRows = [];
  for (var s = 0; s < I5_SECTIONS.length; s++) {
    var sec = I5_SECTIONS[s];
    var yaParts = [];
    var tidakParts = [];
    for (var k = 0; k < sec.indices.length; k++) {
      var colLet = colLetter(I5_ITEM_START_COL + sec.indices[k] * 2);
      yaParts.push("COUNTIF('" + SHEET_I5 + "'!" + colLet + '2:' + colLet + ',"Ya")');
      tidakParts.push("COUNTIF('" + SHEET_I5 + "'!" + colLet + '2:' + colLet + ',"Tidak")');
    }
    var rowNum = 11 + s;
    secRows.push([
      sec.label,
      '=IFERROR(C' + rowNum + '/(C' + rowNum + '+D' + rowNum + '), 0)',
      '=' + yaParts.join('+'),
      '=' + tidakParts.join('+')
    ]);
  }
  sheet.getRange(11, 1, secRows.length, 4).setValues(secRows);
  sheet.getRange('B11:B15').setNumberFormat('0.0%');
  sheet.getRange('C11:D15').setNumberFormat('0');
  styleDataBlock(sheet.getRange('A11:D15'));

  // Tabel 2: Komposisi Ya vs Tidak untuk Pie Chart (Row 17-19)
  styleTableHeader(sheet.getRange('A17:B17'), ['Status Pemenuhan', 'Jumlah']);
  sheet.getRange('A18:B19').setValues([
    ['Ya (Terpenuhi)', '=B6'],
    ['Tidak (Belum Terpenuhi)', '=B7']
  ]);
  sheet.getRange('B18:B19').setNumberFormat('0');
  styleDataBlock(sheet.getRange('A18:B19'));

  // Tabel 3: Rekap per Fasilitator (Row 22+)
  sheet.getRange('A21').setValue('Rekapitulasi Pemenuhan per Fasilitator').setFontWeight('bold').setFontColor('#1F3864');
  sheet.getRange('A22').setFormula(
    '=IFERROR(QUERY(\'' + SHEET_I5 + '\'!A:BP, "SELECT F, AVG(BK), SUM(BI), SUM(BJ) WHERE F <> \'\' GROUP BY F ORDER BY AVG(BK) DESC LABEL F \'Nama Fasilitator\', AVG(BK) \'Rata-rata % Ya\', SUM(BI) \'Total Ya\', SUM(BJ) \'Total Tidak\'", 1), "Belum ada data")'
  );
  sheet.getRange('A22:D22').setBackground('#1F3864').setFontColor('#FFFFFF').setFontWeight('bold');
  sheet.getRange('B23:B46').setNumberFormat('0.0%');
  sheet.getRange('C23:D46').setNumberFormat('0');

  // Tabel 4: Rekap per Ruangan (Row 49+)
  sheet.getRange('A48').setValue('Rekapitulasi Pemenuhan per Ruangan').setFontWeight('bold').setFontColor('#1F3864');
  sheet.getRange('A49').setFormula(
    '=IFERROR(QUERY(\'' + SHEET_I5 + '\'!A:BP, "SELECT H, AVG(BK), COUNT(B) WHERE H <> \'\' GROUP BY H ORDER BY AVG(BK) DESC LABEL H \'Ruangan\', AVG(BK) \'Rata-rata % Ya\', COUNT(B) \'Jml Supervisi\'", 1), "Belum ada data")'
  );
  sheet.getRange('A49:C49').setBackground('#1F3864').setFontColor('#FFFFFF').setFontWeight('bold');
  sheet.getRange('B50:B75').setNumberFormat('0.0%');
  sheet.getRange('C50:C75').setNumberFormat('0');

  sheet.setColumnWidth(1, 260);
  sheet.setColumnWidth(2, 130);
  sheet.setColumnWidth(3, 100);
  sheet.setColumnWidth(4, 110);

  // Bagan 1: Persentase Pemenuhan per Bagian
  var chart1 = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sheet.getRange('A10:B15'))
    .setNumHeaders(1)
    .setOption('title', 'Persentase Pemenuhan (% Ya) per Bagian (Umum)')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#1F3864'])
    .setOption('vAxis', { minValue: 0, maxValue: 1, format: '0%', title: '% Terpenuhi' })
    .setPosition(4, 6, 0, 0)
    .build();
  sheet.insertChart(chart1);

  // Bagan 2: Pie Donut Ya vs Tidak Keseluruhan
  var chart2 = sheet.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(sheet.getRange('A17:B19'))
    .setNumHeaders(1)
    .setOption('title', 'Proporsi Keseluruhan: Ya vs Tidak')
    .setOption('pieHole', 0.45)
    .setOption('colors', ['#059669', '#E11D48'])
    .setOption('legend', { position: 'right' })
    .setPosition(18, 6, 0, 0)
    .build();
  sheet.insertChart(chart2);

  // Bagan 3: Perbandingan % Ya per Fasilitator
  var chart3 = sheet.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sheet.getRange('A22:B46'))
    .setNumHeaders(1)
    .setOption('title', 'Perbandingan % Pemenuhan per Fasilitator')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#059669'])
    .setOption('hAxis', { minValue: 0, maxValue: 1, format: '0%', title: '% Pemenuhan' })
    .setPosition(33, 6, 0, 0)
    .build();
  sheet.insertChart(chart3);

  // Bagan 4: Perbandingan % Ya per Ruangan
  var chart4 = sheet.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(sheet.getRange('A49:B75'))
    .setNumHeaders(1)
    .setOption('title', 'Perbandingan % Pemenuhan per Ruangan')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#2B4C8C'])
    .setOption('hAxis', { minValue: 0, maxValue: 1, format: '0%', title: '% Pemenuhan' })
    .setPosition(48, 6, 0, 0)
    .build();
  sheet.insertChart(chart4);

  return sheet;
}

function ensureDashboardIndividuI5(ss, forceRebuild) {
  var sheet = ss.getSheetByName(DASH_INDIVIDU_I5);
  if (sheet && !forceRebuild) return sheet;

  sheet = prepareDashboardSheet(ss, DASH_INDIVIDU_I5);
  setBanner(
    sheet,
    'DASHBOARD INDIVIDU – INSTRUMEN 5 (DETAIL PER RESPONDEN)',
    'Pilih ID Respon pada sel kuning B4, atau biarkan kosong untuk otomatis menampilkan respon terbaru.',
    4
  );

  // Selector Responden (Row 4-6)
  sheet.getRange('A4:A6').setValues([
    ['Pilih ID Respon (Dropdown)'],
    ['ID Respon Aktif'],
    ['Baris Sumber']
  ]).setFontWeight('bold').setBackground('#D9E2F3');
  sheet.getRange('B4').setBackground('#FFF2CC').setFontWeight('bold');
  sheet.getRange('C4').setValue('← Pilih ID dari daftar (kosong = terbaru)').setFontColor('#475569').setFontStyle('italic');

  var respSheet = ss.getSheetByName(SHEET_I5);
  if (respSheet) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInRange(respSheet.getRange('B2:B'), true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange('B4').setDataValidation(rule);
  }

  sheet.getRange('B5').setFormula(
    '=IF(LEN(B4)>0, B4, IFERROR(INDEX(\'' + SHEET_I5 + '\'!$B$2:$B, COUNTA(\'' + SHEET_I5 + '\'!$B$2:$B)), ""))'
  );
  sheet.getRange('B6').setFormula('=IFERROR(MATCH(B5, \'' + SHEET_I5 + '\'!$B:$B, 0), 0)');
  styleDataBlock(sheet.getRange('B4:B6'));

  // Identitas Responden (Row 8-14, urutan sama persis dengan form)
  styleTableHeader(sheet.getRange('A8:B8'), ['Identitas Responden', 'Keterangan']);
  sheet.getRange('A9:B14').setValues([
    ['Nama Program/Kegiatan', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$C:$C, $B$6), "-")'],
    ['Lokasi / Penyelenggara', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$D:$D, $B$6), "-")'],
    ['Hari, Tanggal', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$E:$E, $B$6), "-")'],
    ['Nama Fasilitator', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$F:$F, $B$6), "-")'],
    ['Nama Supervisor/Observer', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$G:$G, $B$6), "-")'],
    ['Ruangan', '=IF($B$6>0, INDEX(\'' + SHEET_I5 + '\'!$H:$H, $B$6), "-")']
  ]);
  styleDataBlock(sheet.getRange('A9:B14'));

  // Tabel Pemenuhan Individu per Bagian (Row 16-22)
  styleTableHeader(sheet.getRange('A16:D16'), ['Bagian', '% Ya', 'Ya', 'Tidak']);
  var indivRows = [];
  for (var s = 0; s < I5_SECTIONS.length; s++) {
    var sec = I5_SECTIONS[s];
    var yaExpr = [];
    var tidakExpr = [];
    for (var k = 0; k < sec.indices.length; k++) {
      var colLet = colLetter(I5_ITEM_START_COL + sec.indices[k] * 2);
      yaExpr.push('IF(INDEX(\'' + SHEET_I5 + '\'!$' + colLet + ':$' + colLet + ',$B$6)="Ya",1,0)');
      tidakExpr.push('IF(INDEX(\'' + SHEET_I5 + '\'!$' + colLet + ':$' + colLet + ',$B$6)="Tidak",1,0)');
    }
    indivRows.push([
      sec.label,
      '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I5 + '\'!$' + sec.pctCol + ':$' + sec.pctCol + ', $B$6), 0), 0)',
      '=IF($B$6>0, ' + yaExpr.join('+') + ', 0)',
      '=IF($B$6>0, ' + tidakExpr.join('+') + ', 0)'
    ]);
  }
  sheet.getRange(17, 1, indivRows.length, 4).setValues(indivRows);
  sheet.getRange('A22:D22').setValues([[
    'Total Keseluruhan',
    '=IF($B$6>0, IFERROR(INDEX(\'' + SHEET_I5 + '\'!$BK:$BK, $B$6), 0), 0)',
    '=SUM(C17:C21)',
    '=SUM(D17:D21)'
  ]]);
  sheet.getRange('B17:B22').setNumberFormat('0.0%');
  sheet.getRange('C17:D22').setNumberFormat('0');
  styleDataBlock(sheet.getRange('A17:D21'));
  sheet.getRange('A22:D22').setBackground('#E2EFDA').setFontWeight('bold').setBorder(true, true, true, true, true, true);

  // Tabel Komposisi Ya vs Tidak Individu (Row 24-26)
  styleTableHeader(sheet.getRange('A24:B24'), ['Status (Individu)', 'Jumlah Butir']);
  sheet.getRange('A25:B26').setValues([
    ['Ya (Terpenuhi)', '=C22'],
    ['Tidak (Belum Terpenuhi)', '=D22']
  ]);
  sheet.getRange('B25:B26').setNumberFormat('0');
  styleDataBlock(sheet.getRange('A25:B26'));

  // Catatan Umum Individu (Row 28-29)
  styleTableHeader(sheet.getRange('A28:B28'), ['Catatan Umum Supervisor', 'Keterangan']);
  sheet.getRange('A29:B29').setValues([
    ['Catatan Tambahan', '=IF($B$6>0, IF(LEN(INDEX(\'' + SHEET_I5 + '\'!$BG:$BG, $B$6))>0, INDEX(\'' + SHEET_I5 + '\'!$BG:$BG, $B$6), "-"), "-")']
  ]);
  styleDataBlock(sheet.getRange('A29:B29'));
  sheet.getRange('B29').setWrap(true);

  sheet.setColumnWidth(1, 260);
  sheet.setColumnWidth(2, 220);
  sheet.setColumnWidth(3, 95);
  sheet.setColumnWidth(4, 95);

  // Bagan 1 Individu: % Ya per Bagian
  var chart1 = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(sheet.getRange('A16:B21'))
    .setNumHeaders(1)
    .setOption('title', 'Persentase Pemenuhan (% Ya) Individu per Bagian')
    .setOption('legend', { position: 'none' })
    .setOption('colors', ['#1F3864'])
    .setOption('vAxis', { minValue: 0, maxValue: 1, format: '0%', title: '% Terpenuhi' })
    .setPosition(4, 6, 0, 0)
    .build();
  sheet.insertChart(chart1);

  // Bagan 2 Individu: Pie Donut Ya vs Tidak
  var chart2 = sheet.newChart()
    .setChartType(Charts.ChartType.PIE)
    .addRange(sheet.getRange('A24:B26'))
    .setNumHeaders(1)
    .setOption('title', 'Proporsi Pemenuhan Individu: Ya vs Tidak')
    .setOption('pieHole', 0.45)
    .setOption('colors', ['#059669', '#E11D48'])
    .setOption('legend', { position: 'right' })
    .setPosition(19, 6, 0, 0)
    .build();
  sheet.insertChart(chart2);

  return sheet;
}

/* ============================================================================
 * HELPER STYLING & UTILITAS
 * ============================================================================ */

function prepareDashboardSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  } else {
    var existingCharts = sheet.getCharts();
    for (var i = 0; i < existingCharts.length; i++) {
      sheet.removeChart(existingCharts[i]);
    }
    sheet.clear();
  }
  sheet.setHiddenGridlines(false);
  return sheet;
}

function setBanner(sheet, title, subtitle, spanCols) {
  sheet.getRange(1, 1, 1, spanCols).merge()
    .setValue(title)
    .setBackground('#1F3864')
    .setFontColor('#FFFFFF')
    .setFontSize(12)
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);

  sheet.getRange(2, 1, 1, spanCols).merge()
    .setValue(subtitle)
    .setBackground('#D9E2F3')
    .setFontColor('#1E293B')
    .setFontSize(9)
    .setFontStyle('italic');
}

function styleTableHeader(range, labels) {
  range.setValues([labels]);
  range.setBackground('#1F3864');
  range.setFontColor('#FFFFFF');
  range.setFontWeight('bold');
}

function styleDataBlock(range) {
  range.setBorder(true, true, true, true, true, true, '#CBD5E1', SpreadsheetApp.BorderStyle.SOLID);
  range.setVerticalAlignment('middle');
}

function colLetter(colNum) {
  var letter = '';
  var temp = colNum;
  while (temp > 0) {
    var rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - rem - 1) / 26);
  }
  return letter;
}

function toNumericOrBlank(val) {
  if (val === undefined || val === null || val === '') return '';
  var num = Number(val);
  return isNaN(num) ? '' : num;
}

function toRatioOrBlank(percentVal) {
  if (percentVal === undefined || percentVal === null || percentVal === '') return '';
  var num = Number(percentVal);
  return isNaN(num) ? '' : num / 100;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
