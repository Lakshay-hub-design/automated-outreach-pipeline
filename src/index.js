import "dotenv/config";
import fs from "fs/promises";
import readline from "readline/promises";

import findLookalikeCompanies from "./services/companies.api.js";
import { searchDecisionMakers } from "./services/prospeo.service.js";
import { sendEmail } from "./services/brevo.service.js";
import { delay } from "./utils/delay.js";

async function main() {
    const seedDomain = process.argv[2] || "stripe.com";

    const DRY_RUN = process.argv.includes("--dry-run");
  try {
    const seedDomain = process.argv[2] || "stripe.com";

    console.log("\n=================================");
    console.log(" AUTOMATED OUTREACH PIPELINE");
    console.log("=================================\n");

    console.log(`Seed Domain: ${seedDomain}`);

    // =====================================
    // STAGE 1
    // =====================================

    const companies = await findLookalikeCompanies(seedDomain);

    if (!companies.length) {
      console.log("No companies found.");
      return;
    }

    // =====================================
    // STAGE 2 + STAGE 3
    // Search People + Enrich Email
    // =====================================

    const allLeads = [];

    for (const company of companies) {
      console.log(`\n🔎 Searching decision makers for ${company.domain}`);

      try {
        const leads = await searchDecisionMakers(company.domain);

        console.log(`✅ Found ${leads.length} leads`);

        allLeads.push(...leads);

        // avoid Prospeo rate limits
        await delay(3000);
      } catch (err) {
        console.log(`❌ Failed ${company.domain}`);

        console.log(err.message);

        await delay(5000);
      }
    }
    const uniqueLeads = [
      ...new Map(allLeads.map((lead) => [lead.email, lead])).values(),
    ];
    // =====================================
    // SAFETY CHECKPOINT
    // =====================================

    console.log("\n=================================");
    console.log(" OUTREACH SUMMARY");
    console.log("=================================\n");

    console.log(`Companies Found : ${companies.length}`);

    console.log(`Verified Leads : ${uniqueLeads.length}`);

    console.log("\nSample Leads:\n");

    uniqueLeads.slice(0, 10).forEach((lead, index) => {
      console.log(`${index + 1}. ${lead.name}`);

      console.log(`   ${lead.title}`);

      console.log(`   ${lead.company}`);

      console.log(`   ${lead.email}\n`);
    });

    if (!uniqueLeads.length) {
      console.log("\nNo verified leads found.");

      return;
    }

    await fs.mkdir("./src/output", {
      recursive: true,
    });

    await fs.writeFile(
      "./src/output/leads.json",
      JSON.stringify(uniqueLeads, null, 2),
    );

    console.log("\n💾 Leads saved to src/output/leads.json");

    // =====================================
    // USER CONFIRMATION
    // =====================================

    if (DRY_RUN) {
      console.log("\n🧪 DRY RUN MODE");

      allLeads.forEach((lead, index) => {
        console.log(`${index + 1}. ${lead.name}`);

        console.log(`   ${lead.email}`);

        console.log(`   ${lead.company}\n`);
      });

      console.log("\nNo emails were sent.");

      return;
    }

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const answer = await rl.question("\nProceed with sending emails? (y/n): ");

    rl.close();

    if (answer.trim().toLowerCase() !== "y") {
      console.log("\nEmail sending cancelled.");

      return;
    }

    // =====================================
    // STAGE 4
    // SEND EMAILS
    // =====================================

    console.log("\n=================================");
    console.log(" SENDING EMAILS");
    console.log("=================================\n");

    let success = 0;
    let failed = 0;

    for (const lead of uniqueLeads) {
      console.log(`📧 Sending to ${lead.email}`);

      const result = await sendEmail({
        to: lead.email,
        name: lead.name,
        company: lead.company,
        title: lead.title,
      });

      if (result) {
        success++;

        console.log(`✅ Sent to ${lead.email}`);
      } else {
        failed++;

        console.log(`❌ Failed ${lead.email}`);
      }

      // avoid Brevo throttling
      await delay(1000);
    }

    // =====================================
    // FINAL REPORT
    // =====================================

    console.log("\n=================================");
    console.log(" EMAIL REPORT");
    console.log("=================================\n");

    console.log(`Success : ${success}`);
    console.log(`Failed  : ${failed}`);
    console.log(`Total   : ${uniqueLeads.length}`);

    const report = {
      timestamp: new Date().toISOString(),
      seedDomain,
      companiesFound: companies.length,
      verifiedLeads: uniqueLeads.length,
      emailsSent: success,
      emailsFailed: failed,
    };

    await fs.writeFile(
      "./src/output/report.json",
      JSON.stringify(report, null, 2),
    );

    console.log("\n📊 Report saved to src/output/report.json");

    console.log("\nPipeline Completed 🚀");
  } catch (err) {
    console.error("\nFatal Error:", err.message);
  }
}

main();
