/**
 * ARCHIVED REFERENCE ONLY.
 * The public site now sends new survey submissions to the Whizza core API.
 * Do not deploy this script or route new submissions to Google Sheets.
 */

var SHEET_NAME = 'Waitlist';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = (e && e.parameter) || {};
    if (p.company) return json_({ ok: true });               // honeypot -> ignore bots
    if (String(p.type || '') === 'survey') return saveSurvey_(p);
    var email = String(p.email || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json_({ ok: false, error: 'invalid_email' });
    getSheet_().appendRow([
      new Date(),
      email,
      String(p.name || '').trim(),
      String(p.interest || '').trim(),
      p.consent ? 'yes' : '',
      String(p.source || '').trim(),
      String(p.ua || '').slice(0, 300)
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function saveSurvey_(p) {
  var email = String(p.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json_({ ok: false, error: 'invalid_email' });
  var s = getSurveySheet_();
  s.appendRow([
    new Date(), email, String(p.country || '').trim(), String(p.phoneCountry || '').trim(), String(p.phone || '').trim(),
    String(p.recentVisa || '').trim(), String(p.preparation || '').trim(),
    String(p.challenges || '').trim(), String(p.confidence || '').trim(),
    String(p.rejected || '').trim(), String(p.checkerInterest || '').trim(),
    String(p.trustChoice || '').trim(), String(p.price || '').trim(),
    String(p.changeOne || '').trim(), String(p.otherDetails || '').trim(), p.consent ? 'yes' : '',
    String(p.source || '').trim(), String(p.ua || '').slice(0, 300),
    String(p.stressTest || '').trim()
  ]);
  return json_({ ok: true });
}

function doGet() { return json_({ ok: true, service: 'whizza-waitlist' }); }

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName(SHEET_NAME);
  if (!s) {
    s = ss.insertSheet(SHEET_NAME);
    s.appendRow(['Timestamp', 'Email', 'Name', 'Interested in', 'Consent', 'Source', 'User agent']);
    s.setFrozenRows(1);
  }
  return s;
}

function getSurveySheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName('Survey');
  var headers = ['Timestamp', 'Email', 'Country', 'Phone country code', 'Phone', 'Planned/recent visa', 'Preparation', 'Challenges', 'Confidence', 'Rejection concern', 'Checker interest', 'Trust choice', 'Price', 'One thing to change', 'Other details', 'Consent', 'Source', 'User agent', 'Document Stress Test'];
  if (!s) {
    s = ss.insertSheet('Survey');
    s.setFrozenRows(1);
  }
  s.getRange(1, 1, 1, headers.length).setValues([headers]);
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
