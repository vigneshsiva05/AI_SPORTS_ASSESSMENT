import net from 'net';
import tls from 'tls';

const getSmtpConfig = () => {
  const user = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const from = (process.env.SMTP_FROM || user).trim();
  return { host, port, user, pass, from };
};

export const isEmailConfigured = () => {
  const { user, pass } = getSmtpConfig();
  return Boolean(user && pass);
};

/**
 * Minimal SMTP client over TLS (465) or STARTTLS (587) with zero external dependencies.
 */
const sendViaSmtp = ({ host, port, user, pass, from, to, subject, text, html }) =>
  new Promise((resolve, reject) => {
    const useDirectTls = port === 465;
    let socket = useDirectTls
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });

    let settled = false;
    let buffer = '';
    const queue = [];

    const finish = (err) => {
      if (settled) return;
      settled = true;
      while (queue.length) {
        queue.shift().rej(err || new Error('SMTP connection closed'));
      }
      try {
        socket.destroy();
      } catch {
        // Ignore cleanup errors
      }
      if (err) reject(err);
      else resolve(true);
    };

    socket.setTimeout(8000, () => finish(new Error('SMTP connection timed out')));

    const waitForResponse = () =>
      new Promise((res, rej) => {
        queue.push({ res, rej });
      });

    const attachListeners = (sock) => {
      sock.on('error', (err) => finish(err));
      sock.on('close', () => {
        if (!settled) {
          finish(new Error('SMTP connection closed unexpectedly'));
        }
      });

      sock.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';

        // Accumulate multi-line SMTP replies (e.g., 250- ... 250 )
        for (const line of lines) {
          if (!line) continue;
          const match = line.match(/^(\d{3})([ -])(.*)$/);
          if (match && match[2] === ' ') {
            const waiter = queue.shift();
            if (waiter) {
              waiter.res({ code: Number(match[1]), message: line });
            }
          }
        }
      });
    };

    const sendCommand = async (cmd, expectedCodes) => {
      const responsePromise = waitForResponse();
      if (cmd !== null) {
        socket.write(`${cmd}\r\n`);
      }
      const res = await responsePromise;
      if (!expectedCodes.includes(res.code)) {
        throw new Error(`SMTP error (${res.code}): ${res.message}`);
      }
      return res;
    };

    const dotStuff = (body) =>
      body
        .split(/\r?\n/)
        .map((line) => (line.startsWith('.') ? `.${line}` : line))
        .join('\r\n');

    const run = async () => {
      attachListeners(socket);

      // Greeting
      await sendCommand(null, [220]);
      await sendCommand('EHLO sports-ai.local', [250]);

      if (!useDirectTls) {
        await sendCommand('STARTTLS', [220]);
        socket.removeAllListeners('data');
        socket.removeAllListeners('error');
        socket.removeAllListeners('close');
        socket = await new Promise((res, rej) => {
          const tlsSocket = tls.connect({ socket, host, servername: host }, () => res(tlsSocket));
          tlsSocket.on('error', rej);
        });
        buffer = '';
        attachListeners(socket);
        await sendCommand('EHLO sports-ai.local', [250]);
      }

      const authToken = Buffer.from(`\0${user}\0${pass}`, 'utf8').toString('base64');
      await sendCommand(`AUTH PLAIN ${authToken}`, [235]);
      await sendCommand(`MAIL FROM:<${from}>`, [250]);
      await sendCommand(`RCPT TO:<${to}>`, [250, 251]);
      await sendCommand('DATA', [354]);

      const boundary = `----=_SportsAI_${Date.now()}`;
      const message = [
        `From: "SPORTS AI" <${from}>`,
        `To: <${to}>`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=UTF-8',
        '',
        dotStuff(text),
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        dotStuff(html),
        '',
        `--${boundary}--`,
        '.',
      ].join('\r\n');

      await sendCommand(message, [250]);
      // Send QUIT without blocking HTTP response on 221 round-trip
      try {
        socket.write('QUIT\r\n');
      } catch {
        // Ignore write-after-end
      }
      finish();
    };

    run().catch(finish);
  });

export const sendOtpEmail = async ({ to, otp, name }) => {
  const config = getSmtpConfig();
  if (!config.user || !config.pass) {
    return { sent: false, mode: 'unconfigured' };
  }

  const displayName = name || 'Athlete';
  const subject = `SPORTS AI Password Reset OTP: ${otp}`;
  const text = [
    `Hi ${displayName},`,
    '',
    `Your SPORTS AI password reset OTP is: ${otp}`,
    'This code expires in 10 minutes.',
    '',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #0f172a; margin: 0 0 12px;">SPORTS AI — Password Reset</h2>
      <p style="color: #475569; font-size: 14px;">Hi ${displayName},</p>
      <p style="color: #475569; font-size: 14px;">Use the following 6-digit OTP to verify your Gmail and reset your password:</p>
      <div style="margin: 20px 0; padding: 16px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; text-align: center;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 12px;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
    </div>
  `;

  await sendViaSmtp({
    ...config,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, mode: 'smtp' };
};
