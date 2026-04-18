const httpStatus = require('http-status');
const notificationService = require('./notification.service');
const Notification = require('./notification.model');

const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.send(notifications);
  } catch (error) {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ message: error.message });
  }
};

const broadcast = async (req, res) => {
  try {
    const { role, title, message } = req.body;
    await notificationService.broadcastToRole(role, title, message);
    res.status(httpStatus.ACCEPTED).send({ message: 'Broadcast initiated successfully' });
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

module.exports = {
  getMyNotifications,
  broadcast,
};
