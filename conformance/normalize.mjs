/**
 * Reference normalization: markdown IntentSpec -> the model, per SPEC.md section 2.
 *
 * This exists because "the same format" was not true until it did. The schema validates an object,
 * a validator that reads only YAML frontmatter rejects any document whose lists live in `##`
 * sections, and real authoring templates write exactly those sections. So a document could pass
 * one tool and fail another while both claimed to implement IntentSpec.
 *
 * Small and dependency-free on purpose: another implementation should be able to reproduce it from
 * SPEC.md alone, and the conformance corpus checks that this one agrees with the prose.
 */

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n)?([\s\S]*)$/;

/** Fences first, then comments: a `<!--` inside a fence must not open a comment that eats prose. */
function stripNonContent(body) {
    const out = [];
    let fence = null;
    for (const line of body.split('\n')) {
        const marker = line.match(/^\s*(`{3,}|~{3,})/);
        if (marker) {
            const [char, len] = [marker[1][0], marker[1].length];
            if (!fence) fence = { char, len };
            else if (char === fence.char && len >= fence.len) fence = null;
            continue;
        }
        if (!fence) out.push(line);
    }
    const withoutFences = out.join('\n');
    const withoutComments = withoutFences.replace(/<!--[\s\S]*?-->/g, '');
    const dangling = withoutComments.indexOf('<!--');
    return dangling === -1 ? withoutComments : withoutComments.slice(0, dangling);
}

function splitSections(body) {
    const sections = new Map();
    let current = null;
    for (const line of body.split('\n')) {
        const heading = line.match(/^##\s+(.+?)\s*$/);
        if (heading) { current = []; sections.set(heading[1], current); continue; }
        if (/^#\s+/.test(line)) { current = null; continue; }
        if (current) current.push(line);
    }
    return sections;
}

const isListItem = (l) => /^\s*[-*]\s/.test(l);
const stripMarker = (l) => l.replace(/^\s*[-*]\s+(\[.\]\s+)?/, '').trim();

/**
 * Headings that stand in for a canonical one when it is absent, in precedence order (SPEC.md 2).
 * The first heading present is the section, even when it is empty, so a canonical heading always
 * beats its aliases and an alias never merges with it.
 */
const HEADING_ALIASES = {
    Objective: ['Problem', 'Why'],
    Outcomes: ['Proposed outcome'],
};

function sectionOf(sections, heading) {
    for (const candidate of [heading, ...(HEADING_ALIASES[heading] ?? [])]) {
        if (sections.has(candidate)) return sections.get(candidate);
    }
    return [];
}

function listOf(sections, heading) {
    return sectionOf(sections, heading).filter(isListItem).map(stripMarker).filter(Boolean);
}

function edgeCasesOf(sections) {
    const out = [];
    for (const raw of listOf(sections, 'Edge Cases')) {
        const bold = raw.match(/^\*\*(.+?)\*\*:\s*(.+)$/);
        if (bold) { out.push({ scenario: bold[1].trim(), expectedBehavior: bold[2].trim() }); continue; }
        // `:` is accepted too: the shipped Pathmode parsers have always taken it, and the corpus
        // caught this reference disagreeing with them on 2026-08-30.
        const arrow = raw.match(/^(.+?)\s*(?:->|→|:)\s*(.+)$/);
        if (arrow) out.push({ scenario: arrow[1].trim(), expectedBehavior: arrow[2].trim() });
        // An item with no expected behavior is not an edge case; it is dropped (SPEC.md 2).
    }
    return out;
}

/** Verification flattens to an array of strings: labels are readability, not model (SPEC.md 2). */
function verificationOf(sections) {
    const lines = sections.get('Verification') ?? [];
    return lines.filter(isListItem).map(stripMarker).filter(Boolean);
}

/**
 * Parse a markdown IntentSpec into the model.
 * @returns {{ok: true, doc: object} | {ok: false, error: string}}
 */
export function normalizeMarkdown(text, parseYaml) {
    let frontmatter = {};
    let body = text;

    if (/^---\r?\n/.test(text)) {
        const match = text.match(FRONTMATTER_RE);
        // Malformed frontmatter fails the whole document; never fall back to the body (SPEC.md 2).
        if (!match) return { ok: false, error: 'frontmatter is not closed by a --- delimiter' };
        try {
            const parsed = parseYaml(match[1]);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) frontmatter = parsed;
        } catch (e) {
            return { ok: false, error: `frontmatter is not valid YAML: ${e.message}` };
        }
        body = match[2] ?? '';
    }

    const clean = stripNonContent(body);
    const sections = splitSections(clean);
    const doc = { ...frontmatter };

    const h1 = clean.match(/^#\s+(.+)$/m);
    const title = frontmatter.title ?? frontmatter.userGoal ?? (h1 ? h1[1].trim() : undefined);
    if (title) doc.title = title;

    // Scalars: frontmatter wins. Lists: a non-empty section wins.
    const sectionObjective = sectionOf(sections, 'Objective').join('\n').trim();
    if (!doc.objective && sectionObjective) doc.objective = sectionObjective;

    for (const [field, heading] of [
        ['outcomes', 'Outcomes'],
        ['constraints', 'Constraints'],
        ['healthMetrics', 'Health Metrics'],
    ]) {
        const fromSection = listOf(sections, heading);
        if (fromSection.length) doc[field] = fromSection;
    }

    const edgeCases = edgeCasesOf(sections);
    if (edgeCases.length) doc.edgeCases = edgeCases;

    const verification = verificationOf(sections);
    if (verification.length) doc.verification = verification;

    return { ok: true, doc };
}
