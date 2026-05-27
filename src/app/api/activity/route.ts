import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function GET() {
  let gmailRows: any[] = [];
  let githubRows: any[] = [];

  // 1. Fetch Gmail threads
  try {
    const gmailCommand = `coral sql "SELECT id, snippet FROM gmail.threads LIMIT 5;" --format json`;
    const { stdout } = await execPromise(gmailCommand);
    if (stdout && stdout.trim()) {
      const parsed = JSON.parse(stdout);
      gmailRows = parsed.map((row: any) => ({
        id: row.id || `gmail_${Math.random()}`,
        type: 'email',
        title: 'New Inbox Activity',
        description: row.snippet || ''
      }));
    }
  } catch (error) {
    console.error('Failed to fetch Gmail activity:', error);
  }

  // 2. Fetch GitHub commits
  try {
    const githubCommand = `coral sql "SELECT committer__name, sha FROM github.commits WHERE owner = 'positiveabhii' AND repo = 'anti-ghosting-ai-agent-coral' LIMIT 5;" --format json`;
    const { stdout } = await execPromise(githubCommand);
    if (stdout && stdout.trim()) {
      const parsed = JSON.parse(stdout);
      githubRows = parsed.map((row: any, index: number) => ({
        id: `github_${index}_${Date.now()}`,
        type: 'github',
        title: 'Code Shipped',
        description: row.committer__name ? `Committed by ${row.committer__name} (SHA: ${(row.sha || '').slice(0, 7)})` : 'Activity detected in repository'
      }));
    }
  } catch (error) {
    console.error('Failed to fetch GitHub activity:', error);
  }

  // 3. Combine and alternate them cleanly
  const combined: any[] = [];
  const maxLen = Math.max(gmailRows.length, githubRows.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < gmailRows.length) combined.push(gmailRows[i]);
    if (i < githubRows.length) combined.push(githubRows[i]);
  }

  return NextResponse.json(combined);
}
