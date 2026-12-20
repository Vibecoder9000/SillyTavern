#!/usr/bin/env node
/**
 * Generates a self-signed X.509v3 TLS certificate (ECDSA P-256) for localhost + detected LAN IPs
 * into `./certs/cert.pem` and `./certs/privkey.pem` using pure Node.js `node:crypto`
 * (zero external OpenSSL binary required).
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import ipaddr from 'ipaddr.js';

// --- Minimal ASN.1 DER helpers ---
function derLength(len) {
    if (len < 0x80) return Buffer.from([len]);
    const bytes = [];
    let n = len;
    while (n > 0) {
        bytes.unshift(n & 0xff);
        n >>= 8;
    }
    return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function derTag(tag, content) {
    return Buffer.concat([Buffer.from([tag]), derLength(content.length), content]);
}

function derSequence(items) {
    return derTag(0x30, Buffer.concat(items));
}

function derSet(items) {
    return derTag(0x31, Buffer.concat(items));
}

function derInteger(buf) {
    let b = Buffer.isBuffer(buf) ? buf : Buffer.from([buf]);
    while (b.length > 1 && b[0] === 0 && (b[1] & 0x80) === 0) b = b.subarray(1);
    if (b[0] & 0x80) b = Buffer.concat([Buffer.from([0x00]), b]);
    return derTag(0x02, b);
}

function derBitString(buf) {
    return derTag(0x03, Buffer.concat([Buffer.from([0x00]), buf]));
}

function derOctetString(buf) {
    return derTag(0x04, buf);
}

function derOid(oid) {
    const parts = oid.split('.').map(Number);
    const out = [parts[0] * 40 + parts[1]];
    for (let i = 2; i < parts.length; i++) {
        let v = parts[i];
        const seg = [v & 0x7f];
        v >>= 7;
        while (v > 0) {
            seg.unshift((v & 0x7f) | 0x80);
            v >>= 7;
        }
        out.push(...seg);
    }
    return derTag(0x06, Buffer.from(out));
}

function derTime(date) {
    const pad = (n) => String(n).padStart(2, '0');
    const year = date.getUTCFullYear();
    const rest = pad(date.getUTCMonth() + 1)
        + pad(date.getUTCDate())
        + pad(date.getUTCHours())
        + pad(date.getUTCMinutes())
        + pad(date.getUTCSeconds())
        + 'Z';
    if (year >= 2050) {
        return derTag(0x18, Buffer.from(String(year).padStart(4, '0') + rest, 'ascii'));
    }
    return derTag(0x17, Buffer.from(String(year).slice(-2) + rest, 'ascii'));
}

function encodeIpBytes(ip) {
    if (!ipaddr.isValid(ip)) return null;
    return Buffer.from(ipaddr.parse(ip).toByteArray());
}

export function collectLanSanEntries() {
    const dnsNames = new Set(['localhost']);
    const ipAddrs = new Set(['127.0.0.1', '::1']);
    const hostname = os.hostname();
    if (hostname && /^[a-zA-Z0-9.-]+$/.test(hostname)) {
        dnsNames.add(hostname);
    }

    const interfaces = os.networkInterfaces();
    for (const addrs of Object.values(interfaces)) {
        if (!Array.isArray(addrs)) continue;
        for (const info of addrs) {
            if (!info || info.internal) continue;
            if (info.family === 'IPv4' || info.family === 4) {
                ipAddrs.add(info.address);
            } else if ((info.family === 'IPv6' || info.family === 6) && ipaddr.isValid(info.address) && ipaddr.parse(info.address).range() !== 'linkLocal') {
                ipAddrs.add(info.address);
            }
        }
    }

    return {
        dns: Array.from(dnsNames),
        ips: Array.from(ipAddrs),
    };
}

/**
 * Generates an in-memory self-signed X.509v3 PEM cert + PKCS8 private key (ECDSA P-256).
 * @param {object} [options]
 * @param {string[]} [options.dns]
 * @param {string[]} [options.ips]
 * @param {number} [options.days=825]
 * @param {string} [options.commonName='SillyTavern LAN']
 * @returns {{ cert: string, key: string, sans: string[] }}
 */
