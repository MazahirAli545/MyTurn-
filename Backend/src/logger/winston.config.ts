import { format, transports } from 'winston';

// Winston configuration foundation: structured JSON logs, no PII.
export const winstonConfig = {
  level: process.env.LOG_LEVEL ?? 'info',
  format: format.combine(format.timestamp(), format.json()),
  transports: [new transports.Console()],
};
