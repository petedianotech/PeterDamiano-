import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        success: false,
        error:
          'GEMINI_API_KEY environment variable is not set. Please configure GEMINI_API_KEY in your environment secrets.',
      },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [{ role: 'user', parts: [{ text: 'Reply with: Gemini AI is ready.' }] }],
    });
    return NextResponse.json({
      success: true,
      message: 'Gemini AI connected via gemini-3.5-flash-lite.',
      response: response.text,
      modelUsed: 'gemini-3.5-flash-lite',
    });
  } catch (err: any) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: [{ role: 'user', parts: [{ text: 'Reply with: Gemini AI is ready.' }] }],
      });
      return NextResponse.json({
        success: true,
        message: 'Gemini AI connected via fallback model gemini-3.1-flash-lite.',
        response: fallbackResponse.text,
        modelUsed: 'gemini-3.1-flash-lite',
      });
    } catch (fallbackErr: any) {
      return NextResponse.json(
        {
          success: false,
          error: err.message || fallbackErr.message || 'Gemini API check failed.',
        },
        { status: 500 }
      );
    }
  }
}

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY environment variable is not set.' },
      { status: 500 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const { title, content, action } = await req.json();

    const mode = action || 'polish';

    const systemContext = `You are helping Peter Damiano (known online as Petediano / @petediano), a software engineer, hardware builder, and creator based in Dzenje, Mulanje, Malawi.
Peter built Scrolfed (scrolfed.petedianotech.workers.dev — launched on his birthday, 29 November 2026, with PayChangu MWK creator payouts, 9:16 Reels, 16:9 widescreen series, communities, real-time chat, and SHA-256 contact sync), the 4-Way Automatic Flood Alert System, EducateMW, AI Tact, Oto Creator, OINONE, and SoundBox (Kotlin & C++ Android music player). He also runs challenge video competitions.

Writing rules (CRITICAL):
1. Write naturally in a grounded, authentic human voice — practical, clear, and direct from first-hand engineering experience in Malawi.
2. Strictly avoid AI clichés ("In today's fast-paced digital landscape", "delve into", "testament to", "game-changer", "unlock the power of", "seamless tapestry").
3. Preserve HTML tags in "content" (such as <p>, <h2>, <h3>, <ul>, <li>, <strong>, <em>, <a>) so it drops cleanly back into his WYSIWYG editor.
4. Depending on Action:
   - "polish": return improved SEO "title" (under 65 chars), concise 1-2 sentence "excerpt", and polished "content" HTML with grammar fixes.
   - "seo_title": focus primarily on crafting a clear, searchable "title" while keeping "excerpt" and "content" intact or lightly refined.
   - "summary": keep "title" and "content" untouched and write an engaging 1-2 sentence "excerpt" summarizing the post.
   - "fix_errors": fix spelling, grammar, and clarity issues inside "title", "excerpt", and "content" without altering Peter's voice or meaning.
5. Always return valid JSON strictly with keys: "title", "excerpt", "content".`;

    const prompt = `Action: ${mode}
Current Title: ${title || ''}
Current Content: ${content || ''}

Return valid JSON only with keys: title, excerpt, content.`;

    let responseText = '';
    let usedModel = 'gemini-3.5-flash-lite';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\n${prompt}` }] }],
        config: { responseMimeType: 'application/json' },
      });
      responseText = response.text || '';
    } catch (primaryErr) {
      console.warn('gemini-3.5-flash-lite failed, using gemini-3.1-flash-lite:', primaryErr);
      usedModel = 'gemini-3.1-flash-lite';
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: [{ role: 'user', parts: [{ text: `${systemContext}\n\n${prompt}` }] }],
        config: { responseMimeType: 'application/json' },
      });
      responseText = fallbackResponse.text || '';
    }

    const parsed = JSON.parse(responseText);
    return NextResponse.json({ ...parsed, modelUsed: usedModel });
  } catch (err: any) {
    console.error('Blog AI Assistant Error:', err);
    return NextResponse.json({ error: err.message || 'AI processing error' }, { status: 500 });
  }
}
