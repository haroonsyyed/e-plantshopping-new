import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const script = `
on run argv
    set recipientAddress to item 1 of argv
    set messageSubject to item 2 of argv
    set messageBody to item 3 of argv
    tell application "Mail"
        set newMessage to make new outgoing message with properties {subject:messageSubject, content:messageBody, visible:false}
        tell newMessage
            make new to recipient at end of to recipients with properties {address:recipientAddress}
        end tell
        send newMessage
    end tell
end run
`;

const clean = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim();

export function receiptText(order) {
    const itemLines = order.items.map(
        (item) => `${item.name} × ${item.quantity} — $${item.lineTotal}`
    );

    return [
        `Hi ${order.name},`,
        '',
        'Thank you for your order from Paradise Nursery.',
        'Pay on delivery. No card was charged.',
        '',
        `Order ${order.id}`,
        ...itemLines,
        '',
        `Total: $${order.total}`,
        '',
        'Shipping to:',
        order.address,
        '',
        'Where Green Meets Serenity',
    ].join('\n');
}

export function normalizeOrder(order) {
    if (!order || typeof order !== 'object') {
        throw new Error('Order details are missing.');
    }

    const email = clean(order.email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Enter a valid email.');
    }

    const name = clean(order.name);
    const address = clean(order.address);
    const id = clean(order.id);
    const total = clean(order.total);
    if (!name || !address || !id || !/^\d+\.\d{2}$/.test(total)) {
        throw new Error('Order details are incomplete.');
    }

    if (!Array.isArray(order.items) || order.items.length === 0) {
        throw new Error('The order has no plants.');
    }

    const items = order.items.map((item) => {
        const itemName = clean(item?.name);
        const quantity = Number(item?.quantity);
        const lineTotal = clean(item?.lineTotal);
        if (!itemName || !Number.isInteger(quantity) || quantity < 1 || !/^\d+\.\d{2}$/.test(lineTotal)) {
            throw new Error('An item in the order is invalid.');
        }
        return { name: itemName, quantity, lineTotal };
    });

    return { email, name, address, id, total, items };
}

export async function sendReceipt(orderInput) {
    const order = normalizeOrder(orderInput);
    const subject = `Paradise Nursery order ${order.id}`;
    const body = receiptText(order);

    try {
        await execFileAsync('osascript', ['-e', script, order.email, subject, body], {
            timeout: 60000,
        });
    } catch (error) {
        const detail = `${error.stderr || ''} ${error.message || ''}`;
        if (detail.includes('-1743') || /not authorized|not allowed/i.test(detail)) {
            throw new Error('Mail blocked the send. Allow this app to control Mail in System Settings, then try again.');
        }
        throw new Error('The receipt could not be sent from the iCloud account in Mail. Try again.');
    }
}
