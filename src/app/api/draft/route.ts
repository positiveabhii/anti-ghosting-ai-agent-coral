import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { snippet } = await request.json();
    const normalizedSnippet = (snippet || '').toLowerCase();

    let draft = "Hi, just dropping a quick note to keep this thread at the top of your inbox. Let me know if you have any updates on your end!";

    if (normalizedSnippet.includes('hackathon')) {
      draft = "Hi there, just wanted to follow up on our hackathon team alignment. Let me know when you're free for a quick sync to finalize our project scope!";
    } else if (normalizedSnippet.includes('founder') || normalizedSnippet.includes('investor')) {
      draft = "Hi, hope you're doing well. Following up on our previous conversation regarding the platform build. I'd love to drop a quick update when your schedule allows.";
    }

    return NextResponse.json({ draft });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 400 });
  }
}
