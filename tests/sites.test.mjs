import assert from "node:assert/strict";
import test from "node:test";
import { kakomonn } from "../reader/src/sites/kakomonn.js";
import { DEFAULT_SITE, STUDYZ_BOKI3_SITE, canonicalQuestionIds, isSite, sourceForURL,
  questionURL, questionIdFromURL, scheduledQuestionId, siteStartURL, launchQuestionURL, openSite } from "../contracts/sites.mjs";
import { celebrationURL } from "@expgolemclone/congratulations/celebration";

test("sources distinguish the course from its hostname without changing existing identities", () => {
  assert.equal(isSite(DEFAULT_SITE), true);
  assert.equal(isSite(STUDYZ_BOKI3_SITE), true);
  for (const invalid of ["1studyz.com", "1studyz.com/boki2", "kakomonn.com", "fake.kakomonn.com.evil.test", null]) {
    assert.equal(isSite(invalid), false, String(invalid));
  }
  assert.equal(sourceForURL("https://1studyz.com/boki3/test/17139/").id, STUDYZ_BOKI3_SITE);
  for (const invalid of ["https://1studyz.com/boki30/test/1/", "https://1studyz.com/boki2/test/1/",
    "https://1studyz.com:444/boki3/test/1/", "http://1studyz.com/boki3/test/1/", "https://user@1studyz.com/boki3/test/1/"]) {
    assert.equal(sourceForURL(invalid), null, invalid);
  }
});

test("each source owns canonical, strict scheduled URLs and a session-aware launch destination", () => {
  assert.equal(questionURL(DEFAULT_SITE, "1"), "https://chushoks.kakomonn.com/questions/1");
  const question = questionURL(STUDYZ_BOKI3_SITE, "17139");
  assert.equal(question, "https://1studyz.com/boki3/test/17139/");
  assert.equal(scheduledQuestionId(question, STUDYZ_BOKI3_SITE), "17139");
  assert.equal(questionIdFromURL(question.slice(0, -1), STUDYZ_BOKI3_SITE), "17139");
  for (const invalid of [question.slice(0, -1), question + "?x=1", question + "#answer",
    question.replace("1studyz.com", "1studyz.com.evil.test"), question.replace("boki3", "boki2"),
    question.replace("17139", "9223372036854775808")]) {
    assert.equal(scheduledQuestionId(invalid, STUDYZ_BOKI3_SITE), null, invalid);
  }
  assert.equal(launchQuestionURL(question, STUDYZ_BOKI3_SITE), siteStartURL(STUDYZ_BOKI3_SITE));
  assert.equal(new URL(celebrationURL({ source: STUDYZ_BOKI3_SITE, date: "2026-11-16", achievement: "daily-study-quota" })).searchParams.get("source"), STUDYZ_BOKI3_SITE);
  assert.equal(launchQuestionURL(questionURL(DEFAULT_SITE, "1"), DEFAULT_SITE), questionURL(DEFAULT_SITE, "1"));
  assert.deepEqual(canonicalQuestionIds(["10", "2", "01"]), ["01", "2", "10"]);
  assert.throws(() => questionURL(STUDYZ_BOKI3_SITE, "x"), TypeError);
});

test("random session URLs identify native questions but never scheduled destinations", () => {
  const current = questionURL(DEFAULT_SITE, "1") + "?s=1";
  const next = questionURL(DEFAULT_SITE, "2") + "?s=1";
  const link = href => ({ href, textContent: "次の問題へ", getAttribute: () => null });
  assert.equal(kakomonn.currentQuestionId(null, current, DEFAULT_SITE), "1");
  assert.equal(kakomonn.nextQuestionURL(link(next), DEFAULT_SITE, current), next);
  assert.equal(scheduledQuestionId(current, DEFAULT_SITE), null);
  for (const url of [next + "&s=1", next + "#answer", next.replace("?s=1", "?x=1"),
    next.replace("/2?", "/next/2?"), next.replace("chushoks.", "other.")]) {
    assert.equal(kakomonn.currentQuestionId(null, url, DEFAULT_SITE), null, url);
    assert.equal(kakomonn.nextQuestionURL(link(url), DEFAULT_SITE, current), null, url);
  }
});

test("launch source selection rejects unknown or repeated parameters", () => {
  assert.equal(openSite(""), DEFAULT_SITE);
  assert.equal(openSite("?site=studyz-boki3"), STUDYZ_BOKI3_SITE);
  for (const invalid of ["?site=", "?site=1studyz.com", "?site=x&site=y", "?target=https://evil.test"]) {
    assert.equal(openSite(invalid), null);
  }
});
