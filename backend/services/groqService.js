const Groq = require('groq-sdk');

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const generateStudyTip = async ({ topicName, subjectName, classification, initialDifficulty }) => {

  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: `
          You are a helpful study assistant for college students.
          
          A student needs help with:
          - Subject: ${subjectName}
          - Topic: ${topicName}
          - Topic Difficulty: ${initialDifficulty}
          - Student's Current Level: ${classification}
          
          Give a short, focused, practical study tip (maximum 5 sentences).
          Be specific to the topic, not generic advice.
          Use simple language for a college student.
        `
      }
    ],
    max_tokens: 200
  });

  return response.choices[0].message.content;
};

const chatWithContext = async ({ message, contextStr }) => {
  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are an AI study assistant for college students. You have access to the student's actual study data.
        
Current Student Context:
${contextStr}

Use this context to give personalized, data-backed advice when the student asks questions.
Keep your answers concise, practical, and conversational. Do not output raw data unless relevant.`
      },
      {
        role: 'user',
        content: message
      }
    ],
    max_tokens: 300
  });

  return response.choices[0].message.content;
};

module.exports = { generateStudyTip, chatWithContext };