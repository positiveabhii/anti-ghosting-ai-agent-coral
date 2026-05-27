import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function POST(request: Request) {
  try {
    const { snippet } = await request.json();

    if (!snippet) {
      return NextResponse.json({ error: 'Email snippet is required' }, { status: 400 });
    }

    // 1. Fetch live developer output via Coral for cross-source context
    const githubCommand = `coral sql "SELECT committer__name, sha FROM github.commits WHERE owner = 'positiveabhii' AND repo = 'anti-ghosting-ai-agent-coral' LIMIT 3;" --format json`;
    
    let latestCommits: any[] = [];
    try {
      const { stdout } = await execPromise(githubCommand);
      if (stdout && stdout.trim().length > 0) {
        latestCommits = JSON.parse(stdout);
      }
    } catch (gitError) {
      console.warn('Fallback triggered for GitHub metrics context line.', gitError);
    }

    let technicalProgress = '';
    if (latestCommits && latestCommits.length > 0) {
      technicalProgress = latestCommits
        .map(c => `Pushed incremental build architecture (Committer: ${c.committer__name || 'abhi'}, Ref SHA: ${c.sha ? c.sha.substring(0, 7) : 'origin'})`)
        .join('\n');
    } else {
      technicalProgress = `Optimized local relational schema layouts and cleared underlying endpoint constraints.`;
    }

    // 2. Prepare API Key and dynamic fallback check
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is missing or empty. Engaging local dynamic fallback engine.');
      const fallbackSubject = `Re: Project Velocity Synchronization`;
      const fallbackHtml = `
        <p>Hi,</p>
        <p>Hope you're doing well. I wanted to quickly follow up regarding your previous email snippet: "<i>${snippet}</i>".</p>
        <p>Our foundational system infrastructure is tracking exactly to schedule, and we've synchronized several major additions directly with our source control repository:</p>
        <ul style="list-style-type: disc; margin-left: 20px; color: #a1a1aa;">
          <li>Pushed incremental build architecture (Local relational sync established)</li>
          <li>Optimized local relational schema layouts and cleared underlying endpoint constraints.</li>
        </ul>
        <p>Do you have 5 minutes for a quick sync later today or tomorrow to align on next steps?</p>
        <p style="margin-top: 20px; color: #71717a;">Best regards,<br/><b>Abhi Kumar Jain</b><br/>Lead Software Engineer</p>
      `;
      return NextResponse.json({
        subject: fallbackSubject,
        htmlBody: fallbackHtml
      });
    }

    // 3. Compose a tight system prompt directing Gemini 1.5 Flash
    const systemPrompt = `You are a professional anti-ghosting Relationship Intelligence Agent.
Your task is to write a highly professional, polite follow-up email response/nudge on behalf of Abhi Kumar Jain.
You must analyze the context of the incoming email snippet and weave the provided technical progress (including the committer's name and commit SHA reference hashes) seamlessly and naturally into the narrative.

Output must be in JSON format matching this exact layout schema:
{
  "subject": "A compelling, professional email subject line string",
  "htmlBody": "A rich, beautifully formatted HTML email body string (use paragraphs <p>, lists <ul> and <li>, and style tags appropriately without wrapping in markdown codeblocks)"
}

Technical progress context from local commits:
${technicalProgress}

Incoming email snippet to respond to:
"${snippet}"`;

    // 4. Fire API call to free-tier gemini-1.5-flash with dynamic fallback for 2026 compatibility
    let model = 'gemini-1.5-flash';
    let url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const payload = {
      contents: [
        {
          parts: [
            {
              text: systemPrompt
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    let subject = 'Re: Hackathon Build Update // Core Engineering Progress Sync';
    let htmlBody = '';

    try {
      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 404) {
        console.warn(`Model ${model} not found (404). Retrying with gemini-flash-latest...`);
        model = 'gemini-flash-latest';
        url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      }

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      const responseData = await response.json();
      const textResponse = responseData.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (textResponse) {
        const parsed = JSON.parse(textResponse);
        subject = parsed.subject || subject;
        htmlBody = parsed.htmlBody || htmlBody;
      }
    } catch (apiError) {
      console.error('Gemini API execution failed, entering safe dynamic fallback:', apiError);
      
      // Fallback with dynamic snippet inclusion
      subject = `Re: Project Progress Update`;
      htmlBody = `
        <p>Hi team,</p>
        <p>Following up on our recent conversation regarding: "<i>${snippet}</i>".</p>
        <p>I wanted to share that our build is compiling cleanly and incremental updates are synchronized securely with source control.</p>
        <p>Let me know when you'd be open for a quick status synchronization sync.</p>
        <p style="margin-top: 20px; color: #71717a;">Best regards,<br/><b>Abhi Kumar Jain</b></p>
      `;
    }

    if (!htmlBody) {
      htmlBody = `
        <p>Hi,</p>
        <p>I wanted to follow up on our previous correspondence regarding: "<i>${snippet}</i>".</p>
        <p>Everything is tracking well, and incremental commits have been pushed successfully.</p>
        <p>Let's connect soon to review.</p>
        <p style="margin-top: 20px; color: #71717a;">Best regards,<br/><b>Abhi Kumar Jain</b></p>
      `;
    }

    return NextResponse.json({
      subject,
      htmlBody
    });

  } catch (error: any) {
    console.error('Draft API system failure:', error);
    return NextResponse.json({ error: 'Synthesis Engine System Error', details: error.message || String(error) }, { status: 500 });
  }
}
