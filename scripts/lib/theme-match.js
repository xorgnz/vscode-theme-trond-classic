// Works out what a VS Code color theme's token rules give a token, the way VS Code resolves
// them: along the token's scope stack from the outside in, with more specific rules applied
// last, and color and font style each kept from whichever rule last set it.

// "a" covers "a" and "a.b", not "ab".
const covers = (selector, scope) => scope === selector || scope.startsWith(`${selector}.`);

// The parent parts of a descendant selector must appear among the outer scopes, in order.
function parentsMatch(parents, outer)
{
    let next = 0;
    for (const scope of outer)
    {
        if (next < parents.length && covers(parents[next], scope)) next++;
    }
    return next === parents.length;
}

// Flattens the theme's rules into one entry per selector
function selectors(tokenColors)
{
    return tokenColors.flatMap((rule, index) =>
        [rule.scope]
            .flat()
            .flatMap((scope) => scope.split(','))
            .map((selector) =>
            {
                const parts = selector.trim().split(/\s+/);
                return { parents: parts.slice(0, -1), target: parts[parts.length - 1], settings: rule.settings, index };
            }),
    );
}

// Returns a function from a scope stack (outermost first) to { foreground, fontStyle }.
function matcher(tokenColors)
{
    // Order matching rules from least to most specific
    const all = selectors(tokenColors);
    const specificity = (s) => [s.target.split('.').length, s.parents.join('.').split('.').filter(Boolean).length, s.index];
    const compare = (a, b) =>
    {
        const [x, y] = [specificity(a), specificity(b)];
        return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
    };

    // Apply every matching rule, one scope level at a time
    return (stack) =>
    {
        const result = { foreground: undefined, fontStyle: '' };
        stack.forEach((scope, depth) =>
        {
            const outer = stack.slice(0, depth);
            const matches = all.filter((s) => covers(s.target, scope) && parentsMatch(s.parents, outer)).sort(compare);
            for (const { settings } of matches)
            {
                if (settings.foreground !== undefined) result.foreground = settings.foreground;
                if (settings.fontStyle !== undefined) result.fontStyle = settings.fontStyle;
            }
        });
        return result;
    };
}

module.exports = { matcher };
