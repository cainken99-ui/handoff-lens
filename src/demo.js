import { buildHandoffBrief } from "./risk.js";
import { demoIssues } from "./demo-data.js";

const now = new Date();
console.log(JSON.stringify(buildHandoffBrief(demoIssues(now), now), null, 2));
