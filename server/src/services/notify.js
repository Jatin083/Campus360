const Notification = require('../models/Notification');
const User = require('../models/User');
const { emitToUser } = require('./socket');
const { sendMail } = require('./mailer');

/**
 * Notifies users through the chosen channels.
 * @param {Array} users  user documents or ids
 * @param {Object} opts  { title, message, link, inApp = true, email = false }
 */
async function notify(users, { title, message, link, inApp = true, email = false }) {
  const ids = [...new Set(users.filter(Boolean).map((u) => String(u._id ?? u)))];
  if (!ids.length) return;

  if (inApp) {
    const docs = await Notification.insertMany(ids.map((user) => ({ user, title, message, link })));
    docs.forEach((doc) => emitToUser(doc.user, 'notification', doc.toJSON()));
  }

  if (email) {
    const recipients = await User.find({ _id: { $in: ids }, active: true }).select('email');
    await Promise.all(recipients.map((u) => sendMail({ to: u.email, subject: title, message, link })));
  }
}

module.exports = { notify };
