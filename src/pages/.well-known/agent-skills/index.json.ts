import type { APIRoute } from "astro";
import { skillDescription, skillMarkdown, skillName } from "../../../lib/skill";

const sha256 = async (text: string): Promise<string> =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");

export const GET: APIRoute = async () =>
  Response.json({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: skillName,
        type: "skill-md",
        description: skillDescription,
        url: `/.well-known/agent-skills/${skillName}/SKILL.md`,
        digest: `sha256:${await sha256(skillMarkdown)}`,
      },
    ],
  });
