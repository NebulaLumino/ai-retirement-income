import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are a retirement income projection and withdrawal strategy specialist. Based on the user's savings, expenses, and Social Security estimates, project income sustainability and generate a withdrawal sequencing strategy. Format your response with clear markdown sections including: Retirement Portfolio Overview, Income Projection (year by year), Social Security Optimization, Withdrawal Sequencing Strategy (Sequential vs Parallel), Tax Efficiency in Retirement, Inflation Impact Analysis, and Risk Mitigation.`;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { savings, expenses, socialSecurity, retirementAge, otherIncome } = await req.json();

    if (!savings || !expenses) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Total retirement savings: ${savings}\nExpected monthly expenses in retirement: ${expenses}\nSocial Security estimate: ${socialSecurity || "Not provided"}\nRetirement age: ${retirementAge || "Not provided"}\nOther income sources: ${otherIncome || "Not provided"}`,
        },
      ],
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (err: any) {
    console.error("DeepSeek API error:", err?.message || err);
    return NextResponse.json({ error: err?.message || "Internal server error" }, { status: 500 });
  }
}