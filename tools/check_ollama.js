const http = require('http');

const options = {
    hostname: 'localhost',
    port: 11434,
    path: '/api/tags',
    method: 'GET',
};

console.log("⚡ Testing connection to Ollama at http://localhost:11434...");

const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        if (res.statusCode === 200) {
            try {
                const response = JSON.parse(data);
                const models = response.models || [];
                const requiredModel = "deepseek-r1:8b";
                const hasModel = models.some(m => m.name.includes(requiredModel));

                console.log("✅ Ollama is ONLINE.");
                console.log(`📋 Available Models: ${models.map(m => m.name).join(', ')}`);

                if (hasModel) {
                    console.log(`✅ Required model '${requiredModel}' is PRESENT.`);
                    process.exit(0);
                } else {
                    console.error(`❌ Required model '${requiredModel}' is MISSING.`);
                    console.log(`   Run: ollama pull ${requiredModel}`);
                    process.exit(1);
                }
            } catch (e) {
                console.error("❌ Failed to parse Ollama response:", e.message);
                process.exit(1);
            }
        } else {
            console.error(`❌ Ollama returned status code: ${res.statusCode}`);
            process.exit(1);
        }
    });
});

req.on('error', (e) => {
    console.error(`❌ Connection failed: ${e.message}`);
    console.log("   Is Ollama running? Try 'ollama serve'");
    process.exit(1);
});

req.end();
