/* SSRF guard for the web proxy.
   Blocks localhost, private networks, link-local addresses and the cloud
   metadata endpoints before any outbound request is made. Every redirect hop
   is checked again. */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { HttpError } from "./http.js";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata",
  "metadata.google.internal",
  "instance-data",
  "kubernetes.default",
  "kubernetes.default.svc"
]);

function isPrivateIPv4(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;

  const [a, b, c] = parts;
  if (a === 0) return true;                       // "this" network
  if (a === 10) return true;                      // private
  if (a === 127) return true;                     // loopback
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true;        // link-local / metadata
  if (a === 172 && b >= 16 && b <= 31) return true;  // private
  if (a === 192 && b === 168) return true;        // private
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // IETF
  if (a === 198 && (b === 18 || b === 19)) return true;          // benchmarking
  if (a === 198 && b === 51 && c === 100) return true;           // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true;            // TEST-NET-3
  if (a >= 224) return true;                      // multicast + reserved + broadcast
  return false;
}

function isPrivateIPv6(ip) {
  let value = ip.toLowerCase().split("%")[0];

  // IPv4-mapped addresses (::ffff:127.0.0.1)
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(value);
  if (mapped) return isPrivateIPv4(mapped[1]);

  // Compressed IPv4-mapped (::ffff:7f00:1)
  if (value.startsWith("::ffff:")) {
    const hex = value.slice(7);
    if (/^[0-9a-f]{1,4}:[0-9a-f]{1,4}$/.test(hex)) {
      const [hi, lo] = hex.split(":").map((h) => parseInt(h, 16));
      const ipv4 = [(hi >> 8) & 255, hi & 255, (lo >> 8) & 255, lo & 255].join(".");
      return isPrivateIPv4(ipv4);
    }
  }

  if (value === "::" || value === "::1") return true;
  if (value.startsWith("fc") || value.startsWith("fd")) return true; // unique local
  if (/^fe[89ab]/.test(value)) return true;                          // link-local
  if (value.startsWith("ff")) return true;                           // multicast
  if (value.startsWith("2001:db8")) return true;                     // documentation
  if (value.startsWith("2002:")) return true;                        // 6to4
  if (value.startsWith("64:ff9b:")) return true;                     // NAT64
  if (value === "0:0:0:0:0:0:0:0" || value === "0:0:0:0:0:0:0:1") return true;

  return false;
}

function isPublicAddress(address) {
  const family = isIP(address);
  if (family === 4) return !isPrivateIPv4(address);
  if (family === 6) return !isPrivateIPv6(address);
  return false;
}

function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new HttpError(504, "dns_timeout", message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function assertPublicUrl(input) {
  let url;
  try {
    url = new URL(String(input));
  } catch (err) {
    throw new HttpError(400, "invalid_url", "That is not a valid URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new HttpError(400, "unsupported_protocol", "Only http:// and https:// URLs can be proxied.");
  }
  if (url.username || url.password) {
    throw new HttpError(400, "url_credentials", "URLs with embedded credentials are not allowed.");
  }
  if (url.href.length > 4096) {
    throw new HttpError(414, "url_too_long", "That URL is too long to proxy.");
  }

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host) throw new HttpError(400, "invalid_url", "That URL has no host name.");
  if (
    BLOCKED_HOSTS.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    throw new HttpError(403, "blocked_host", "That host is not allowed through the proxy.");
  }

  if (isIP(host)) {
    if (!isPublicAddress(host)) {
      throw new HttpError(403, "blocked_host", "Private and local addresses are not allowed through the proxy.");
    }
    return url;
  }

  let addresses;
  try {
    addresses = await withTimeout(
      lookup(host, { all: true, verbatim: true }),
      5000,
      "Looking up that host took too long."
    );
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(404, "host_not_found", "That host name could not be resolved.");
  }

  if (!addresses.length) {
    throw new HttpError(404, "host_not_found", "That host name could not be resolved.");
  }
  for (const entry of addresses) {
    if (!isPublicAddress(entry.address)) {
      throw new HttpError(403, "blocked_host", "Private and local addresses are not allowed through the proxy.");
    }
  }

  return url;
}
