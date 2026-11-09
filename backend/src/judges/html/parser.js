const cheerio = require("cheerio");
exports.parse = code => cheerio.load(code, { xmlMode: true, withStartIndices: true, withEndIndices: true });
