import React, { useCallback, useEffect, useState } from "react";
import ForgeReconciler, { Box, Button, Heading, Inline, Stack, Text } from "@forge/react";
import { requestJira } from "@forge/bridge";
import { buildHandoffBrief } from "../risk.js";
import { searchOpenIssues } from "../jira.js";
import { demoIssues } from "../demo-data.js";

const MAX_LIVE_ISSUES = 200;

function demoBrief() {
  const now = new Date();
  return buildHandoffBrief(demoIssues(now), now);
}

const App = () => {
  const [brief, setBrief] = useState(demoBrief);
  const [source, setSource] = useState("Demo data (loading live Jira issues…)");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const showDemo = useCallback(() => {
    setError("");
    setBrief(demoBrief());
    setSource("Demo data (curated examples covering every risk level)");
  }, []);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const issues = await searchOpenIssues(requestJira, { maxIssues: MAX_LIVE_ISSUES });
      if (issues.length === 0) {
        setBrief(demoBrief());
        setSource("Demo data (no open Jira issues found on this site)");
      } else {
        setBrief(buildHandoffBrief(issues));
        const capped = issues.length >= MAX_LIVE_ISSUES ? ", capped for a fast brief" : "";
        setSource(`Live Jira data (${issues.length} open issues${capped})`);
      }
    } catch (err) {
      setError(`Could not load Jira issues yet: ${err.message}. Showing demo data.`);
      setBrief(demoBrief());
      setSource("Demo data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  return (
    <Box padding="space.400">
      <Stack space="space.400">
        <Stack space="space.100">
          <Heading size="xlarge">Handoff Lens</Heading>
          <Text>
            Find ownerless, stale, blocked and soon-due work before a handoff drops it.
          </Text>
          <Text>{source}</Text>
          {error ? <Text>{error}</Text> : null}
          <Inline space="space.200">
            <Button appearance="primary" onClick={loadIssues} isDisabled={loading}>
              {loading ? "Refreshing…" : "Refresh Jira issues"}
            </Button>
            <Button appearance="default" onClick={showDemo} isDisabled={loading}>
              Show demo data
            </Button>
          </Inline>
        </Stack>

        <Inline space="space.300">
          <Text>Critical: {brief.counts.critical}</Text>
          <Text>High: {brief.counts.high}</Text>
          <Text>Medium: {brief.counts.medium}</Text>
          <Text>Low: {brief.counts.low}</Text>
        </Inline>

        <Stack space="space.300">
          <Heading size="large">Needs attention first</Heading>
          {brief.needsAttention.length === 0 ? (
            <Text>No high-risk handoffs right now. Nice and calm.</Text>
          ) : (
            brief.needsAttention.map(({ issue, risk }) => (
              <Box key={issue.key} padding="space.300">
                <Stack space="space.100">
                  <Heading size="medium">
                    {issue.key} · {risk.score}/100 · {risk.level}
                  </Heading>
                  <Text>{issue.summary}</Text>
                  <Text>Assignee: {issue.assignee ?? "Unassigned"}</Text>
                  {risk.reasons.map((reason) => (
                    <Text key={reason.code}>
                      • (+{reason.points}) {reason.message}
                    </Text>
                  ))}
                </Stack>
              </Box>
            ))
          )}
        </Stack>

        <Stack space="space.200">
          <Heading size="large">All ranked work</Heading>
          {brief.ranked.map(({ issue, risk }) => (
            <Text key={issue.key}>
              {issue.key} — {risk.score}/100 ({risk.level}) — {issue.summary}
            </Text>
          ))}
        </Stack>

        <Text>
          Scores are transparent: unassigned +25, stale up to +20, blocked +20, overdue +30
          or due soon +20, high priority +10, missing context +10.
        </Text>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
