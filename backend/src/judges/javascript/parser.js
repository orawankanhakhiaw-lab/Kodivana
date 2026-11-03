const parser = require("@babel/parser");

function parseJavaScript(code) {
  try {
    const ast = parser.parse(code, {
      sourceType: "script",
      errorRecovery: false,
    });

    return {
      success: true,
      ast,
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      ast: null,
      error: error.message,
    };
  }
}

module.exports = {
  parseJavaScript,
};