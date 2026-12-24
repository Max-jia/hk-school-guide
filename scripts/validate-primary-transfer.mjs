import assert from "node:assert/strict";
import transferNotices from "../src/content/admissions/transfer-notices.json" with { type: "json" };
import {
  countTransferSchools, filterTransferNotices, isTransferOpen, transferApplicationStatus, transferGrades,
} from "../src/lib/admissions/transfers.ts";

assert.equal(new Set(transferNotices.map(row => row.id)).size, transferNotices.length);
for (const row of transferNotices) {
  assert.match(row.campusId, /^\d{10}$/);
  assert.match(row.sourceUrl, /^https?:\/\//);
  assert.ok(row.grades.every(grade => transferGrades.includes(grade)), row.id);
  if (row.phone) assert.match(row.phone, /^\d{8}$/);
  if (row.deadline && row.opensOn) assert.ok(row.opensOn <= row.deadline, row.id);
}
assert.equal(countTransferSchools([
  { campusId: "1234560001" }, { campusId: "1234560002" }, { campusId: "2345670001" },
]), 2);
const noticeStatus = (id, day) => transferApplicationStatus(transferNotices.find((row) => row.id === id), day, Date.parse(day + "T04:00Z"));
const rolling = { ...transferNotices.find((row) => row.id === "ffts-2627"), checkedOn: "2026-12-09" };
assert.equal(transferApplicationStatus(rolling, "2026-12-16", Date.parse("2026-12-16T04:00Z")), "全年接受申請");
assert.equal(transferApplicationStatus(rolling, "2026-12-17", Date.parse("2026-12-17T04:00Z")), "收表情況待覆核");
assert.equal(transferApplicationStatus({ ...rolling, checkedOn: "2027-08-30" }, "2027-09-01", Date.parse("2027-09-01T04:00Z")), "已截止");
assert.equal(noticeStatus("stfawmtps-2728", "2027-06-08"), "接受申請");
assert.equal(noticeStatus("stfawmtps-2728", "2027-06-09"), "已截止");
assert.equal(noticeStatus("kmw-2627", "2027-01-09"), "已截止");
assert.equal(noticeStatus("kmw-2728", "2027-05-02"), "尚未開始");
assert.equal(noticeStatus("kmw-2728", "2027-05-03"), "接受申請");
assert.equal(noticeStatus("kmw-2728", "2027-07-01"), "已截止");
const openP6 = (year, district, day) => filterTransferNotices(transferNotices, year, district, "P6")
  .filter((notice) => isTransferOpen(noticeStatus(notice.id, day ?? notice.checkedOn))).map((notice) => notice.id);
const currentP6AtReview = openP6("2026/27", "");
const kingsPrimary = filterTransferNotices(transferNotices, "2027/28", "中西區", "P6")
  .find((row) => row.id === "kcobaps1-2728");
assert.equal(kingsPrimary?.campusId, "5124430001");
assert.equal(kingsPrimary.opensOn, "2027-02-01");
assert.equal(kingsPrimary.deadline, undefined);
assert.equal(kingsPrimary.formUrl, undefined); // The download is still labelled 26-27.
assert.equal(noticeStatus(kingsPrimary.id, "2027-01-31"), "尚未開始");
assert.equal(noticeStatus("lkklps-2627", "2027-01-03"), "尚未開始");
assert.equal(noticeStatus("lkklps-2627", "2027-01-04"), "接受申請");
assert.equal(noticeStatus("lkklps-2627", "2027-01-29"), "接受申請");
assert.equal(noticeStatus("lkklps-2627", "2027-01-30"), "已截止");
assert.equal(noticeStatus("lkklps-2728", "2026-12-24"), "先致電確認收表");
for (const [district, id] of [
  ["深水埗區", "lcugps-2627"], ["中西區", "iws-2627"],
  ["南區", "hanacademy-2627"], ["離島區", "discoverymind-2627"],
]) {
  assert.ok(openP6("2026/27", district).includes(id), id);
}
for (const id of ["lskps-2627", "yotps-2627", "bwcss-2627"]) {
  assert.ok(filterTransferNotices(transferNotices, "2026/27", "", "P6").some((row) => row.id === id), id);
  assert.ok(!currentP6AtReview.includes(id), id);
}
for (const year of ["2026/27", "2027/28"]) {
  const p6 = filterTransferNotices(transferNotices, year, "", "P6");
  assert.ok(!p6.some((row) => ["2155200001", "6056380001"].includes(row.campusId)));
  assert.ok(p6.some((row) => row.campusId === "5903710002"));
}
assert.deepEqual(transferNotices.find((row) => row.id === "chungsing-2627")?.grades, ["P3", "P4"]);
const goodHope = filterTransferNotices(transferNotices, "2027/28", "黃大仙區", "P5")
  .find((row) => row.id === "ghs-primary-2728");
assert.ok(goodHope);
assert.deepEqual(goodHope.grades, ["P2", "P3", "P4", "P5"]);
for (const [localTime, expected] of [
  ["2027-03-19T08:59", "尚未開始"],
  ["2027-03-19T09:00", "接受申請"],
  ["2027-04-23T15:59", "接受申請"],
  ["2027-04-23T16:00", "已截止"],
  ["2027-04-29T13:00", "已截止"],
]) {
  assert.equal(transferApplicationStatus(goodHope, localTime.slice(0, 10), Date.parse(localTime + ":00+08:00")), expected);
}
assert.ok(openP6("2026/27", "東區", "2026-12-24").includes("annwyllie-2627"));
assert.ok(openP6("2026/27", "西貢區", "2026-12-24").includes("hkaa-2627"));
assert.equal(noticeStatus("puikiucollege-2627", "2027-03-06"), "接受申請");
assert.equal(noticeStatus("puikiucollege-2627", "2027-03-07"), "已截止");
for (const id of ["puikiucollege-2627", "plkcktps-2627", "shmcps-2627", "tytaps-2627", "lcps-lck-2627"]) {
  assert.ok(!currentP6AtReview.includes(id), id);
}
for (const [year, id] of [["2026/27", "plkcktps-2627"], ["2027/28", "plkcktps-2728"]]) {
  const notice = filterTransferNotices(transferNotices, year, "沙田區", "P5").find((row) => row.id === id);
  assert.ok(notice && isTransferOpen(noticeStatus(id, "2026-12-24")), id);
  assert.ok(!openP6(year, "沙田區", "2026-12-24").includes(id));
}
for (const id of ["kws-tsuen-wan-2627", "stwdcfwms-2627", "taipolst-2627", "dsc-taikoo-2627"]) {
  assert.ok(currentP6AtReview.includes(id), id);
}
for (const id of ["kmw-2627", "kingston-klt-2627", "lwcps-2627", "fcms-2627", "stcharles-2627"]) {
  assert.ok(!currentP6AtReview.includes(id), id);
}
assert.ok(openP6("2027/28", "元朗區", "2026-12-24").includes("stfawmtps-2728"));
assert.ok(!openP6("2027/28", "荃灣區", "2027-05-03").includes("kmw-2728"));
for (const status of ["先致電確認收表", "常設指引，收表待確認", "收表情況待覆核", "候補登記待確認"]) {
  assert.equal(isTransferOpen(status), false);
}
console.log("Validated", countTransferSchools(transferNotices), "schools,", transferNotices.length, "notices.");
