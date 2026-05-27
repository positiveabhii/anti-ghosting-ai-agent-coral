import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function GET() {
  try {
    // Execute the Coral CLI tool to fetch 5 most recent Gmail threads in JSON format
    const command = `coral sql "SELECT id, snippet FROM gmail.threads LIMIT 5;" --format json`;
    
    const { stdout, stderr } = await execPromise(command);
    
    if (stderr && stderr.trim().length > 0) {
      console.warn('Coral CLI Warning/Error:', stderr);
    }
    
    // Parse the JSON array from stdout
    const parsedData = JSON.parse(stdout);
    
    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('Failed to execute Coral CLI for activity:', error);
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
