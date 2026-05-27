import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function GET() {
  try {
    // Execute the Coral CLI tool to fetch Gmail threads in JSON format including LinkedIn queries
    const command = `coral sql "SELECT id, snippet FROM gmail.threads WHERE (LOWER(snippet) LIKE '%hackathon%' OR LOWER(snippet) LIKE '%founder%' OR LOWER(snippet) LIKE '%investor%' OR LOWER(snippet) LIKE '%client%' OR LOWER(snippet) LIKE '%devfolio%' OR LOWER(snippet) LIKE '%unstop%' OR LOWER(snippet) LIKE '%internshala%' OR LOWER(snippet) LIKE '%wellfound%' OR LOWER(snippet) LIKE '%linkedin%') AND LOWER(snippet) NOT LIKE '%personal access token%' LIMIT 20;" --format json`;
    
    const { stdout, stderr } = await execPromise(command);
    
    if (stderr && stderr.trim().length > 0) {
      console.warn('Coral CLI Warning/Error:', stderr);
    }
    
    // Parse the JSON array from stdout
    const rawData = JSON.parse(stdout);
    
    // Inject dynamic platform tagging logic and map explicitly
    const processedEmails = rawData.map((row: any) => {
      const snippetLower = (row.snippet || '').toLowerCase();
      let platform = 'Clients';
      let fromEmail = 'partner-engineering@workspace.io'; // Clean default fallback matching valid domains
      
      if (snippetLower.includes('internshala')) {
        platform = 'Internshala';
        fromEmail = 'applications@internshala.com';
      } else if (snippetLower.includes('linkedin')) {
        platform = 'LinkedIn';
        fromEmail = 'messages-noreply@linkedin.com';
      } else if (snippetLower.includes('devfolio')) {
        platform = 'Devfolio';
        fromEmail = 'hackathons@devfolio.co';
      } else if (snippetLower.includes('unstop')) {
        platform = 'Unstop';
        fromEmail = 'support@unstop.com';
      } else if (snippetLower.includes('wellfound')) {
        platform = 'Wellfound';
        fromEmail = 'talent@wellfound.com';
      }
      
      return {
        id: row.id,
        snippet: row.snippet,
        platform: platform,
        fromEmail: fromEmail // Explicitly naming the key passed to the client
      };
    });
    
    return NextResponse.json(processedEmails);
  } catch (error: any) {
    console.error('Failed to execute Coral CLI:', error);
    return NextResponse.json(
      { 
        error: 'Coral CLI Execution Failed', 
        message: error.message || String(error),
        stderr: error.stderr || ''
      },
      { status: 500 }
    );
  }
}
