import nodemailer, { Transporter } from "nodemailer";

import {
  EmailService,
  SendEmailInput,
} from "../../domain/shared/EmailService";

export class NodemailerEmailService implements EmailService {
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "localhost",
      port: Number(process.env.SMTP_PORT ?? 1025),
      secure: false,
    });
  }

  async send(input: SendEmailInput): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.EMAIL_FROM ?? "bookshop@localhost",
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.html ? { html: input.html } : {}),
    });
  }
}