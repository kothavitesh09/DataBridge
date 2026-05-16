import model from "../config/gemini.js";

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    const result = await model.generateContent(message);

    const response = result.response.text();

    res.status(200).json({
      success: true,
      reply: response,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "AI error",
    });
  }
};