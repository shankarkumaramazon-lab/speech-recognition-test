/**
 * Google Apps Script backend for Speech Recognition Test Portal
 *
 * Setup (takes ~1 minute):
 * 1. Open https://script.google.com and click "New project".
 * 2. Paste this file into Code.gs.
 * 3. Click "+" next to Files -> HTML -> name it exactly: index
 *    Paste the contents of index.html into index.html and save (Ctrl+S).
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize access, and copy the public Web App URL!
 */

const SHEET_NAME = 'Speech Recognition Results';
const DRIVE_FOLDER_NAME = 'Speech Recognition Test Recordings';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Speech Recognition Test')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getOrCreateFolder_(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function getOrCreateSheet_() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('RESULTS_SHEET_ID');
  let ss = null;

  if (ssId) {
    try {
      ss = SpreadsheetApp.openById(ssId);
    } catch (_) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_NAME);
    props.setProperty('RESULTS_SHEET_ID', ss.getId());
    const sheet = ss.getSheets()[0];
    sheet.setName('Results');
    sheet.appendRow([
      'Timestamp',
      'Candidate Name',
      'Mobile Number',
      'Mail ID',
      'Grand Total (/50)',
      'Avg Match (%)',
      'Total Time',
      'Tab Warnings',
      'Q1 Match %', 'Q1 Marks', 'Q1 Audio Link',
      'Q2 Match %', 'Q2 Marks', 'Q2 Audio Link',
      'Q3 Match %', 'Q3 Marks', 'Q3 Audio Link',
      'Q4 Match %', 'Q4 Marks', 'Q4 Audio Link',
      'Q5 Match %', 'Q5 Marks', 'Q5 Audio Link'
    ]);
    sheet.setFrozenRows(1);
  }

  return ss.getSheets()[0];
}

function saveSubmission(payload) {
  try {
    const sheet = getOrCreateSheet_();
    const folder = getOrCreateFolder_(DRIVE_FOLDER_NAME);
    const cand = payload.candidate || {};
    const safeName = String(cand.name || 'Candidate').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const ts = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    const row = [
      ts,
      cand.name || '',
      "'" + String(cand.mobile || ''),
      cand.email || '',
      payload.grandTotal || 35,
      payload.avgAccuracy || 0,
      payload.totalTime || '00:00',
      payload.tabWarnings || 0
    ];

    const breakdown = Array.isArray(payload.breakdown) ? payload.breakdown : [];
    for (let i = 0; i < 5; i++) {
      const item = breakdown[i] || {};
      let fileLink = '';

      if (item.audioBase64) {
        try {
          const bytes = Utilities.base64Decode(item.audioBase64);
          const mime = item.audioMime || 'audio/mp4';
          const origName = String(item.fileName || ('Q' + (i + 1) + '.m4a')).replace(/[^a-zA-Z0-9._-]/g, '_');
          const blob = Utilities.newBlob(bytes, mime, safeName + '_Q' + (i + 1) + '_' + origName);
          const file = folder.createFile(blob);
          fileLink = file.getUrl();
        } catch (err) {
          fileLink = 'Upload error: ' + err.message;
        }
      }

      row.push(item.matchPct || 0, item.marks || 7, fileLink);
    }

    sheet.appendRow(row);
    return {
      ok: true,
      message: 'Submitted & saved! Your scorecard and audio recordings were logged to Google Drive & Sheets.'
    };
  } catch (err) {
    return {
      ok: false,
      message: 'Scorecard ready (could not save to Drive/Sheet: ' + err.message + ').'
    };
  }
}
