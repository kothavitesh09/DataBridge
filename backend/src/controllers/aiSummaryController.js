import { config } from "../config.js";
import model from "../config/gemini.js";

const buildRecordsText = (records) => {
  return records
    .slice(0, 80)
    .map((record, index) => {
      return `${index + 1}. Beneficiary: ${record.beneficiaryName || "N/A"}, Location: ${record.location || "N/A"}, Activity: ${record.activityType || "N/A"}, Remarks: ${record.remarks || "N/A"}, Date: ${record.date || "N/A"}`;
    })
    .join("\n");
};

export const generateAiSummary = async (req, res) => {
  try {
    const { records = [] } = req.body;

    if (!config.GEMINI_API_KEY) {
      return res.status(500).json({ message: "GEMINI_API_KEY is missing in backend .env" });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "No records found for summary" });
    }

    const recordsText = buildRecordsText(records);
    const prompt = [
      "You summarize NGO field records in one short paragraph.",
      "Mention total work, main issue, and any location needing attention.",
      "Keep it under 45 words.",
      "",
      `Summarize these submitted NGO records:\n${recordsText}`,
    ].join("\n");
    const result = await model.generateContent(prompt);

    return res.status(200).json({
      summary: result.response.text().trim(),
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Could not generate AI summary",
      error: error.message,
    });
  }
};
