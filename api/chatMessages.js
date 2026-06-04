const createVercelHandler = require("./_invoke");
const handler = require("../chatMessages");

module.exports = createVercelHandler(handler);
