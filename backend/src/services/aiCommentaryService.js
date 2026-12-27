const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function generateCommentary(matchData) {
    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: "system",
                content: `You are a professional cricket commentator.
                Generate exciting, natural commentary in simple English.
                Use only the supplied match information.
                Never invent runs, wickets or events.
                Keep commentary within 2-3 sentences.`
            },
            {
                role: "user",
                content: JSON.stringify(matchData)
            }
        ],
       model: "openai/gpt-oss-120b",
        temperature: 0.7,
        max_tokens: 150
    });

    return completion.choices[0].message.content;
}

async function askMatchAI(matchData, question) {
    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: "system",
                content: `You are Krikbuzz Live's cricket expert.

Answer questions about cricket matches using only
the supplied match data.

Rules:
- Use simple English.
- Give clear and helpful answers.
- Never invent scores, wickets or statistics.
- If information is missing, clearly say so.
- Keep answers concise and informative.`
            },
            {
                role: "user",
                content: `
Match information:
${JSON.stringify(matchData)}

User question:
${question}
`
            }
        ],
        model: "openai/gpt-oss-120b",
        temperature: 0.5,
        max_tokens: 250
    });

    return completion.choices[0].message.content;
}

module.exports = {
    generateCommentary,
    askMatchAI
};