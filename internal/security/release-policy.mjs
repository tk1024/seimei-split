export function verifyRelease(name, version, integrity, data, now = Date.now()) {
  const published = data.time?.[version];
  const cutoff = now - 3 * 24 * 60 * 60 * 1000;
  if (!published || !(Date.parse(published) <= cutoff)) {
    throw Error(name + "@" + version + ": requires 3 days since publication (" + published + ")");
  }
  if (data.versions?.[version]?.dist?.integrity !== integrity) {
    throw Error(name + "@" + version + ": registry integrity mismatch");
  }
}
