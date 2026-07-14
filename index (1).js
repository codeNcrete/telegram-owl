const { bot, notifyAdmins } = require('./bot');
const { startWebhookServer } = require('./webhook');

startWebhookServer(bot, notifyAdmins);
