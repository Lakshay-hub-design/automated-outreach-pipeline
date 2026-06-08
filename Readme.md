# Automated Outreach Pipeline

An automated lead generation and outreach pipeline that discovers similar companies, finds decision-makers, enriches verified email addresses, and sends personalized outreach emails with a built-in safety checkpoint.

## Overview

This project automates the outbound prospecting workflow:

1. Input a seed company domain.
2. Discover similar companies.
3. Find decision-makers (VPs, Founders, C-Level executives).
4. Enrich and verify email addresses.
5. Display a summary for review.
6. Require user confirmation before sending.
7. Send outreach emails through Brevo.
8. Generate reports and save discovered leads.

---

## Features

* Similar company discovery using The Companies API
* Decision-maker search using Prospeo
* Email enrichment and verification
* Safety checkpoint before outreach
* Dry-run mode for testing
* Duplicate email protection
* JSON lead export
* Email delivery reporting
* Rate-limit handling
* Modular service architecture

---

## Architecture

```text
Seed Domain
      ↓
The Companies API
      ↓
Similar Companies
      ↓
Prospeo Search Person
      ↓
Decision Makers
      ↓
Prospeo Enrich Person
      ↓
Verified Emails
      ↓
Safety Checkpoint
      ↓
Brevo Email Delivery
      ↓
Lead & Report Export
```

## Tech Stack

* Node.js
* Axios
* The Companies API
* Prospeo API
* Brevo API

---

## Project Structure

```text
src/

├── services/
│   ├── companies.api.js
│   ├── prospeo.service.js
│   └── brevo.service.js
│
├── utils/
│   └── delay.js
│    
│
├── output/
│   ├── leads.json
│   └── report.json
│
└── index.js
```

---

## Environment Variables

Create a `.env` file:

```env
COMPANIES_API_TOKEN=your_companies_api_token

PROSPEO_API_KEY=your_prospeo_api_key

BREVO_API_KEY=your_brevo_api_key

BREVO_SENDER_NAME=Your Name

BREVO_SENDER_EMAIL=your_verified_email@example.com
```

---

## Installation

Clone the repository:

```bash
git clone <repository-url>

cd automated-outreach-pipeline
```

Install dependencies:

```bash
npm install
```

Create the `.env` file and add your API keys.

---

## Running the Pipeline

Example:

```bash
node src/index.js stripe.com
```

Output:

```text
AUTOMATED OUTREACH PIPELINE

Seed Domain: stripe.com

Found 3 lookalike companies

Searching decision makers...

OUTREACH SUMMARY

Companies Found : 3
Verified Leads : 3

Proceed with sending emails? (y/n):
```

---

## Dry Run Mode

Preview discovered leads without sending emails.

```bash
node src/index.js stripe.com --dry-run
```

Example:

```text
DRY RUN MODE

1. John Doe
   john@example.com

2. Jane Smith
   jane@example.com

No emails were sent.
```

---

## Safety Checkpoint

Before any email is sent, the pipeline displays:

* Number of companies discovered
* Number of verified leads
* Sample lead information

The user must explicitly confirm:

```text
Proceed with sending emails? (y/n)
```

This prevents accidental outreach.

---

## Output Files

### leads.json

Stores all discovered and verified leads.

Example:

```json
[
  {
    "name": "John Doe",
    "title": "VP Engineering",
    "email": "john@example.com",
    "company": "Example Inc"
  }
]
```

### report.json

Stores execution statistics.

Example:

```json
{
  "timestamp": "2026-06-08T10:00:00Z",
  "seedDomain": "stripe.com",
  "companiesFound": 3,
  "verifiedLeads": 3,
  "emailsSent": 3,
  "emailsFailed": 0
}
```

---

## API Providers

### The Companies API

Used for discovering similar companies from a seed domain.

### Prospeo Search Person

Used for finding decision-makers within target companies.

### Prospeo Enrich Person

Used for retrieving verified email addresses.

### Brevo

Used for delivering outreach emails.

---

## Error Handling

The pipeline handles:

* Missing API keys
* No search results
* API failures
* Rate limits
* Email delivery failures
* Duplicate leads

---

## Example Workflow

Input:

```text
stripe.com
```

Output:

```text
stripe.com
      ↓
Similar Companies
      ↓
Stripes
Plaid
GetStream
      ↓
Decision Makers
      ↓
VPs / Founders / CTOs
      ↓
Verified Emails
      ↓
Safety Checkpoint
      ↓
Email Delivery
```

---

## Future Improvements

* AI-generated personalized email content
* Frontend dashboard
* CSV export
* Campaign scheduling
* Multi-threaded processing
* CRM integration
* Analytics dashboard
* Open/Click tracking

---

## Author

Lakshay Sharma

GitHub: https://github.com/Lakshay-hub-design
