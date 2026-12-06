/*
 * Paperless HR e-Form: DEMO (Leave Request)
 * Adobe Acrobat Pro: Document-level JavaScript
 *
 * Rebuilt from scratch for learning. Contains no real company data.
 * See HOW-TO-BUILD.md for the field names and setup steps.
 *
 * ⚠️ DEMO ONLY: passwords inside a PDF are NOT secure by today's standards.
 * In production, use company sign-in (SSO + MFA) and a server-side workflow.
 */

var DOC = this;   // reference to this PDF form (used by all functions)

// ─────────────────────────────────────────────
// 1. SETTINGS: edit these
// ─────────────────────────────────────────────
var CFG = {
  dateFormat: "dd/mm/yyyy",
  weekendDays: [5, 6],                 // 0=Sun … 5=Fri, 6=Sat (Fri–Sat weekend)
  holidays: [                          // update every year
    "01/01/2026", "20/03/2026", "21/03/2026", "22/03/2026"
  ],
  managers: [                          // [display name, email]
    ["-- Select your manager / اختر المدير --", ""],
    ["Manager A", "manager.a@example.com"],
    ["Manager B", "manager.b@example.com"]
  ],
  personInCharge: "person.in.charge@example.com",
  generalManager: "general.manager@example.com",
  hrManager:      "hr.manager@example.com",
  accounting:     "accounting@example.com",
  passwords: {                          // DEMO ONLY
    "employee":                     "1111",
    "manager.a@example.com":        "2222",
    "manager.b@example.com":        "3333",
    "person.in.charge@example.com": "4444",
    "general.manager@example.com":  "5555",
    "hr.manager@example.com":       "6666"
  },
  required: ["EmpName", "EmpID", "EmpEmail", "Manager", "StartDate", "EndDate", "LeaveType"]
};

// ─────────────────────────────────────────────
// 2. HELPERS
// ─────────────────────────────────────────────
function f(name) { return DOC.getField(name); }
function now() { return util.printd("dd/mm/yyyy HH:MM", new Date()); }

function askPassword(who) {
  var p = app.response({
    cQuestion: "Enter your password to sign\nأدخل كلمة المرور للتوقيع",
    cTitle: "Signature / التوقيع",
    bPassword: true
  });
  if (p === null) return false;
  if (CFG.passwords[who] !== p) {
    app.alert("Wrong password / كلمة المرور غير صحيحة", 1);
    return false;
  }
  return true;
}

function lockFields(names) {
  for (var i = 0; i < names.length; i++) {
    var fld = DOC.getField(names[i]);
    if (fld) fld.readonly = true;
  }
}

function sendTo(to, cc, subject, msg) {
  // Opens the default mail app (e.g. Outlook) with this PDF attached
  DOC.mailDoc({ bUI: true, cTo: to, cCc: cc, cSubject: subject, cMsg: msg });
}

// ─────────────────────────────────────────────
// 3. INIT: run once when the form opens
// ─────────────────────────────────────────────
function initForm() {
  var m = f("Manager");
  if (m && m.numItems <= 1) m.setItems(CFG.managers);
  if (!f("Stage").value) f("Stage").value = "DRAFT";
  updateSubmitButton();
}

// ─────────────────────────────────────────────
// 4. WORKING DAYS (minus weekends + holidays)
// ─────────────────────────────────────────────
function calcDays() {
  var s = f("StartDate").value, e = f("EndDate").value;
  if (!s || !e) { f("TotalDays").value = ""; updateSubmitButton(); return; }

  var d1 = util.scand(CFG.dateFormat, s);
  var d2 = util.scand(CFG.dateFormat, e);
  if (!d1 || !d2 || d2 < d1) {
    app.alert("End date must be after start date\nتاريخ النهاية يجب أن يكون بعد البداية", 1);
    f("TotalDays").value = "";
    updateSubmitButton();
    return;
  }

  var count = 0, d = new Date(d1.getTime());
  while (d <= d2) {
    var isWeekend = CFG.weekendDays.indexOf(d.getDay()) !== -1;
    var isHoliday = CFG.holidays.indexOf(util.printd(CFG.dateFormat, d)) !== -1;
    if (!isWeekend && !isHoliday) count++;
    d.setDate(d.getDate() + 1);
  }
  f("TotalDays").value = count;
  updateSubmitButton();
}

