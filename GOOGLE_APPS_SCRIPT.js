const SPREADSHEET_ID = "1SN0ktJ9IeU4te2AdVytK8Zl7LZV8XLRQRPzPDwRmw6Q";
const SHEET_NAME = "Temujanji_1";
const NOTIFY_EMAIL = ["klinikandajitra@gmail.com", "info@rubix.com.my"];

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
      formatDateTime12h(new Date()),
      data.refNumber,
      data.fullName,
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
    const dataRange = sheet.getRange(2, 1, 1, rowData.length);
    dataRange.setValues([rowData]);

    // Force text format untuk kolum tarikh dan masa supaya tidak auto-convert
    const dobColumnIndex = HEADERS.indexOf('Tarikh Lahir') + 1;
    const appointmentDateColumnIndex = HEADERS.indexOf('Tarikh Temujanji') + 1;
    const appointmentTimeColumnIndex = HEADERS.indexOf('Masa Temujanji') + 1;

    sheet.getRange(2, dobColumnIndex).setNumberFormat('@');
    sheet.getRange(2, appointmentDateColumnIndex).setNumberFormat('@');
    sheet.getRange(2, appointmentTimeColumnIndex).setNumberFormat('@');

    sheet.autoResizeColumns(1, HEADERS.length);

    // Hantar email notifikasi ke klinik
    if (NOTIFY_EMAIL) sendClinicNotification(data);

    // Hantar email konfirmasi ke pesakit (jika ada email dan bukan email klinik)
    if (data.email && !NOTIFY_EMAIL.map(e => e.toLowerCase()).includes(data.email.toLowerCase())) {
      sendPatientConfirmation(data);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: 'Data saved successfully' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Format tarikh dan masa dalam 12 jam dengan AM/PM (timezone Malaysia)
function formatDateTime12h(date) {
  // Guna Utilities.formatDate untuk timezone Malaysia
  const dateStr = Utilities.formatDate(date, 'Asia/Kuala_Lumpur', 'dd/MM/yyyy');
  const hour24 = parseInt(Utilities.formatDate(date, 'Asia/Kuala_Lumpur', 'HH'));
  const minutes = Utilities.formatDate(date, 'Asia/Kuala_Lumpur', 'mm');
  const seconds = Utilities.formatDate(date, 'Asia/Kuala_Lumpur', 'ss');

  const ampm = hour24 >= 12 ? 'PM' : 'AM';
  let hour12 = hour24 % 12;
  if (hour12 === 0) hour12 = 12;

  return `${dateStr}, ${hour12}:${minutes}:${seconds} ${ampm}`;
}

// Convert time to 12h format with AM/PM
function formatTime12h(timeStr) {
  // Jika sudah dalam format 12-hour (contoh: "2:00 PM"), return terus
  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    return timeStr;
  }

  // Parse 24-hour format (contoh: "14:00")
  const [hours, minutes] = timeStr.split(':').map(Number);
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
  const subject = `Temujanji Baru - Klinik Anda 24 Jam Jitra [${data.refNumber}]`;

  const htmlBody = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background-color: #1a237e; color: #ffffff; padding: 16px 24px; border-radius: 8px 8px 0 0;">
    <h2 style="margin: 0;">Temujanji Baru Diterima</h2>
    <p style="margin: 4px 0 0; font-size: 14px;">No. Rujukan: ${data.refNumber}</p>
  </div>
  <div style="border: 1px solid #e0e0e0; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a237e; margin-top: 0;">Maklumat Pesakit</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 6px 0; color: #666;">Nama</td><td style="padding: 6px 0;"><strong>${data.fullName}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">No. IC</td><td style="padding: 6px 0;">${data.icNumber}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">No. Telefon</td><td style="padding: 6px 0;">${data.phone}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Email</td><td style="padding: 6px 0;">${data.email || 'Tiada'}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Jantina</td><td style="padding: 6px 0;">${data.gender === 'lelaki' ? 'Lelaki' : 'Perempuan'}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Tarikh Lahir</td><td style="padding: 6px 0;">${data.dob}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Alamat</td><td style="padding: 6px 0;">${data.address || 'Tiada'}</td></tr>
    </table>
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 16px 0;">
    <h3 style="color: #1a237e;">Maklumat Temujanji</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td style="padding: 6px 0; color: #666;">Perkhidmatan</td><td style="padding: 6px 0;"><strong>${serviceLabels[data.serviceType] || data.serviceType}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Tarikh</td><td style="padding: 6px 0;"><strong>${data.appointmentDate}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Masa</td><td style="padding: 6px 0;"><strong>${timeFormatted}</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Gejala/Masalah</td><td style="padding: 6px 0;">${data.symptoms || 'Tiada'}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Insurans</td><td style="padding: 6px 0;">${data.hasInsurance === 'ya' ? 'Ya - ' + (data.insuranceCompany || 'Tidak dinyatakan') : 'Tidak'}</td></tr>
      <tr><td style="padding: 6px 0; color: #666;">Nota Tambahan</td><td style="padding: 6px 0;">${data.additionalNotes || 'Tiada'}</td></tr>
    </table>
    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 16px 0;">
    <p style="font-size: 12px; color: #999; margin-bottom: 0;">Email ini dijana secara automatik oleh sistem temujanji Klinik Anda 24 Jam Jitra.</p>
  </div>
</div>`;

  MailApp.sendEmail({
    to: NOTIFY_EMAIL.join(','),
    subject: subject,
    htmlBody: htmlBody,
    name: 'Klinik Anda 24 Jam Jitra'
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

// Fungsi untuk mendapatkan slot masa yang telah ditempah
function doGet(e) {
  try {
    // Check if date parameter is provided
    if (e && e.parameter && e.parameter.date) {
      const requestedDate = e.parameter.date;
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      const sheet = ss.getSheetByName(SHEET_NAME);

      if (!sheet || sheet.getLastRow() < 2) {
        return ContentService
          .createTextOutput(JSON.stringify({ success: true, bookedSlots: [] }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      // Get all data (excluding header)
      const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS.length).getValues();

      // Find column indexes
      const dateColumnIndex = HEADERS.indexOf('Tarikh Temujanji');
      const timeColumnIndex = HEADERS.indexOf('Masa Temujanji');

      // Filter booked slots for the requested date
      const bookedSlots = [];
      data.forEach(row => {
        // Format date to DD-MM-YYYY string for comparison
        let rowDate = row[dateColumnIndex];
        if (rowDate instanceof Date) {
          const dd = String(rowDate.getDate()).padStart(2, '0');
          const mm = String(rowDate.getMonth() + 1).padStart(2, '0');
          const yyyy = rowDate.getFullYear();
          rowDate = dd + '-' + mm + '-' + yyyy;
        }

        if (rowDate === requestedDate) {
          // Format time to 12-hour format (e.g., "2:30 PM")
          let timeValue = row[timeColumnIndex];
          if (timeValue instanceof Date) {
            let hours = timeValue.getHours();
            const minutes = String(timeValue.getMinutes()).padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            if (hours === 0) hours = 12;
            timeValue = hours + ':' + minutes + ' ' + ampm;
          }
          bookedSlots.push(timeValue);
        }
      });

      return ContentService
        .createTextOutput(JSON.stringify({ success: true, bookedSlots: bookedSlots }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Default response if no date parameter
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'OK', message: 'Klinik Anda Appointment API is running' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
