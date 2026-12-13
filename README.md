# Given Zulu Photography quotation generator

Next.js app with editable items, A4 PDF preview, PDF download/print and email attachment sending.

## Start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Email setup

Copy `.env.example` to `.env.local`, configure your Resend API key and a verified sender domain, and restart the server. Email sending will not work without these credentials.

## Design

`public/quotation-template.png` is the provided A4 image, used as the actual PDF background. Editable fields and items are drawn on top by `lib/quotation.ts`. Adjust its PDF coordinates if you change the template.

## Notes

The original A4 design includes fixed quotation labels, payment terms, contact and banking details. Those remain in the image. The generated PDF is A4 with a repeated background on overflow pages. Printing opens the PDF in a new tab, where the browser PDF viewer provides the print command. No invoice history is stored.

For production, add authentication and rate limiting to `/api/send`, and consider uploading the original editable brand assets to improve resolution and remove any pre-filled template content.
