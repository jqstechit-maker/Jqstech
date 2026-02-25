import webpush from 'web-push';

const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY || '',
  privateKey: process.env.VAPID_PRIVATE_KEY || '',
};

webpush.setVapidDetails(
  'mailto:admin@admin.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

export const sendNotification = (subscription: any, payload: string) => {
  return webpush.sendNotification(subscription, payload);
};

export const getPublicKey = () => vapidKeys.publicKey;
