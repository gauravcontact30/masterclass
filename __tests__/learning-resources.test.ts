import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LEARNING_RESOURCES, learningResourcesFor } from "@/lib/media/learning-resources";
import { screensFor } from "@/lib/media/official-screens";

test("every captured preview is a real local JPEG with source attribution", () => {
  for (const resource of LEARNING_RESOURCES) {
    const file = join(process.cwd(), "public", resource.src);
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file).subarray(0, 3).toString("hex")).toBe("ffd8ff");
    expect(new URL(resource.page).protocol).toBe("https:");
    expect(resource.credit).toBeTruthy();
    expect(resource.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});

test("matches catalogue and lesson titles without borrowing unrelated product screenshots", () => {
  expect(learningResourcesFor("Popular AWS services")).toHaveLength(2);
  expect(learningResourcesFor("AWS Services")).toHaveLength(2);
  expect(learningResourcesFor("Next.js 16+")).toHaveLength(1);
  expect(learningResourcesFor("React Testing Library")).toHaveLength(0);
  expect(learningResourcesFor("Maths")).toHaveLength(0);
  expect(screensFor("AWS", "Storage", "Amazon S3").some(s => s.src.includes("aws-s3-guide"))).toBe(true);
  expect(screensFor("AWS", "Security", "Amazon Cognito")).toHaveLength(0);
  expect(screensFor("AWS", "Compute", "AWS Lambda").some(s => s.credit.includes("Medium"))).toBe(true);
});
