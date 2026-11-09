const postcss = require("postcss");
exports.parseDetailed = code => {
    try { return { root: postcss.parse(code), error: null }; }
    catch (error) { return { root: null, error: { message: error.reason || error.message,
        line: error.line || null, column: error.column || null } }; }
};
exports.parse = code => exports.parseDetailed(code).root;
