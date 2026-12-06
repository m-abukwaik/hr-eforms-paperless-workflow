# Paperless HR: A Zero-Cost In-House e-Forms Approval System

> **Case study · 2017 · CEO Excellence Award (2018)**
> How a company moved its HR department from paper to fully digital approvals, using only tools it already owned, years before cloud workflow platforms became common.

---

## At a glance
| | |
|---|---|
| **Problem** | Every HR request was a paper form: printed, signed by hand, carried between offices, often lost or delayed |
| **Solution** | 12 smart, bilingual (Arabic / English) PDF e-forms with built-in logic, password approvals and automatic email routing |
| **Tools** | Adobe Acrobat Pro (existing license) + JavaScript + Outlook |
| **Investment** | **Zero.** No new software, servers or subscriptions |
| **Built by** | One person (the IT manager), in 3–4 months |
| **Users** | 100+ employees |
| **Result** | **85% less HR paper**, then a fully paperless HR department |
| **Recognition** | **CEO Excellence Award, 2018** |

---

## The problem
- Leave, travel and personal-data requests were all **paper forms**
- Employees had to find each manager in person to get a signature
- Requests were **lost, delayed or unreadable**
- HR had no clear record of the status of each request
- Accounting received information late (leave balances, tickets)

## The idea
Instead of buying a workflow system, turn the paper forms into **smart PDFs** that:
1. Check themselves (no missing or wrong data)
2. Know who should approve them
3. Lock after each decision, with a stamp
4. Send themselves to the next person automatically

---

## How it works

### The approval flow
```mermaid
flowchart TD
    A[Employee fills e-form] --> B{All mandatory fields OK?}
    B -- No --> A
    B -- Yes --> C[Employee enters password]
    C --> D[Form locks, stamps date & time,<br/>opens Outlook with PDF attached]
    D --> E[Direct Manager]
    E -- Reject --> R[Back to employee<br/>with decision stamped]
    E -- Accept --> F[General Manager<br/>+ copy to employee]
    F -- Reject --> R
    F -- Accept --> G[HR Manager<br/>final approval]
    G -- Reject --> R
    G -- Accept --> H[Final copy to employee,<br/>direct manager & accounting]
    H --> I[Auto-archived in HR mailbox<br/>+ shared mailbox]
```

### Escalation when someone is away
```mermaid
flowchart LR
    A[Direct Manager] -- not available --> B[Person in Charge]
    B -- not available --> C[General Manager]
```
The form itself offers the fallback approver, so a request never gets stuck because one person is on leave.

---

## Features built into each form
| Feature | How it worked |
|---|---|
| **Manager selection** | Drop-down list of managers; each entry carries the manager's email as its hidden value |
| **Smart dates** | Pop-up calendar; working days calculated automatically |
| **Holiday awareness** | Official holidays (defined in the form, updated yearly) subtracted from the leave days |
| **Validation** | Mandatory fields checked; the **Submit** button only appears when everything is complete |
| **Confirmation** | Summary alert so the employee can confirm the details before sending |
| **Password signing** | Each employee and approver had a personal password to submit or decide |
| **Lock & stamp** | After each step the fields freeze, and the decision, name, date and time are stamped on the form |
| **Auto email** | Outlook opens with the PDF attached and **To:** filled in. It works even if Outlook was closed |
| **Copies & visibility** | Employee copied at every step; accounting receives the final approval for balances and tickets |
| **Archiving** | Mailbox rules filed every request into an HR folder + shared mailbox |
| **Bilingual** | Full Arabic and English on every form |
| **Code protection** | Editing locked; attempts to view or change the code triggered obfuscation into unreadable mixed characters |

---

## The 12 e-forms
- Leave request (annual, sick, unpaid)
- Emergency leave
- Business trip / travel tickets
- Family visit request
- Passport / personal data update
- New employee registration
- Resignation letter
- …and other HR requests

---

## Results
- **85% reduction in HR paper** within the first phase, then **fully paperless** HR operations
- Faster approvals: no walking between offices, no waiting for signatures
- **Full traceability**: every decision stamped and archived
- **Accounting informed automatically** (leave balances, tickets)
- **Zero cost**: built entirely on licensed tools the company already owned

---

## Thinking like a team of one
Built alone, the system had to be designed from every angle at the same time:
| Role | Question asked |
|---|---|
| 👤 **End user** | Is it simple enough to use without training? |
| 👔 **Manager** | Can I decide in one click and trust what I see? |
| 🗂️ **HR / Accounting** | Do I get complete, correct, archived data? |
| 🛡️ **Guard** | How do I stop tampering and fake approvals? |
| 🕵️ **Attacker** | How would I try to break it, and how do I stop that? |

---

## Looking back: how it would be built today
In 2017, this was a creative, secure-enough solution for an internal tool with no budget. Today, the same idea would use modern platforms:
| Then (2017) | Today |
|---|---|
| Passwords stored inside the PDF | **Single sign-on** (company account + MFA) |
| JavaScript obfuscation | Server-side logic; nothing sensitive on the client |
| PDF sent by email | Cloud forms + workflow (e.g. Microsoft Forms / Power Apps + Power Automate) |
| Holidays updated by hand each year | Central holiday calendar / HR system |
| Mailbox rules for archiving | Lists / database with dashboards and reports |

> The **design** (validation, routing, escalation, stamping, archiving, bilingual UX) is exactly what modern workflow platforms do. It was built years earlier, with zero budget.

---

## Demo
A clean, generic demo of the leave-request logic is in the [`demo`](demo/) folder:
- [`leave-request-form.js`](demo/leave-request-form.js): Acrobat JavaScript
- [`HOW-TO-BUILD.md`](demo/HOW-TO-BUILD.md): build the demo form step by step

*The demo is rebuilt from scratch for learning purposes and contains no company data.*

---

## Author
**Mohammed ABUKWAIK**: IT Infrastructure & Operations Manager
[LinkedIn](https://www.linkedin.com/in/m-abukwaik)