export function generateSelfSignedCertPem({ dns = ['localhost'], ips = ['127.0.0.1', '::1'], days = 825, commonName = 'SillyTavern LAN' } = {}) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const spkiDer = publicKey.export({ type: 'spki', format: 'der' });

    const serial = crypto.randomBytes(16);
    serial[0] &= 0x7f; // positive integer
    if (serial[0] === 0) serial[0] = 1;

    // ecdsa-with-SHA256 = 1.2.840.10045.4.3.2
    const sigAlg = derSequence([derOid('1.2.840.10045.4.3.2')]);

    // CN=<commonName>
    const cnAttr = derSequence([derOid('2.5.4.3'), derTag(0x0c, Buffer.from(commonName, 'utf8'))]);
    const name = derSequence([derSet([cnAttr])]);

    const notBefore = new Date(Date.now() - 60_000);
    const notAfter = new Date(Date.now() + days * 86_400_000);
    const validity = derSequence([derTime(notBefore), derTime(notAfter)]);

    // Extensions: BasicConstraints (CA:FALSE), KeyUsage (digitalSignature), ExtKeyUsage (serverAuth), SAN
    const sanItems = [];
    const sans = [];
    for (const d of dns) {
        sanItems.push(derTag(0x82, Buffer.from(d, 'ascii')));
        sans.push(`DNS:${d}`);
    }
    for (const ip of ips) {
        const bytes = encodeIpBytes(ip);
        if (bytes) {
            sanItems.push(derTag(0x87, bytes));
            sans.push(`IP:${ip}`);
        }
    }

    const extBasicConstraints = derSequence([
        derOid('2.5.29.19'),
        derTag(0x01, Buffer.from([0xff])), // critical: true
        derOctetString(derSequence([])),
    ]);
    const extKeyUsage = derSequence([
        derOid('2.5.29.15'),
        derTag(0x01, Buffer.from([0xff])),
        derOctetString(derTag(0x03, Buffer.from([0x07, 0x80]))), // digitalSignature
    ]);
    const extExtendedKeyUsage = derSequence([
        derOid('2.5.29.37'),
        derOctetString(derSequence([derOid('1.3.6.1.5.5.7.3.1')])), // serverAuth
    ]);
    const extSan = derSequence([
        derOid('2.5.29.17'),
        derOctetString(derSequence(sanItems)),
    ]);

    const extensions = derTag(0xa3, derSequence([extBasicConstraints, extKeyUsage, extExtendedKeyUsage, extSan]));
    const version = derTag(0xa0, derInteger(2)); // v3

    const tbsCertificate = derSequence([
        version,
        derInteger(serial),
        sigAlg,
        name,
        validity,
        name,
        spkiDer,
        extensions,
    ]);

    const signature = crypto.sign('sha256', tbsCertificate, privateKey);
    const certDer = derSequence([tbsCertificate, sigAlg, derBitString(signature)]);

    const certB64 = certDer.toString('base64').match(/.{1,64}/g).join('\n');
    const certPem = `-----BEGIN CERTIFICATE-----\n${certB64}\n-----END CERTIFICATE-----\n`;
    const keyPem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

    return { cert: certPem, key: keyPem, sans };
}

export function generateLanCert({ certPath = './certs/cert.pem', keyPath = './certs/privkey.pem', days = 825 } = {}) {
    const resolvedCert = path.resolve(certPath);
    const resolvedKey = path.resolve(keyPath);
    fs.mkdirSync(path.dirname(resolvedCert), { recursive: true });
    fs.mkdirSync(path.dirname(resolvedKey), { recursive: true });

    const { dns, ips } = collectLanSanEntries();
    const { cert, key, sans } = generateSelfSignedCertPem({ dns, ips, days });

    fs.writeFileSync(resolvedCert, cert, { mode: 0o644 });
    fs.writeFileSync(resolvedKey, key, { mode: 0o600 });

    console.log('Generated LAN TLS certificate (ECDSA P-256):');
    console.log(`  Cert: ${resolvedCert}`);
    console.log(`  Key:  ${resolvedKey}`);
    console.log(`  SANs: ${sans.join(', ')}`);
    console.log('Enable in config.yaml: ssl.enabled: true.');
    return true;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
    generateLanCert();
}
