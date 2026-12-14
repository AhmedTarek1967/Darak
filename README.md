# Darak

**A real-estate listing matcher. Buyers fill in one form, each buyer is saved once, and listings that fit their city, budget, rooms and payment plan are matched to them.**

🔗 **Live site:** https://ahmedtarek1967.github.io/Darak/
🔗 **Portfolio:** https://ahmedtarek1967.github.io/ATH-Studios-Portfolio/#projects

## What it does

1. A buyer submits the form: city, budget range, rooms, payment plan and contact details.
2. Darak validates the input and saves the buyer in Google Sheets without duplicates.
3. Listings are stored with the same fields as buyers.
4. Listings that fit a buyer are saved as matches and sent to them.

Steps 1 and 2 are built (Workflow: Buyer Form). Steps 3 and 4 are in progress.

## Stack

n8n and Google Sheets.

> Features that depend on n8n need the configured n8n host to be online. Darak is a portfolio project, not a live real-estate service.

## Run the site locally

```bash
git clone https://github.com/AhmedTarek1967/Darak.git
cd Darak
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Structure

```text
├── index.html           Project page
├── css/style.css        Shared ATH Studios styles
├── js/detail.js         Menu, reveal and tagline motion
└── assets/fonts/        Self hosted Manrope
```