// ─────────────────────────────────────────────
// 5. VALIDATION: show Submit only when complete
// ─────────────────────────────────────────────
function isComplete() {
  for (var i = 0; i < CFG.required.length; i++) {
    var v = f(CFG.required[i]).value;
    if (v === "" || v === null) return false;
  }
  return Number(f("TotalDays").value) > 0;
}

function updateSubmitButton() {
  var ok = isComplete() && f("Stage").value === "DRAFT";
  f("btnSubmit").display = ok ? display.visible : display.hidden;
}

// ─────────────────────────────────────────────
// 6. EMPLOYEE SUBMIT
// ─────────────────────────────────────────────
function submitRequest() {
  var summary =
    "Name: " + f("EmpName").value + "\n" +
    "Type: " + f("LeaveType").value + "\n" +
    "From: " + f("StartDate").value + "  To: " + f("EndDate").value + "\n" +
    "Working days: " + f("TotalDays").value + "\n\n" +
    "Confirm and submit? / تأكيد وإرسال؟";
  if (app.alert(summary, 2, 2) !== 4) return;   // 4 = Yes
  if (!askPassword("employee")) return;

  // Escalation: manager unavailable → person in charge → general manager
  var to = f("Manager").value;
  if (f("ManagerAway").value === "Yes") to = CFG.personInCharge;
  if (f("PICAway").value === "Yes") to = CFG.generalManager;

  lockFields(CFG.required.concat(["ManagerAway", "PICAway"]));
  f("SubmittedOn").value = now();
  f("Stage").value = "WAITING_DM";
  f("CurrentApprover").value = to;
  f("btnSubmit").display = display.hidden;

  sendTo(to, f("EmpEmail").value,
         "Leave Request – " + f("EmpName").value,
         "Please review the attached leave request.");
}

// ─────────────────────────────────────────────
// 7. APPROVER DECISION (one Approve + one Reject button)
// ─────────────────────────────────────────────
function decide(approve) {
  var stage = f("Stage").value;
  var who = f("CurrentApprover").value;
  if (["WAITING_DM", "WAITING_GM", "WAITING_HR"].indexOf(stage) === -1) {
    app.alert("No decision pending / لا يوجد قرار معلّق", 1);
    return;
  }
  if (!askPassword(who)) return;

  var prefix = stage.replace("WAITING_", "");          // DM / GM / HR
  f(prefix + "_Decision").value = approve ? "APPROVED / موافق" : "REJECTED / مرفوض";
  f(prefix + "_By").value = who;
  f(prefix + "_On").value = now();
  lockFields([prefix + "_Comment"]);

  var emp = f("EmpEmail").value, subj = "Leave Request – " + f("EmpName").value;

  if (!approve) {
    f("Stage").value = "REJECTED";
    sendTo(emp, "", subj + " – REJECTED", "Your request was rejected. See the attached form.");
    return;
  }

  if (stage === "WAITING_DM") {
    f("Stage").value = "WAITING_GM"; f("CurrentApprover").value = CFG.generalManager;
    sendTo(CFG.generalManager, emp, subj + " – Approved by Direct Manager", "Please review.");
  } else if (stage === "WAITING_GM") {
    f("Stage").value = "WAITING_HR"; f("CurrentApprover").value = CFG.hrManager;
    sendTo(CFG.hrManager, emp, subj + " – Approved by General Manager", "Please give final approval.");
  } else {
    f("Stage").value = "APPROVED";
    sendTo(emp, f("Manager").value + ";" + CFG.accounting,
           subj + " – FINAL APPROVAL", "Approved. Accounting: please update the leave balance.");
  }
}

initForm();
