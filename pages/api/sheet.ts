import { google } from 'googleapis';
import type { NextApiRequest, NextApiResponse } from 'next';
import { readFileSync } from 'fs';
import { join } from 'path';

function loadCredentials() {
  // 1) Em produção (Vercel): leia da env GOOGLE_CREDENTIALS
  if (process.env.GOOGLE_CREDENTIALS) {
    return JSON.parse(process.env.GOOGLE_CREDENTIALS);
  }
  // 2) Em desenvolvimento local: leia do arquivo chave.json
  return JSON.parse(readFileSync(join(process.cwd(), 'chave.json'), 'utf8'));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const credentials = loadCredentials();
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: '1cwucb8cu6N3AtUO51g8wvo5Hn32qGYjkNPjO6rDrVWY',
      range: `'Banco de Dados'!A1:Z1000`,
    });

    res.status(200).json({ data: response.data.values || [] });
  } catch (err: any) {
    const details = err?.response?.data || { message: err?.message || String(err) };
    console.error('[API Sheet] Erro detalhado:', details);
    res.status(500).json({ error: 'Sheets error', details });
  }
}

