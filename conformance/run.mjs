/**
 * IntentSpec conformance runner.
 *
 * An implementation conforms if it accepts everything in valid/ and rejects everything in
 * invalid/. This runner checks the corpus against schema.json using ajv, which is what any other
 * implementation should be able to reproduce.
 *
 * Each invalid fixture carries a `_reason` explaining what it violates, so a failure here reads as
 * a sentence rather than as a schema path. `_reason` is stripped before validation: it is
 * documentation for humans, not part of the document under test.
 *
 * Conformance is about the FORMAT only. It says nothing about whether a document contains good
 * product judgment, which is not a property a schema can check.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'schema.json'), 'utf-8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

function load(dir) {
    const full = path.join(HERE, dir);
    return fs.readdirSync(full)
        .filter(f => f.endsWith('.json'))
        .map(f => ({ name: `${dir}/${f}`, doc: JSON.parse(fs.readFileSync(path.join(full, f), 'utf-8')) }));
}

let failures = 0;

for (const { name, doc } of load('valid')) {
    if (validate(doc)) {
        console.log(`  ok    ${name}`);
    } else {
        failures++;
        console.log(`  FAIL  ${name} — should be valid, but: ${ajv.errorsText(validate.errors)}`);
    }
}

for (const { name, doc } of load('invalid')) {
    const { _reason, ...subject } = doc;
    if (!validate(subject)) {
        console.log(`  ok    ${name}  (${_reason})`);
    } else {
        failures++;
        console.log(`  FAIL  ${name} — should be rejected: ${_reason}`);
    }
}

console.log(failures === 0 ? '\nConformance: all fixtures behaved as specified.' : `\nConformance: ${failures} failing.`);
process.exit(failures === 0 ? 0 : 1);
