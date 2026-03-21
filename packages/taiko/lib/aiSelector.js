const { getConfig } = require("./config");

async function healSelector(originalSelector, domSnapshot) {
    const config = getConfig();
    if (!config.aiFallback) return [];

    const description = typeof originalSelector === "string" ? originalSelector : originalSelector.description || "element";

    if (config.aiCustomFunction) {
        return await config.aiCustomFunction(description, domSnapshot);
    }

    const provider = config.aiProvider;
    const apiKey = config.aiApiKey;
    const model = config.aiModel;
    const baseUrl = config.aiBaseUrl;

    const prompt = `
Analyze this page DOM: ${domSnapshot}
The original selector "${description}" failed. Suggest 2-3 alternative Taiko selectors (e.g., button('text'), text('text', below('other'))).
Output only valid Taiko code as a JSON array of strings. Prefer semantic selectors.
`;

    try {
        let response;
        switch (provider) {
            case "openai": {
                const OpenAI = require("openai");
                const openai = new OpenAI({ apiKey });
                response = await openai.chat.completions.create({
                    model,
                    messages: [{ role: "user", content: prompt }],
                });
                const content = response.choices[0].message.content;
                return JSON.parse(content);
            }
            case "anthropic": {
                const Anthropic = require("@anthropic-ai/sdk");
                const anthropic = new Anthropic({ apiKey });
                response = await anthropic.messages.create({
                    model,
                    max_tokens: 1000,
                    messages: [{ role: "user", content: prompt }],
                });
                const content = response.content[0].text;
                return JSON.parse(content);
            }
            case "ollama": {
                const fetch = require("node-fetch"); // Assume installed
                response = await fetch(`${baseUrl}/api/generate`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ model, prompt, stream: false }),
                });
                const data = await response.json();
                return JSON.parse(data.response);
            }
            default:
                throw new Error(`Unsupported AI provider: ${provider}`);
        }
    } catch (error) {
        console.warn("AI healing failed:", error.message);
        return [];
    }
}

module.exports = { healSelector };