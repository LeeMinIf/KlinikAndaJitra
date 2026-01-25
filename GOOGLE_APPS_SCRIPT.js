const SPREADSHEET_ID = "1SN0ktJ9IeU4te2AdVytK8Zl7LZV8XLRQRPzPDwRmw6Q";
const SHEET_NAME = "Temujanji_1";
const NOTIFY_EMAIL = "info@rubix.com.my";

// Header columns
const HEADERS = [
  'Tarikh Hantar',
  'No. Rujukan',
  'Nama',
  'No. IC',
  'No. Telefon',
  'Email',
  'Jantina',
  'Tarikh Lahir',
  'Alamat',
  'Perkhidmatan',
  'Gejala',
  'Insurans',
  'Syarikat Insurans',
  'Tarikh Temujanji',
  'Masa Temujanji',
  'Nota Tambahan'
];

function doPost(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    const data = JSON.parse(e.postData.contents);

    // Auto-create headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);

      // Style header row
      const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#1a237e');
      headerRange.setFontColor('#ffffff');
      headerRange.setHorizontalAlignment('center');

      // Freeze header row
      sheet.setFrozenRows(1);

      // Set auto filter on header row
      const dataRange = sheet.getRange(1, 1, 1, HEADERS.length);
      dataRange.createFilter();
    }

    const rowData = [
      new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }),
      data.refNumber,
      data.fullName.toUpperCase(),
      data.icNumber,
      data.phone,
      data.email || '-',
      data.gender,
      data.dob,
      data.address || '-',
      data.serviceType,
      data.symptoms || '-',
      data.hasInsurance,
      data.insuranceCompany || '-',
      data.appointmentDate,
      data.appointmentTime,
      data.additionalNotes || '-'
    ];

    // Insert data di baris 2 (selepas header) supaya data terbaru di atas
    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, rowData.length).setValues([rowData]);
    sheet.autoResizeColumns(1, HEADERS.length);

    // Hantar email notifikasi ke klinik
    if (NOTIFY_EMAIL) sendClinicNotification(data);

    // Hantar email konfirmasi ke pesakit (jika ada email)
    if (data.email) sendPatientConfirmation(data);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: 'Data saved successfully' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Convert 24h to 12h format with AM/PM
function formatTime12h(time24) {
  const [hours, minutes] = time24.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

function sendClinicNotification(data) {
  const serviceLabels = {
    'pemeriksaan': 'Pemeriksaan Kesihatan',
    'rawatan': 'Rawatan Umum',
    'ultrasound': 'Ultrasound',
    'makmal': 'Ujian Makmal',
    'imunisasi': 'Imunisasi',
    'lain': 'Lain-lain'
  };

  const timeFormatted = formatTime12h(data.appointmentTime);
  const subject = `TEMUJANJI BARU KLINIK ANDA 24 JAM JITRA - ${data.refNumber}`;

  const body = `
No. Rujukan: ${data.refNumber}

MAKLUMAT PESAKIT
----------------
Nama: ${data.fullName}
No. IC: ${data.icNumber}
No. Telefon: ${data.phone}
Email: ${data.email || 'Tiada'}
Jantina: ${data.gender === 'lelaki' ? 'Lelaki' : 'Perempuan'}
Tarikh Lahir: ${data.dob}
Alamat: ${data.address || 'Tiada'}

MAKLUMAT TEMUJANJI
------------------
Perkhidmatan: ${serviceLabels[data.serviceType] || data.serviceType}
Tarikh: ${data.appointmentDate}
Masa: ${timeFormatted}

Gejala/Masalah: ${data.symptoms || 'Tiada'}
Insurans: ${data.hasInsurance === 'ya' ? 'Ya - ' + (data.insuranceCompany || 'Tidak dinyatakan') : 'Tidak'}
Nota Tambahan: ${data.additionalNotes || 'Tiada'}

========================
Email ini dijana secara automatik oleh sistem temujanji Klinik Anda 24 Jam Jitra.
  `;

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: subject,
    body: body
  });
}

function sendPatientConfirmation(data) {
  const serviceLabels = {
    'pemeriksaan': 'Pemeriksaan Kesihatan',
    'rawatan': 'Rawatan Umum',
    'ultrasound': 'Ultrasound',
    'makmal': 'Ujian Makmal',
    'imunisasi': 'Imunisasi',
    'lain': 'Lain-lain'
  };

  const timeFormatted = formatTime12h(data.appointmentTime);
  const subject = `Pengesahan Temujanji - Klinik Anda 24 Jam Jitra [${data.refNumber}]`;

  const body = `
Assalamualaikum ${data.fullName},

Terima kasih kerana membuat temujanji di Klinik Anda 24 Jam Jitra.

BUTIRAN TEMUJANJI ANDA
======================
No. Rujukan: ${data.refNumber}
Perkhidmatan: ${serviceLabels[data.serviceType] || data.serviceType}
Tarikh: ${data.appointmentDate}
Masa: ${timeFormatted}

PERINGATAN PENTING
------------------
• Sila hadir 10-15 minit sebelum waktu temujanji untuk pendaftaran.
• Bawa kad pengenalan dan dokumen insurans (jika ada).
• Jika tidak dapat hadir, sila maklumkan sekurang-kurangnya 2 jam sebelum waktu temujanji.

HUBUNGI KAMI
------------
Telefon: 04-714 0771
WhatsApp: 017-680 0771
Alamat: No 75 & 75 Atas, Jalan Tanah Merah, Taman Sri Halban, 06000 Jitra, Kedah

Jumpa anda di klinik!

Sekian, terima kasih.

--
Klinik Anda 24 Jam Jitra
"Kesihatan Anda Keutamaan Kami"
  `;

  MailApp.sendEmail({
    to: data.email,
    subject: subject,
    body: body
  });
}

// Fungsi untuk test
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'OK', message: 'Klinik Anda Appointment API is running' }))
    .setMimeType(ContentService.MimeType.JSON);
}
