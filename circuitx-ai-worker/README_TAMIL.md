# CircuitX AI Worker (secure API backend)

இந்த Worker தான் OpenAI/Gemini API keys-ஐ பாதுகாப்பாக வைத்திருக்கும். **API key-ஐ index.html அல்லது GitHub-ல் ஒருபோதும் வைக்காதீர்கள்.**

## Cloudflare Workers setup
1. Cloudflare account → Workers & Pages → Create Worker.
2. `worker.js` code-ஐ Worker editor-ல் paste செய்து Deploy செய்யவும்.
3. Worker → Settings → Variables and Secrets-ல் சேர்க்கவும்:
   - `FIREBASE_WEB_API_KEY` = உங்கள் Firebase web config-இல் உள்ள apiKey
   - `GEMINI_API_KEY` = Google AI Studio Gemini key (Secret)
   - `OPENAI_API_KEY` = OpenAI API key (Secret, விருப்பம்)
   - `ALLOWED_ORIGINS` = `https://ruheesh-63.github.io`
   - `GEMINI_MODEL` = `gemini-2.5-flash` (optional)
   - `OPENAI_MODEL` = `gpt-4.1-mini` (optional)
4. Deploy செய்து Worker URL copy செய்யவும்.
5. CircuitX website-ஐ திறந்து DevTools → Console-ல் உங்கள் Worker URL வைத்து இதை ஒருமுறை run செய்யவும்:

```js
localStorage.setItem('cx_ai_endpoint', 'https://YOUR-WORKER.workers.dev');
location.reload();
```

6. Verified CircuitX account-ல் login செய்து CircuitX AI test செய்யவும்.

## Security
- Worker Firebase Identity Toolkit மூலம் ID token-ஐ verify செய்கிறது; client-sent email/UID நம்பப்படாது.
- Provider keys Cloudflare Secrets-ல் மட்டுமே இருக்க வேண்டும்.
- Provider usage limits மற்றும் billing alerts அமைக்கவும். Production launch-க்கு Cloudflare rate limiting சேர்க்கவும்.
- `ALLOWED_ORIGINS`-ல் உங்கள் உண்மையான website origin மட்டும் சேர்க்கவும்.
- Worker deploy செய்யப்படும்வரை AI live ஆகாது; website UI ஏற்கனவே சேர்க்கப்பட்டுள்ளது.
