// Type declarations for resend module
// Install with: npm install resend
// This file provides type safety until the package is installed.
declare module 'resend' {
  export class Resend {
    constructor(apiKey: string);
    emails: {
      send(params: {
        from: string;
        to: string;
        subject: string;
        text: string;
      }): Promise<{ id: string }>;
    };
  }
}
