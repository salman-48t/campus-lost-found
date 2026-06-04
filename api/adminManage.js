const createVercelHandler = require("./_invoke");
const handler = require("../adminManage");

module.exports = createVercelHandler(handler);
