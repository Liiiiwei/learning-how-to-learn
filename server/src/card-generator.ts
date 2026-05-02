import { GoogleGenerativeAI } from "@google/generative-ai";
import { v4 as uuidv4 } from "uuid";
import type { Card, CategoryId } from "./types.js";

export function buildPrompt(transcript: string, category?: CategoryId): string {
  const categoryInstruction = category
    ? `分類為：${category}`
    : `請根據內容自動判斷最適合的分類（concept、example、tips、advanced 擇一）`;

  return `你是一個教學助手。根據以下講師的口述逐字稿，提取一個核心重點，生成一張教學卡片。

規則：
- title：≤ 15 字，精簡扼要
- summary：≤ 100 字，用學員能理解的方式描述，包含足夠細節讓學員回顧時能理解重點
- ${categoryInstruction}

逐字稿：
${transcript}

回傳格式（純 JSON，不要其他文字）：
{"title": "...", "summary": "...", "category": "concept|example|tips|advanced"}`;
}

interface ParsedCard {
  title: string;
  summary: string;
  category: CategoryId;
}

export class CardGenerator {
  private model: ReturnType<GoogleGenerativeAI["getGenerativeModel"]>;

  constructor(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  }

  async generate(transcript: string, category?: CategoryId): Promise<Card> {
    const result = await this.model.generateContent(
      buildPrompt(transcript, category),
    );
    const text = result.response.text();
    const parsed = this.parseResponse(text);

    const now = new Date();
    return {
      id: uuidv4(),
      title: parsed.title,
      summary: parsed.summary,
      category: parsed.category,
      timestamp: `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`,
      createdAt: now.toISOString(),
    };
  }

  parseResponse(text: string): ParsedCard {
    const jsonMatch = text.match(
      /\{[\s\S]*?"title"[\s\S]*?"summary"[\s\S]*?"category"[\s\S]*?\}/,
    );
    if (!jsonMatch) {
      throw new Error(`無法從 AI 回應中解析 JSON：${text}`);
    }

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.title || !parsed.summary || !parsed.category) {
      throw new Error("AI 回應缺少必要欄位");
    }

    return {
      title: parsed.title,
      summary: parsed.summary,
      category: parsed.category as CategoryId,
    };
  }
}
