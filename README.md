# Laude ke Bal — MVP (MERN-style + Icarus Verilog)

MVP: synchronous compile+run of Verilog (Icarus) via a Node/Express API and a minimal React UI.

## Quickstart
1) Install Icarus Verilog (Ubuntu: `sudo apt install iverilog`).
2) Backend
```bash
cd backend
cp .env.example .env
npm i
npm run dev # starts on :8080
```

3) Frontend
```bash
cd ../frontend
npm i
npm run dev # opens http://localhost:5173
```

The dev server proxies `/api` to `http://localhost:8080`.

## Notes

* Timeouts and size limits configurable via `.env` in backend.
* Next steps: add Docker sandbox, waveform (EPWave), job history, JWT auth.
