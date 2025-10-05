const axios = require('axios');

const WA_TOKEN = process.env.WHATSAPP_TOKEN || '';
const WA_PHONE_ID = process.env.WHATSAPP_PHONE_ID || '';

async function sendOtpWhatsApp(phoneNumber, code) {
  if (!WA_TOKEN || !WA_PHONE_ID) {
    console.warn('WhatsApp credentials missing; skipping send');
    return { skipped: true };
  }
  const url = `https://graph.facebook.com/v20.0/${WA_PHONE_ID}/messages`;
  const payload = {
    messaging_product: 'whatsapp',
    to: phoneNumber,
    type: 'template',
    template: {
      name: 'otp_template',
      language: { code: 'en' },
      components: [
        { type: 'body', parameters: [{ type: 'text', text: code }] }
      ]
    }
  };
  const headers = {
    Authorization: `Bearer ${WA_TOKEN}`,
    'Content-Type': 'application/json',
  };
  const { data } = await axios.post(url, payload, { headers });
  return data;
}

module.exports = { sendOtpWhatsApp };

