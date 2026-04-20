const { Client, LocalAuth } = require('whatsapp-web.js');
const express = require('express');
const app = express();
const port = 8080;

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.initialize();

// Главная страница с полем ввода номера
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>WhatsApp Pairing Bot</title>
            <style>
                body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f2f5; }
                .container { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center; }
                input { padding: 12px; width: 280px; border: 1px solid #ddd; border-radius: 5px; font-size: 16px; outline: none; }
                button { padding: 12px 24px; background: #25D366; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; margin-top: 15px; }
                button:hover { background: #128C7E; }
                #code { margin-top: 25px; font-size: 32px; font-weight: bold; color: #075E54; letter-spacing: 4px; }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>WhatsApp Web JS Bot</h2>
                <p>Enter your WhatsApp number with country code</p>
                <input type="text" id="phoneNumber" placeholder="Example: 79001112233">
                <br>
                <button onclick="getCode()">Generate Pairing Code</button>
                <div id="code"></div>
            </div>

            <script>
                async function getCode() {
                    const num = document.getElementById('phoneNumber').value;
                    const display = document.getElementById('code');
                    if(!num) return alert('Please enter a number');
                    
                    display.innerText = "Generating...";
                    try {
                        const response = await fetch('/pair?phone=' + num);
                        const data = await response.text();
                        display.innerHTML = "Your pairing code is:<br>" + data;
                    } catch (e) {
                        display.innerText = "Error!";
                    }
                }
            </script>
        </body>
        </html>
    `);
});

// Endpoint для генерации кода /pair
app.get('/pair', async (req, res) => {
    const phone = req.query.phone;
    if (!phone) return res.status(400).send('No phone provided');

    try {
        const code = await client.requestPairingCode(phone);
        res.send(code);
    } catch (err) {
        res.status(500).send('Error');
    }
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://127.0.0.1:${port}`);
});
