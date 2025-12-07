import { NextResponse } from "next/server";

export async function GET(request) {
  const cookies = request.cookies;
  const headers = request.headers;
  
  const debugInfo = {
    cookies: Object.fromEntries(cookies.entries()),
    headers: Object.fromEntries(headers.entries()),
    url: request.url,
    method: request.method,
    timestamp: new Date().toISOString()
  };
  
  console.log("[Debug] Request info:", debugInfo);
  
  return NextResponse.json(debugInfo);
}

