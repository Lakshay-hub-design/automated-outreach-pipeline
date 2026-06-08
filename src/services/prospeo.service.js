import axios from "axios";
import { enrichPerson } from "./prospeo.enrich.js";
import { delay } from "../utils/delay.js";

const API_KEY = process.env.PROSPEO_API_KEY;

export async function searchDecisionMakers(domain) {
  try {
    const response = await axios.post(
      "https://api.prospeo.io/search-person",
      {
        page: 1,
        filters: {
          company: {
            websites: {
              include: [domain],
            },
          },
          person_seniority: {
            include: [
              "Founder/Owner",
              "C-Suite",
              "Vice President",
            ],
          },
        },
      },
      {
        headers: {
          "X-KEY": API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const results = response.data?.results || [];

    if (!results.length) {
      return [];
    }

    const topPeople = results.slice(0, 3);

    const enrichedLeads = [];

    for (const item of topPeople) {
      const personId = item.person.person_id;

      const enriched = await enrichPerson(personId);

      if (
        !enriched ||
        !enriched.person?.email?.revealed
      ) {
        continue;
      }

      enrichedLeads.push({
        personId,
        name: enriched.person.full_name,
        title: enriched.person.current_job_title,

        email:
          enriched.person.email.email,

        emailStatus:
          enriched.person.email.status,

        company:
          enriched.company?.name,

        domain:
          enriched.company?.domain,

        linkedin:
          enriched.person.linkedin_url,
      });
      await delay(3000);
    }

    return enrichedLeads;
  } catch (err) {
    const data = err.response?.data;

    if (data?.error_code === "NO_RESULTS") {
      return [];
    }

    if (
      data?.error_code === "Rate limit exceeded"
    ) {
      throw new Error(
        "Prospeo rate limit exceeded"
      );
    }

    console.log(data || err.message);

    return [];
  }
}