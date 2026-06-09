import dns from 'node:dns';
import { promisify } from 'node:util';

const resolveDns = promisify(dns.resolve);

const TLD_LIST = ['.com', '.io', '.app', '.dev', '.co'];

export async function checkDomainAvailability(name) {
  const results = {};
  for (const tld of TLD_LIST) {
    const domain = `${name.toLowerCase().replace(/[^a-z0-9-]/g, '')}${tld}`;
    try {
      await resolveDns(domain, 'A');
      results[tld] = false;
    } catch {
      results[tld] = true;
    }
  }
  return results;
}

export function simulateDomainCheck(name) {
  const hash = name
    .toLowerCase()
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const available = (hash * 7 + 13) % 10 > 3;
  return {
    com: available,
    io: !available,
    app: (hash * 3) % 5 > 2,
    dev: (hash * 11) % 7 > 3,
    co: (hash * 5 + 7) % 6 > 2,
  };
}
