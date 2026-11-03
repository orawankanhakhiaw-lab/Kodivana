
const { validateHtml } = require("../validators/htmlValidator");

const { validateCss } = require("../validators/cssValidator");

const { validateJavascript } = require("../validators/javascriptValidator");

function validate(code, testCases) {

    const errors = [];

    for (const testCase of testCases) {

        switch (testCase.rule_type) {

    case "html_validation":
        validateHtml(code, [testCase], errors);
        break;

    case "css_validation":
        validateCss(code, [testCase], errors);
        break;

    case "javascript_validation":
        validateJavascript(code, [testCase], errors);
        break;

    default:
        console.log("Unknown Rule Type:", testCase.rule_type);

}

    }

    if (errors.length > 0) {
        return {
            success: false,
            errors
        };
    }

    return {
        success: true,
        message: "Passed first validation"
    };

}

module.exports = {
    validate
};