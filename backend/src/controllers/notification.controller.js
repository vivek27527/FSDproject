import { db } from '../database/db.js';

export const getNotifications = (req, res, next) => {
  try {
    const notifications = db.notifications.findByUserId(req.user.id);
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await db.notifications.update(id, { isRead: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, notification: updated });
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    await db.notifications.markAllRead(req.user.id);
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};
