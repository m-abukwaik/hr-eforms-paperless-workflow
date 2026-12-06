# How to Build the Demo e-Form (Adobe Acrobat Pro)

Build a working leave-request e-form with validation, working-day calculation, password signing, locking, stamping and automatic email routing.

**You need:** Adobe Acrobat Pro · Outlook (or another default mail app) · the script [`leave-request-form.js`](leave-request-form.js)

---

## Step 1: Design the form
Create the layout in Word (bilingual labels, e.g. `Employee Name / اسم الموظف`), save it as PDF, and open it in Acrobat Pro.

## Step 2: Add the fields
**All tools → Prepare a form**. Create these fields with the **exact names** below.

### Employee section
| Field name | Type | Settings |
|---|---|---|
| `EmpName` | Text | |
| `EmpID` | Text | |
| `EmpEmail` | Text | |
| `Manager` | Dropdown | Options: ✅ *Commit selected value immediately* (items are filled by the script) |
| `ManagerAway` | Checkbox | Export value: `Yes` · label "Manager not available" |
| `PICAway` | Checkbox | Export value: `Yes` · label "Person in charge not available" |
| `LeaveType` | Dropdown | Items: `Annual / سنوية`, `Sick / مرضية`, `Unpaid / بدون راتب` (first item empty) |
| `StartDate` | Text | Format → **Date** → `dd/mm/yyyy` (shows a pop-up calendar) |
| `EndDate` | Text | Format → **Date** → `dd/mm/yyyy` |
| `TotalDays` | Text | Read only |
| `SubmittedOn` | Text | Read only |
| `btnSubmit` | Button | Label "Submit / إرسال" |

### Approval sections (repeat for `DM`, `GM`, `HR`)
| Field name | Type | Settings |
|---|---|---|
| `DM_Decision` | Text | Read only |
| `DM_By` | Text | Read only |
| `DM_On` | Text | Read only |
| `DM_Comment` | Text | Multi-line (optional comment) |

Then create `GM_Decision`, `GM_By`, `GM_On`, `GM_Comment` and `HR_Decision`, `HR_By`, `HR_On`, `HR_Comment` the same way.

### Approver buttons + hidden fields
| Field name | Type | Settings |
|---|---|---|
| `btnApprove` | Button | Label "Approve / موافقة" |
| `btnReject` | Button | Label "Reject / رفض" |
| `Stage` | Text | Read only · **Hidden** |
| `CurrentApprover` | Text | Read only · **Hidden** |

---

## Step 3: Add the script
1. **All tools → Use JavaScript → Document JavaScripts**
2. Name: `eform` → **Add**
3. Delete the default text, paste the full content of [`leave-request-form.js`](leave-request-form.js) → **OK**
4. Edit the **SETTINGS** section: managers, emails, holidays, weekend days.

## Step 4: Connect the fields to the script
Field **Properties → Actions → Add an action → Run a JavaScript**:
| Field | Trigger | Script |
|---|---|---|
| `StartDate`, `EndDate` | On Blur | `calcDays();` |
| `EmpName`, `EmpID`, `EmpEmail`, `Manager`, `LeaveType` | On Blur | `updateSubmitButton();` |
| `btnSubmit` | Mouse Up | `submitRequest();` |
| `btnApprove` | Mouse Up | `decide(true);` |
| `btnReject` | Mouse Up | `decide(false);` |

## Step 5: Set the default mail app
- **Windows:** Settings → Apps → Default apps → Email → **Outlook**
- **Acrobat:** Preferences → Email Accounts → **Default email application**

## Step 6: Save and test
Close **Prepare a form**, save, then reopen the PDF.

| # | Test | Expected |
|---|---|---|
| 1 | Open the form | Manager list filled; Submit hidden |
| 2 | Fill all fields + dates | Working days calculated (weekends + holidays removed); Submit appears |
| 3 | Click Submit → Yes → password `1111` | Fields lock, date stamped, Outlook opens with the PDF attached and **To:** = selected manager |
| 4 | Open the attached PDF as the manager → Approve → password `2222` | DM decision stamped; email to the General Manager, employee in CC |
| 5 | GM approves (`5555`), then HR (`6666`) | Final email to employee + manager + accounting |
| 6 | Any approver clicks Reject | Decision stamped; email back to the employee only |
| 7 | Tick "Manager not available" before submitting | Request goes to the Person in Charge instead |

---

## Notes
- Tested with **Adobe Acrobat Pro**. Free Acrobat Reader may block some actions (e.g. emailing the document) unless the form is enabled for Reader features.
- The demo passwords are for learning only. In a real system, use company sign-in (SSO + MFA).
- To create more forms (emergency leave, travel, data update…), copy this PDF, change the fields and labels, and reuse the same script logic.
