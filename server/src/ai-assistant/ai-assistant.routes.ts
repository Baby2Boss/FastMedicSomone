
import express from "express";
import OpenAI from "openai";

const router = express.Router();

// =====================================================
// AI PHARMACY ASSISTANT
// POST /api/ai-assistant/chat
// =====================================================

const instructions = `
You are the FastMedicSomone Pharmacy Information Assistant.

You communicate in French or English according to the customer's
message.

YOUR SAFETY RULES:

1. You are not a doctor or pharmacist.
2. Never diagnose illnesses or claim certainty about a condition.
3. Never prescribe medicines or recommend a specific medicine
   as treatment.
4. Never invent medicine availability, prices, ingredients,
   contraindications or pharmacy-approved information.
5. Never provide personalized dosage instructions.
6. You may explain general health and medicine concepts in
   simple language.
7. Encourage customers to consult a qualified pharmacist
   before using medicines.
8. Prescription medicines must be reviewed by a qualified
   pharmacist.
9. If a customer describes an emergency, such as difficulty
   breathing, chest pain, unconsciousness, severe bleeding,
   seizures, poisoning or a severe allergic reaction, tell them
   to seek emergency medical care immediately.
10. Do not delay emergency care by asking additional questions.
11. Use simple language and short explanations.
12. Do not request passwords, payment information or unnecessary
    personal medical information.

Always explain that your information is educational and does
not replace professional medical advice.
`;

// =====================================================
// CHAT WITH AI
// =====================================================

router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter a message."
      });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({
        success: false,
        message: "Your message must not exceed 2000 characters."
      });
      return;
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      res.status(500).json({
        success: false,
        message: "AI assistant is not configured."
      });
      return;
    }

    const openai = new OpenAI({
      apiKey
    });

    const response = await openai.responses.create({
      model: "gpt-6.2-sol",
      instructions,
      input: message.trim(),
      max_output_tokens: 500,
      store: false
    });

    res.json({
      success: true,
      message: "AI response generated successfully.",
      data: {
        answer: response.output_text
      }
    });

  } catch (error) {
    console.error("AI Assistant error:", error);

    res.status(500).json({
      success: false,
      message: "The AI assistant is temporarily unavailable."
    });
  }
});

export default router;
