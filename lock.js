'use strict';
// Encrypts data/questions.js to questions.enc, so the public site can load it safely.
// The key stays in data/key.txt, which is never committed.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const site = 'https://j3ssicaj0nes.github.io/300sc-learning/';
const dir = path.join(__dirname, 'data');
const keyFile = path.join(dir, 'key.txt');

const text = fs.readFileSync(path.join(dir, 'questions.js'), 'utf8');
const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
JSON.parse(json);

if (process.argv.includes('--new-key') || !fs.existsSync(keyFile))
  fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('base64url'));
const key = Buffer.from(fs.readFileSync(keyFile, 'utf8').trim(), 'base64url');

const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([cipher.update(zlib.gzipSync(json, { level: 9 })), cipher.final()]);
fs.writeFileSync(path.join(__dirname, 'questions.enc'), Buffer.concat([iv, body, cipher.getAuthTag()]));

console.log(`questions.enc is ready.\n\nYour private link (open it once on each device):\n${site}#key=${key.toString('base64url')}`);
