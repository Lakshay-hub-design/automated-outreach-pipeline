import axios from "axios";

const BREVO_API_KEY = process.env.BREVO_API_KEY;

export async function sendEmail({
  to,
  name,
  company,
  title,
}) {
  try {
    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          name: process.env.BREVO_SENDER_NAME,
          email: process.env.BREVO_SENDER_EMAIL,
        },

        to: [
          {
            email: to,
            name,
          },
        ],

        subject: `Helping ${company} scale outbound prospecting`,

        htmlContent: `
            <p>Hi ${name},</p>

            <p>
            I came across ${company} while researching companies in your space and noticed your role as ${title}.
            </p>

            <p>
            I'm building automated outreach workflows that help teams identify prospects, enrich contact data, and launch personalized campaigns more efficiently.
            </p>

            <p>
            I thought this might be relevant to the work you're doing at ${company}.
            </p>

            <p>
            Would you be open to a quick conversation sometime next week?
            </p>

            <p>
            Best regards,<br/>
            ${process.env.BREVO_SENDER_NAME}
            </p>
            `,
      },
      {
        headers: {
          "api-key": BREVO_API_KEY,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (err) {
    console.log(
      err.response?.data || err.message
    );
    return null;
  }
}