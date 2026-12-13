import { db } from '../database/db.js';

export const createNotification = async ({ userId, title, message, type = 'SYSTEM', metadata = {} }) => {
  try {
    const notif = await db.notifications.create({
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title,
      message,
      type,
      isRead: false,
      metadata
    });

    // In-memory / Console mock email dispatcher
    console.log(`[Email Dispatcher -> User: ${userId}] Subject: ${title} | Body: ${message}`);
    return notif;
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
};
