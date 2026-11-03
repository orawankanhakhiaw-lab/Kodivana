const postcss = require("postcss");

exports.parse = (code) => {

    try {

        const root = postcss.parse(code);

        return root;

    } catch (error) {

        return null;

    }

};