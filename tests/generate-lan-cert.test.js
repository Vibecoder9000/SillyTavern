import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import {
    collectLanSanEntries,
    generateLanCert,
    generateSelfSignedCertPem,
} from '../src/generate-lan-cert.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('LAN certificate generator', () => {
    const temporaryDirs = [];

    afterEach(() => {
        jest.restoreAllMocks();
        for (const directory of temporaryDirs.splice(0)) {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    });

    test('issues a self-signed EC certificate with the requested subject and SANs', () => {
        const { cert, key, sans } = generateSelfSignedCertPem({
            dns: ['localhost', 'st.local'],
            ips: ['127.0.0.1', '192.0.2.10', 'not-an-ip'],
            days: 2,
            commonName: 'Test LAN',
        });

        expect(sans).toEqual(['DNS:localhost', 'DNS:st.local', 'IP:127.0.0.1', 'IP:192.0.2.10']);
        expect(key).toContain('-----BEGIN PRIVATE KEY-----');
        expect(crypto.createPrivateKey(key).asymmetricKeyType).toBe('ec');

        const x509 = new crypto.X509Certificate(cert);
        expect(x509.subject).toContain('CN=Test LAN');
        expect(x509.verify(x509.publicKey)).toBe(true);
        expect(x509.subjectAltName).toContain('DNS:localhost');
        expect(x509.subjectAltName).toContain('DNS:st.local');
        expect(x509.subjectAltName).toContain('IP Address:127.0.0.1');
        expect(x509.subjectAltName).toContain('IP Address:192.0.2.10');
    });

    test('collects localhost and loopback addresses', () => {
        const { dns, ips } = collectLanSanEntries();
        expect(dns).toContain('localhost');
        expect(ips).toEqual(expect.arrayContaining(['127.0.0.1', '::1']));
    });

    test('writes PEM files to the configured paths', () => {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'st-lan-files-'));
        temporaryDirs.push(directory);
        const log = jest.spyOn(console, 'log').mockImplementation(() => {});
        const certPath = path.join(directory, 'certs', 'cert.pem');
        const keyPath = path.join(directory, 'certs', 'privkey.pem');

        expect(generateLanCert({ certPath, keyPath, days: 1 })).toBe(true);
        expect(fs.readFileSync(certPath, 'utf8')).toContain('-----BEGIN CERTIFICATE-----');
        expect(fs.readFileSync(keyPath, 'utf8')).toContain('-----BEGIN PRIVATE KEY-----');
        expect(log).toHaveBeenCalled();
    });

    test('runs as a CLI and writes certs relative to the current directory', () => {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'st-lan-cli-'));
        temporaryDirs.push(directory);

        execFileSync(process.execPath, [path.join(projectRoot, 'src', 'generate-lan-cert.js')], {
            cwd: directory,
            stdio: 'pipe',
        });

        expect(fs.existsSync(path.join(directory, 'certs', 'cert.pem'))).toBe(true);
        expect(fs.existsSync(path.join(directory, 'certs', 'privkey.pem'))).toBe(true);
    });
});
