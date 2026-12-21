const CUSTOM_ENDPOINT_STORAGE_KEY = 'ppkb_gas_webapp_url_override';

export function getGasEndpointUrl() {
  const envUrl = (import.meta.env.VITE_GAS_WEBAPP_URL || '').trim();
  const isEnvValid = envUrl && !envUrl.includes('GANTI_DENGAN_ID_DEPLOYMENT_ANDA');
  if (isEnvValid) return envUrl;

  try {
    const override = (window.localStorage.getItem(CUSTOM_ENDPOINT_STORAGE_KEY) || '').trim();
    if (override) return override;
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }

  return '';
}

export function saveGasEndpointOverride(url) {
  try {
    if (!url || !url.trim()) {
      window.localStorage.removeItem(CUSTOM_ENDPOINT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CUSTOM_ENDPOINT_STORAGE_KEY, url.trim());
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}

export async function submitToGoogleSheet(payload) {
  const endpoint = getGasEndpointUrl();
  if (!endpoint) {
    throw new Error(
      'URL Google Apps Script belum dikonfigurasi. Atur VITE_GAS_WEBAPP_URL pada environment Cloudflare / .env atau masukkan URL Web App pada tombol Pengaturan Backend.'
    );
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    // Gunakan text/plain agar Google Apps Script Web App tidak memicu preflight CORS OPTIONS
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Server merespons dengan status ${response.status}.`);
  }

  const result = await response.json();
  if (!result || result.status !== 'success') {
    throw new Error(result?.message || 'Gagal menyimpan data ke Google Sheets.');
  }

  return result;
}
