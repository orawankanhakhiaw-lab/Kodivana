
const cheerio = require("cheerio");

exports.parse = (code) => {

    return cheerio.load(
        code,
        {
            xmlMode: true
        }
    );

};

