const parser = require("@babel/parser");
function parseJavaScript(code) {
    try { return { success: true, ast: parser.parse(code, { sourceType: "script", errorRecovery: false }), error: null }; }
    catch (error) { return { success: false, ast: null, error: error.message,
        location: error.loc ? { line: error.loc.line, column: error.loc.column + 1 } : null }; }
}
module.exports = { parseJavaScript };
