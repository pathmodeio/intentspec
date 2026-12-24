/**
 * Anchors that point at nothing. The schema checks the form of an anchor; only a reader of the whole
 * document can tell that `outcome:5` names an item that is not there.
 *
 * Call it on the normalized document, after it matches the schema.
 */

const LISTS = { outcome: 'outcomes', constraint: 'constraints', edgeCase: 'edgeCases', healthMetric: 'healthMetrics' };

/** @returns {string[]} one sentence per anchor that does not resolve */
export function unresolvedAnchors(doc) {
    return (doc.evidence ?? []).flatMap((item, i) => (item.anchors ?? []).flatMap((anchor) => {
        const [section, index] = anchor.split(':');
        const found = index === undefined ? !!doc[section] : Number(index) < (doc[LISTS[section]] ?? []).length;
        return found ? [] : [`/evidence/${i}/anchors "${anchor}" does not resolve`];
    }));
}
