# Speech Recognition Test

An interactive, mobile-friendly reading & audio upload assessment portal.

## Live Portal
Once GitHub Pages finishes building, the portal is accessible at:
`https://shankarkumaramazon-lab.github.io/speech-recognition-test/`

## Features
- **Candidate Sign-In** (Full Name, Mobile Number, Mail ID, Pass Key)
- **Instructions & Acknowledgement** screen (malpractice warning, observation notice, format overview)
- **5 Progressive Read-Aloud Passages** (Q1: 5 lines, Q2: 6 lines, Q3: 7 lines, Q4: 8 lines, Q5: 9 lines — 10 marks each, 50 total)
- **Mobile Phone Microphone & File Upload** with direct-tap native pickers (avoids Chrome mic permission blocks), playback review, and waveform preview
- **Strict 3-Attempt Limit per Question** (upload/record options disable automatically after 3 attempts)
- **Grand Total Scorecard (35–50 Marks)** with print/PDF export
- **Optional Google Apps Script Backend** (`Code.gs`) for automatically logging scores and audio recordings to Google Sheets & Drive
