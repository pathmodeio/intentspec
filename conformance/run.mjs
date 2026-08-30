/**
 * IntentSpec conformance runner.
 *
 * An implementation conforms if it accepts everything in valid/ and rejects everything in
 * invalid/. The corpus covers both markdown serializations as well as JSON, because the format's
 * hardest promise is that they describe the same model: a validator that reads only frontmatter
 * would pass every JSON fixture here and still reject a real `intent.md`.
 *
 * Markdown fixtures are normalized by `normalize.mjs` (the reference implementation of SPEC.md
 * section 2) and then validated with ajv, exactly as the prose says.
 *
 * Each invalid fixture carries a reason, so a failure reads as a sentence rather than a schema
 * path: `_reason` in JSON, an HTML comment `<!-- _reason: ... -->` in markdown. Neither reaches
 * the validator.
 *
 * Conformance is about the FORMAT only. It says nothing about whether a document contains good
 * product judgment, which is not a property a schema can check.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import yaml from 'js-yaml';
import { normalizeMarkdown } from './normalize.mjs';
import { project, diff } from './corpus-compare.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'schema.json'), 'utf-8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

/** @returns {{name, doc?, reason?, parseError?}} */
function loadFixture(dir, file) {
    const raw = fs.readFileSync(path.join(HERE, dir, file), 'utf-8');
    const name = `${dir}/${file}`;

    if (file.endsWith('.json')) {
        const { _reason, ...doc } = JSON.parse(raw);
        return { name, doc, reason: _reason };
    }

    const reason = raw.match(/<!--\s*_reason:\s*([\s\S]*?)-->/)?.[1]?.trim();
    const result = normalizeMarkdown(raw, (s) => yaml.load(s));
    return result.ok
        ? { name, doc: result.doc, reason }
        : { name, parseError: result.error, reason };
}

function load(dir) {
    return fs.readdirSync(path.join(HERE, dir))
        .filter(f => f.endsWith('.json') || f.endsWith('.md'))
        .sort()
        .map(f => loadFixture(dir, f));
}

let failures = 0;

for (const f of load('valid')) {
    if (f.parseError) {
        failures++;
        console.log(`  FAIL  ${f.name} — should be valid, but failed to parse: ${f.parseError}`);
    } else if (validate(f.doc)) {
        console.log(`  ok    ${f.name}`);
    } else {
        failures++;
        console.log(`  FAIL  ${f.name} — should be valid, but: ${ajv.errorsText(validate.errors)}`);
    }
}

for (const f of load('invalid')) {
    const rejected = f.parseError ? true : !validate(f.doc);
    if (rejected) {
        console.log(`  ok    ${f.name}  (${f.reason ?? 'no reason recorded'})`);
    } else {
        failures++;
        console.log(`  FAIL  ${f.name} — should be rejected: ${f.reason ?? 'no reason recorded'}`);
    }
}

// --- Normalization corpus: what the document SAYS, not just whether it is acceptable ---------
// Accept/reject fixtures cannot catch two parsers disagreeing about the model while both call a
// document valid. Every implementation of section 2 runs this same file. See corpus-compare.mjs.
const corpus = JSON.parse(fs.readFileSync(path.join(HERE, 'normalization-corpus.json'), 'utf-8'));
console.log('');
for (const c of corpus.cases) {
    const result = normalizeMarkdown(c.markdown, (s) => yaml.load(s));
    if (!result.ok) {
        failures++;
        console.log(`  FAIL  normalization: ${c.name} — did not parse: ${result.error}`);
        continue;
    }
    const problems = diff(c.normalized, project(result.doc, corpus.comparedFields));
    if (problems.length === 0) {
        console.log(`  ok    normalization: ${c.name}`);
    } else {
        failures++;
        console.log(`  FAIL  normalization: ${c.name}`);
        for (const p of problems) console.log(`          ${p}`);
    }
}

console.log(failures === 0 ? '\nConformance: all fixtures behaved as specified.' : `\nConformance: ${failures} failing.`);
process.exit(failures === 0 ? 0 : 1);
