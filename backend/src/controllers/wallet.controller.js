import { db, transaction } from '../database/db.js';
import { verifyPassword } from './auth.controller.js';

export const getWallet = (req, res, next) => {
  try {
    const user = db.users.findById(req.user.id);
    const transactions = db.walletTransactions
      .findByUserId(req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      walletBalance: user ? user.walletBalance : 0.0,
      transactions
    });
  } catch (err) {
    next(err);
  }
};

export const topUpWallet = async (req, res, next) => {
  try {
    const { amount, paymentMethod = 'MOCK_RAZORPAY', gatewayPaymentId } = req.body;
    const topUpAmount = parseFloat(amount);

    if (isNaN(topUpAmount) || topUpAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive top-up amount required' });
    }

    const user = db.users.findById(req.user.id);
    user.walletBalance += topUpAmount;

    const tx = await db.walletTransactions.create({
      id: `tx_${Date.now()}_topup`,
      userId: user.id,
      bookingId: null,
      type: 'CREDIT',
      amount: topUpAmount,
      paymentMethod,
      status: 'SUCCESS',
      gatewayTransactionId: gatewayPaymentId || `pay_rzp_mock_${Date.now()}`,
      notes: `Wallet recharge of ₹${topUpAmount} via Razorpay Test Gateway`
    });

    res.json({
      success: true,
      message: `₹${topUpAmount} added to wallet successfully!`,
      walletBalance: user.walletBalance,
      transaction: tx
    });
  } catch (err) {
    next(err);
  }
};

export const createRazorpayOrder = (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid amount required' });
    }

    // Mock Razorpay order object
    const orderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    res.json({
      success: true,
      order: {
        id: orderId,
        entity: 'order',
        amount: Math.round(numAmount * 100), // paise
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        status: 'created'
      },
      keyId: 'rzp_test_heritage_trial_mock_key'
    });
  } catch (err) {
    next(err);
  }
};

export const transferMoney = async (req, res, next) => {
  try {
    const { recipientEmail, amount, password, note = 'Wallet transfer' } = req.body;
    const numAmount = parseFloat(amount);

    if (!recipientEmail || !numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Recipient email and valid positive amount are required' });
    }

    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required to authorize money transfer' });
    }

    const sender = db.users.findById(req.user.id);
    const isPasswordValid = verifyPassword(password, sender.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Incorrect password. Money transfer not authorized.' });
    }

    const recipient = db.users.findByEmail(recipientEmail);
    if (!recipient) {
      return res.status(404).json({ success: false, message: `Recipient user with email '${recipientEmail}' not found` });
    }

    if (recipient.id === sender.id) {
      return res.status(400).json({ success: false, message: 'Cannot transfer money to yourself' });
    }

    return await transaction(async () => {
      if (sender.walletBalance < numAmount) {
        return res.status(400).json({
          success: false,
          message: `Insufficient wallet balance (₹${sender.walletBalance}). Required: ₹${numAmount}`
        });
      }

      // Debit sender
      sender.walletBalance -= numAmount;
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_send`,
        userId: sender.id,
        bookingId: null,
        type: 'DEBIT',
        amount: numAmount,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Transfer to ${recipient.name} (${recipient.email}): ${note}`
      });

      // Credit recipient
      recipient.walletBalance += numAmount;
      await db.walletTransactions.create({
        id: `tx_${Date.now()}_recv`,
        userId: recipient.id,
        bookingId: null,
        type: 'CREDIT',
        amount: numAmount,
        paymentMethod: 'WALLET',
        status: 'SUCCESS',
        notes: `Transfer from ${sender.name} (${sender.email}): ${note}`
      });

      res.json({
        success: true,
        message: `₹${numAmount} successfully transferred to ${recipient.name}!`,
        newBalance: sender.walletBalance
      });
    });
  } catch (err) {
    next(err);
  }
};
