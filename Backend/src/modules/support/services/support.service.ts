import { Injectable } from '@nestjs/common';

export interface FaqEntry {
  question: string;
  answer: string;
}

// In-scope help content for the live-queue companion (no medical advice).
const FAQ: FaqEntry[] = [
  {
    question: 'How do I join a queue?',
    answer: 'Select a clinic and doctor, then book or check in. You receive a token and can watch your live position.',
  },
  {
    question: 'When should I head to the clinic?',
    answer: 'MyTurn shows an estimated wait and sends an alert as your turn approaches so you can arrive on time.',
  },
  {
    question: 'What if I lose connection?',
    answer: 'Your last known status stays visible and updates automatically once you reconnect. The server is always the source of truth.',
  },
  {
    question: 'I did not receive my code.',
    answer: 'Wait for the resend timer, then request a new code, or contact the clinic reception for help.',
  },
];

@Injectable()
export class SupportService {
  getFaq(): FaqEntry[] {
    return FAQ;
  }
}
