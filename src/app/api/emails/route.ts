import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function GET() {
  try {
    // Execute the Coral CLI tool to fetch Gmail threads in JSON format
    const command = `coral sql "SELECT id, snippet FROM gmail.threads WHERE (LOWER(snippet) LIKE '%hackathon%' OR LOWER(snippet) LIKE '%founder%' OR LOWER(snippet) LIKE '%investor%' OR LOWER(snippet) LIKE '%client%' OR LOWER(snippet) LIKE '%devfolio%' OR LOWER(snippet) LIKE '%unstop%' OR LOWER(snippet) LIKE '%internshala%' OR LOWER(snippet) LIKE '%wellfound%') AND LOWER(snippet) NOT LIKE '%personal access token%' AND LOWER(snippet) NOT LIKE '%security alert%' AND LOWER(snippet) NOT LIKE '%verification%' AND LOWER(snippet) NOT LIKE '%noreply%' LIMIT 15;" --format json`;
    
    const { stdout, stderr } = await execPromise(command);
    
    if (stderr && stderr.trim().length > 0) {
      console.warn('Coral CLI Warning/Error:', stderr);
    }
    
    // Parse the JSON array from stdout
    const parsedData = JSON.parse(stdout);
    
    return NextResponse.json(parsedData);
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
