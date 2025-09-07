# LKB Backend

Backend service for the Laude ke bal (LKB) Verilog simulation platform.

## Features

- Express.js REST API
- Icarus Verilog integration
- VCD file generation and parsing
- Waveform data processing

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment configuration:
```bash
cp .env.example .env
```

3. Update `.env` with your system paths:
   - `IVERILOG_PATH`: Path to iverilog executable
   - `VVP_PATH`: Path to vvp executable
   - `WORK_DIR`: Temporary work directory

## Running

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

- `POST /api/simulations/run` - Run Verilog simulation
- `GET /api/waveforms/:id` - Get waveform data

## Environment Variables

See `.env.example` for required configuration.
