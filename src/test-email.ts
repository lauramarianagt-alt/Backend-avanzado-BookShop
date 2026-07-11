import "dotenv/config";

import { NodemailerEmailService } from "./infraestructure/shared/NodemailerEmailService";

async function main(): Promise<void> {
  const emailService = new NodemailerEmailService();

  await emailService.send({
    to: "seller@test.com",
    subject: "BookShop email test",
    text: "MailDev is working correctly.",
    html: "<h1>BookShop</h1><p>MailDev is working correctly.</p>",
  });

  console.log("Test email sent");
}

main().catch((error: unknown) => {
  console.error("Could not send test email", error);
  process.exit(1);
});