const TELEGRAM_API = "https://api.telegram.org";

// مهلة أطول من قبل: 8 ثواني كانت بتقطع الإرسال قبل ما يوصل
const TELEGRAM_TIMEOUT_MS = 20000;

// نهرب الحروف اللي ممكن تكسر الـ HTML في رسالة تيليجرام (بيانات العميل بتتكتب بإيده)
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const formatOrderMessage = (order) => {
  const addr = order.shippingAddress || {};
  const shortId = order._id.toString().slice(-6).toUpperCase();

  const items = order.items
    .map(
      (item, i) =>
        `${i + 1}. ${escapeHtml(item.name)} | ${escapeHtml(item.size)} / ${escapeHtml(item.color)} × ${item.quantity} = ${item.price * item.quantity} ج.م`,
    )
    .join("\n");

  const lines = [
    "🛍 <b>طلب جديد</b>",
    `<b>رقم الطلب:</b> <code>${shortId}</code>`,
    "",
    `<b>العميل:</b> ${escapeHtml(addr.fullName)}`,
    `<b>التليفون:</b> ${escapeHtml(addr.phone)}`,
    `<b>المدينة:</b> ${escapeHtml(addr.city)}`,
    `<b>العنوان:</b> ${escapeHtml(addr.street)} - ${escapeHtml(addr.building)}`,
  ];

  if (addr.notes) lines.push(`<b>ملاحظات:</b> ${escapeHtml(addr.notes)}`);

  lines.push("", "<b>المنتجات:</b>", items, "");
  lines.push(`<b>الإجمالي:</b> ${order.totalPrice} ج.م`);
  lines.push(
    `<b>طريقة الدفع:</b> ${order.paymentMethod === "InstaPay" ? "InstaPay" : "الدفع عند الاستلام"}`,
  );

  if (order.paymentReference) {
    lines.push(`<b>رقم المرجع:</b> <code>${escapeHtml(order.paymentReference)}</code>`);
  }

  return lines.join("\n");
};

// محاولة إرسال واحدة، بترجّع رد تيليجرام نفسه عشان نعرف السبب
const sendOnce = async (token, payload) => {
  const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
  });

  const body = await res.text().catch(() => "");
  return { ok: res.ok, status: res.status, body: body.slice(0, 300) };
};

const sendTelegramMessage = async (text) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // لو مش متظبط، نتجاهل بهدوء
  if (!token || !chatId) {
    console.error("Telegram notify skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is missing");
    return;
  }

  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  let lastError;

  // المحاولة الأولى
  try {
    const result = await sendOnce(token, payload);
    if (result.ok) return;
    // ما نطبعش الـ token في الخطأ أبدًا
    lastError = new Error(`Telegram responded with status ${result.status}: ${result.body}`);
    console.error("Telegram notify rejected:", lastError.message);
  } catch (err) {
    lastError = err;
    console.error("Telegram notify failed:", err.message);
  }

  // إعادة محاولة واحدة بس لو الفشل كان سريع (رد مرفوض أو خطأ شبكة)،
  // مش لو كان timeout — عشان ما نضيعش وقت الطلب مرتين
  const wasTimeout = /timeout|abort/i.test(lastError?.message || "");
  if (wasTimeout) throw lastError;

  await new Promise((resolve) => setTimeout(resolve, 500));
  try {
    const retry = await sendOnce(token, payload);
    if (retry.ok) {
      console.error("Telegram notify succeeded on retry");
      return;
    }
    throw new Error(`Telegram responded with status ${retry.status}: ${retry.body}`);
  } catch (err) {
    console.error("Telegram notify failed after retry:", err.message);
    throw err;
  }
};

const notifyNewOrder = (order) => sendTelegramMessage(formatOrderMessage(order));

module.exports = { notifyNewOrder };
