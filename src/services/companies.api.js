import axios from "axios";
import chalk from "chalk";

async function findLookalikeCompanies(seedDomain) {
  const API_TOKEN = process.env.COMPANIES_API_TOKEN;

  if (!API_TOKEN) {
    throw new Error("COMPANIES_API_TOKEN is missing in .env");
  }

  console.log(
    chalk.cyan(
      "\n🔍 [Stage 1] Finding lookalike companies via The Companies API..."
    )
  );
  console.log(chalk.gray(`   Seed domain: ${seedDomain}`));

  try {
    const res = await axios.get(
      "https://api.thecompaniesapi.com/v2/companies/similar",
      {
        params: {
          domains: [seedDomain],
          size: 5,
          simplified: true,
        },
        headers: {
          Authorization: `Basic ${API_TOKEN}`,
        },
      }
    );

    const results = res.data?.companies || [];

    const companies = results.map((company) => ({
      companyName: company.about?.name || "Unknown",
      domain: company.domain?.domain || null,
      industry: company.about?.industry || "Unknown",
    }));

    const validCompanies = companies.filter(
      (company) => company.domain
    );

    console.log(
      chalk.green(
        `   ✅ Found ${validCompanies.length} lookalike companies`
      )
    );

    return validCompanies;
  } catch (err) {
    const status = err.response?.status;
    const message =
      err.response?.data?.message || err.message;

    throw new Error(
      `The Companies API error (${status}): ${message}`
    );
  }
}

export default findLookalikeCompanies;