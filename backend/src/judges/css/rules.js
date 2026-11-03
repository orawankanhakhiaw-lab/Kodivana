// ----------------------------------------------------
// selector_exists
// ----------------------------------------------------

exports.selector_exists = (root, code, ruleData) => {

    const selector = ruleData.selector;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            passed = true;

        }

    });

    return passed;

};

// ----------------------------------------------------
// property_exists
// ----------------------------------------------------

exports.property_exists = (root, code, ruleData) => {

    const selector = ruleData.selector;

    const property = ruleData.property;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};

// ----------------------------------------------------
// property_equals
// ----------------------------------------------------

exports.property_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;

    const property = ruleData.property;

    const expected = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (

                    decl.prop === property &&

                    decl.value.trim() === expected

                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_count = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const expectedCount = ruleData.count;

    let count = 0;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {
            count++;
        }

    });

    return count === expectedCount;

};
exports.property_not_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const forbidden = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim() !== forbidden
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.property_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const expected = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.includes(expected)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_contains = (root, code, ruleData) => {

    const expected = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (
            rule.selector.includes(expected)
        ) {

            passed = true;

        }

    });

    return passed;

};
exports.property_exists_not = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;

    let selectorFound = false;
    let propertyFound = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            selectorFound = true;

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    propertyFound = true;

                }

            });

        }

    });

    return selectorFound && !propertyFound;

};
exports.selector_not_exists = (root, code, ruleData) => {

    const selector = ruleData.selector;

    let passed = true;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            passed = false;

        }

    });

    return passed;

};
exports.property_starts_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const expected = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().startsWith(expected)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.property_ends_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const expected = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().endsWith(expected)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.property_not_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const forbidden = ruleData.value;

    let selectorFound = false;
    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            selectorFound = true;

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !decl.value.includes(forbidden)
                ) {

                    passed = true;

                }

            });

        }

    });

    return selectorFound && passed;

};
exports.property_matches_regex = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    pattern.test(decl.value.trim())
                ) {

                    passed = true;

                }

            });

        }
    });

    return passed;

};
exports.property_not_matches_regex = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let selectorFound = false;
    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            selectorFound = true;

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !pattern.test(decl.value.trim())
                ) {

                    passed = true;

                }

            });

        }

    });

    return selectorFound && passed;

};
exports.selector_count = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const expected = Number(ruleData.value);

    let count = 0;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            count++;

        }

    });

    return count === expected;

};
exports.property_count = (root, code, ruleData) => {

    const property = ruleData.property;
    const expected = Number(ruleData.value);

    let count = 0;

    root.walkDecls((decl) => {

        if (decl.prop === property) {

            count++;

        }

    });

    return count === expected;

};
exports.selector_matches_regex = (root, code, ruleData) => {

    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkRules((rule) => {

        if (pattern.test(rule.selector.trim())) {

            passed = true;

        }

    });

    return passed;

};
exports.selector_not_matches_regex = (root, code, ruleData) => {

    const pattern = new RegExp(ruleData.value);

    let passed = true;

    root.walkRules((rule) => {

        if (pattern.test(rule.selector.trim())) {

            passed = false;

        }

    });

    return passed;

};
exports.selector_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            passed = true;

        }

    });

    return passed;

};
exports.selector_starts_with = (root, code, ruleData) => {

    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim().startsWith(value)) {

            passed = true;

        }

    });

    return passed;

};
exports.selector_ends_with = (root, code, ruleData) => {

    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim().endsWith(value)) {

            passed = true;

        }

    });

    return passed;

};
exports.selector_has_property = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_has_properties_count = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const count = Number(ruleData.count);

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            let propertyCount = 0;

            rule.walkDecls(() => {

                propertyCount++;

            });

            if (propertyCount >= count) {

                passed = true;

            }

        }

    });

    return passed;

};
exports.selector_property_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim() === value
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_not_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const forbidden = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim() !== forbidden
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_has_property_count = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const count = Number(ruleData.count);

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            let propertyCount = 0;

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    propertyCount++;

                }

            });

            if (propertyCount >= count) {

                passed = true;

            }

        }

    });

    return passed;

};
exports.selector_property_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.includes(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_not_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !decl.value.includes(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_matches_regex = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    pattern.test(decl.value.trim())
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_not_matches_regex = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !pattern.test(decl.value.trim())
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_starts_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().startsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_ends_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().endsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_not_starts_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !decl.value.trim().startsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_not_ends_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    !decl.value.trim().endsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.property_value_matches_regex = (root, code, ruleData) => {

    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkDecls((decl) => {

        if (
            decl.prop === property &&
            pattern.test(decl.value.trim())
        ) {

            passed = true;

        }

    });

    return passed;

};
exports.property_value_not_matches_regex = (root, code, ruleData) => {

    const property = ruleData.property;
    const pattern = new RegExp(ruleData.value);

    let passed = false;

    root.walkDecls((decl) => {

        if (
            decl.prop === property &&
            !pattern.test(decl.value.trim())
        ) {

            passed = true;

        }

    });

    return passed;

};
exports.property_value_starts_with = (root, code, ruleData) => {

    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkDecls((decl) => {

        if (
            decl.prop === property &&
            decl.value.trim().startsWith(value)
        ) {

            passed = true;

        }

    });

    return passed;

};
exports.property_value_ends_with = (root, code, ruleData) => {

    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkDecls((decl) => {

        if (
            decl.prop === property &&
            decl.value.trim().endsWith(value)
        ) {

            passed = true;

        }

    });

    return passed;

};
exports.property_value_not_starts_with = (root, code, ruleData) => {

    const property = ruleData.property;
    const value = ruleData.value;

    let passed = true;
    let found = false;

    root.walkDecls((decl) => {

        if (decl.prop === property) {

            found = true;

            if (decl.value.trim().startsWith(value)) {
                passed = false;
            }

        }

    });

    return found && passed;

};
exports.property_value_not_ends_with = (root, code, ruleData) => {

    const property = ruleData.property;
    const value = ruleData.value;

    let passed = true;
    let found = false;

    root.walkDecls((decl) => {

        if (decl.prop === property) {

            found = true;

            if (decl.value.trim().endsWith(value)) {
                passed = false;
            }

        }

    });

    return found && passed;

};
exports.selector_property_value_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.includes(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_value_not_contains = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = true;
    let found = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    found = true;

                    if (decl.value.includes(value)) {
                        passed = false;
                    }

                }

            });

        }

    });

    return found && passed;

};
exports.selector_property_value_starts_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().startsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_value_ends_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim().endsWith(value)
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_value_not_starts_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = true;
    let found = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    found = true;

                    if (decl.value.trim().startsWith(value)) {
                        passed = false;
                    }

                }

            });

        }

    });

    return found && passed;

};
exports.selector_property_value_not_ends_with = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = true;
    let found = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    found = true;

                    if (decl.value.trim().endsWith(value)) {
                        passed = false;
                    }

                }

            });

        }

    });

    return found && passed;

};
exports.selector_property_value_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim() === value
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_value_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let passed = false;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (
                    decl.prop === property &&
                    decl.value.trim() === value
                ) {

                    passed = true;

                }

            });

        }

    });

    return passed;

};
exports.selector_property_value_not_equals = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const property = ruleData.property;
    const value = ruleData.value;

    let found = false;
    let passed = true;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls((decl) => {

                if (decl.prop === property) {

                    found = true;

                    if (decl.value.trim() === value) {
                        passed = false;
                    }

                }

            });

        }

    });

    return found && passed;

};
exports.selector_property_count = (root, code, ruleData) => {

    const selector = ruleData.selector;
    const count = Number(ruleData.count);

    let propertyCount = 0;

    root.walkRules((rule) => {

        if (rule.selector.trim() === selector) {

            rule.walkDecls(() => {

                propertyCount++;

            });

        }

    });

    return propertyCount === count;

};
