import * as __requires_0 from 'imap-simple';
const __requires_0_default = __requires_0.default;
import * as __requires_1 from 'mailparser';
const __requires_1_default = __requires_1.default;
import * as __requires_2 from 'axios';
const __requires_2_default = __requires_2.default;

const __requires_lookup = { 'imap-simple': __requires_0_default || __requires_0, 'mailparser': __requires_1_default || __requires_1, 'axios': __requires_2_default || __requires_2 };

window.require = window.require || ((id) => {
	if (id in __requires_lookup) return __requires_lookup[id];
	throw new Error(`Cannot require modules dynamically (${id})`);
});

const exports = {}; const module = { exports };

const imaps = require('imap-simple');
const simpleParser = require('mailparser').simpleParser;
const axios = require('axios');

// --- SETTINGS ---
const config = {
    imap: {
        user: 'your-email@gmail.com',
        password: 'your-app-password', // 16-digit Google App Password
        host: 'imap.gmail.com',
        port: 993,
        tls: true,
        authTimeout: 3000
    }
};

const TELEGRAM_TOKEN = 'your-bot-token';
const CHAT_ID = 'your-chat-id';

async function notifyTelegram(subject) {
    const text = `🔔 New DM Alert!\nTarget: @permanentlypetty\nSubject: ${subject}`;
    await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        chat_id: CHAT_ID,
        text: text
    });
}

async function checkDMs() {
    try {
        const connection = await imaps.connect(config);
        await connection.openBox('INBOX');

        // Look for Unseen emails from your platform
        const searchCriteria = ['UNSEEN', ['FROM', 'OnlyFans']]; 
        const fetchOptions = { bodies: ['HEADER', 'TEXT'], markSeen: true };

        const messages = await connection.search(searchCriteria, fetchOptions);

        messages.forEach(item => {
            const subject = item.parts.filter(part => part.which === 'HEADER')[0].body.subject[0];
            console.log(`New DM found: ${subject}`);
            notifyTelegram(subject);
        });

        connection.end();
    } catch (err) {
        console.error("Sync Error:", err);
    }
}

// Check every 30 seconds
setInterval(checkDMs, 30000);
console.log("Mirror Tool active for @permanentlypetty...");


export default module.exports;