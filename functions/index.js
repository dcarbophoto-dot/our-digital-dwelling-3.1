/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// exports.helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { analytics: heycatchAnalytics } = require("@heycatch/sdk");

heycatchAnalytics.init({ projectKey: "hck_pk_XeLHIO_mhKgy83Be8BfL7nVCvadL7XE4" });
const { GoogleGenAI } = require("@google/genai");
const crypto = require("crypto");

const geminiApiKey = defineSecret("GEMINI_API_KEY");
const resendApiKey = defineSecret("RESEND_API_KEY");

const APP_BASE_URL = "https://ourdigitaldwelling.com";
const SUPPORT_EMAIL = "support@ourdigitaldwelling.com";
const DEFAULT_FROM_EMAIL = "Our Digital Dwelling <noreply@ourdigitaldwelling.com>";
const DEFAULT_MARKETING_FROM_EMAIL = "Our Digital Dwelling <hello@ourdigitaldwelling.com>";
const ADMIN_EMAILS = new Set(["dcarbophoto@gmail.com"]);
const VERIFICATION_COOLDOWN_MS = 45 * 1000;

const createUnsubscribeToken = (uid, secret) =>
  crypto
    .createHmac("sha256", secret)
    .update(`unsubscribe:${uid}`)
    .digest("hex")
    .slice(0, 32);

const verifyUnsubscribeToken = (uid, token, secret) => {
  if (!uid || !token || typeof token !== "string") return false;
  const expected = createUnsubscribeToken(uid, secret);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(token, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const formatBodyToHtml = (rawText) => {
  const escaped = escapeHtml(rawText).replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#4f46e5;text-decoration:underline;">$1</a>'
  );
  return escaped
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#334155;">${paragraph.replace(/\n/g, "<br />")}</p>`)
    .join("\n");
};

const buildBulkEmailPayload = ({ to, subject, body, displayName, unsubscribeUrl, fromEmail }) => {
  const safeName = displayName || "there";
  const personalizedBody = body.replace(/\{\{\s*name\s*\}\}/gi, safeName);
  const personalizedSubject = subject.replace(/\{\{\s*name\s*\}\}/gi, safeName);
  const bodyHtml = formatBodyToHtml(personalizedBody);
  const safeUnsubscribeUrl = escapeHtml(unsubscribeUrl);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(personalizedSubject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;">
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <p style="margin:0 0 12px 0;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#4f46e5;">Our Digital Dwelling</p>
              ${bodyHtml}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 8px 0;">
                <tr>
                  <td style="border-radius:10px;background-color:#4f46e5;">
                    <a href="${APP_BASE_URL}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">Open Our Digital Dwelling</a>
                  </td>
                </tr>
              </table>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:28px 0 16px 0;" />
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#64748b;">
                You are receiving this email because you have an account at <a href="${APP_BASE_URL}" style="color:#4f46e5;text-decoration:none;">ourdigitaldwelling.com</a>. Need help? Reply to this email or contact <a href="mailto:${SUPPORT_EMAIL}" style="color:#4f46e5;text-decoration:none;">${SUPPORT_EMAIL}</a>.
              </p>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#94a3b8;">
                <a href="${safeUnsubscribeUrl}" style="color:#64748b;text-decoration:underline;">Unsubscribe from marketing updates</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    personalizedBody,
    "",
    `Visit Our Digital Dwelling: ${APP_BASE_URL}`,
    `Support: ${SUPPORT_EMAIL}`,
    "",
    `Unsubscribe from marketing updates: ${unsubscribeUrl}`,
  ].join("\n");

  return {
    from: fromEmail,
    to: [to],
    reply_to: SUPPORT_EMAIL,
    subject: personalizedSubject,
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
    },
    html,
    text,
  };
};

const assertAdmin = (request) => {
  const email = request.auth?.token?.email?.toLowerCase();
  if (!email || !ADMIN_EMAILS.has(email)) {
    throw new HttpsError('permission-denied', 'Only the admin can use this function.');
  }
  return email;
};

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const buildOnDomainVerificationLink = async (email) => {
  const firebaseLink = await admin.auth().generateEmailVerificationLink(email, {
    url: APP_BASE_URL,
  });

  try {
    const parsed = new URL(firebaseLink);
    const oobCode = parsed.searchParams.get("oobCode");
    if (oobCode) {
      return `${APP_BASE_URL}/?mode=verifyEmail&oobCode=${encodeURIComponent(oobCode)}`;
    }
  } catch (err) {
    logger.warn("Unable to parse Firebase verification link, using fallback:", err);
  }

  return firebaseLink;
};

const sendVerificationEmailViaResend = async ({ to, verificationUrl, displayName }) => {
  const apiKey = resendApiKey.value();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY secret is not configured.");
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const greetingName = displayName ? escapeHtml(displayName) : "there";
  const safeUrl = escapeHtml(verificationUrl);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify your email — Our Digital Dwelling</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;">
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <p style="margin:0 0 8px 0;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#4f46e5;">Our Digital Dwelling</p>
              <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;font-weight:700;color:#0f172a;">Verify your email address</h1>
              <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">Hi ${greetingName},</p>
              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#334155;">Thanks for creating an account with Our Digital Dwelling. Please confirm your email address so you can sign in and start staging your property photos.</p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px 0;">
                <tr>
                  <td style="border-radius:10px;background-color:#4f46e5;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">Verify Email Address</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px 0;font-size:13px;line-height:1.6;color:#64748b;">If the button above does not work, copy and paste this link into your browser:</p>
              <p style="margin:0 0 24px 0;font-size:12px;line-height:1.5;word-break:break-all;color:#4f46e5;"><a href="${safeUrl}" style="color:#4f46e5;text-decoration:underline;">${safeUrl}</a></p>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">If you did not sign up for Our Digital Dwelling, you can safely ignore this email. Need help? Reply to this email or contact <a href="mailto:${SUPPORT_EMAIL}" style="color:#4f46e5;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Hi ${displayName || "there"},`,
    "",
    "Thanks for creating an account with Our Digital Dwelling.",
    "Please verify your email address by visiting the link below:",
    "",
    verificationUrl,
    "",
    `If you need help or did not create this account, contact us at ${SUPPORT_EMAIL}.`,
    "",
    "— Our Digital Dwelling",
    APP_BASE_URL,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [to],
      reply_to: SUPPORT_EMAIL,
      subject: "Verify your email address — Our Digital Dwelling",
      html,
      text,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    logger.error("Resend API error:", { status: response.status, payload });
    throw new Error(payload?.message || `Resend request failed with status ${response.status}`);
  }

  return payload;
};

const extractInlineImage = (dataUrlOrBase64) => {
  if (typeof dataUrlOrBase64 !== 'string') return null;
  const match = dataUrlOrBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: 'image/jpeg', data: dataUrlOrBase64 };
};

const ALLOWED_IMAGE_SIZES = new Set(['1K', '2K', '4K']);
const ALLOWED_ASPECT_RATIOS = new Set([
  '1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4',
  '9:16', '16:9', '21:9', '1:4', '4:1', '1:8', '8:1'
]);

exports.generateImage = onCall(
  { secrets: [geminiApiKey], memory: "2GiB", timeoutSeconds: 180 },
  async (request) => {
    try {
      const { imageBase64, originalImageBase64, prompt, aspectRatio, imageSize } = request.data;
      
      if (!imageBase64 || !prompt) {
        throw new HttpsError('invalid-argument', 'Missing required fields');
      }

      const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });
      const primaryImage = extractInlineImage(imageBase64);
      const originalImage = originalImageBase64 ? extractInlineImage(originalImageBase64) : null;

      if (!primaryImage?.data) {
        throw new HttpsError('invalid-argument', 'Invalid image payload');
      }

      const parts = originalImage?.data
        ? [
            { text: "IMAGE 1 (ORIGINAL UNTOUCHED PHOTO - ARCHITECTURAL & TEXTURE GROUND TRUTH):" },
            {
              inlineData: {
                data: originalImage.data,
                mimeType: originalImage.mimeType,
              },
            },
            { text: "IMAGE 2 (CURRENT STAGED IMAGE):" },
            {
              inlineData: {
                data: primaryImage.data,
                mimeType: primaryImage.mimeType,
              },
            },
            { text: prompt }
          ]
        : [
            {
              inlineData: {
                data: primaryImage.data,
                mimeType: primaryImage.mimeType,
              },
            },
            { text: prompt }
          ];

      const resolvedImageSize = ALLOWED_IMAGE_SIZES.has(imageSize) ? imageSize : '2K';
      const imageConfig = {
        imageSize: resolvedImageSize,
      };
      if (typeof aspectRatio === 'string' && ALLOWED_ASPECT_RATIOS.has(aspectRatio)) {
        imageConfig.aspectRatio = aspectRatio;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts
        },
        config: {
          responseModalities: ['IMAGE'],
          imageConfig,
          systemInstruction: "You are a professional real estate photo editor and virtual stager.",
        }
      });

      const responseParts = response?.candidates?.[0]?.content?.parts || [];
      const finalImageParts = responseParts.filter((part) => part?.inlineData?.data && !part?.thought);
      const allImageParts = finalImageParts.length > 0
        ? finalImageParts
        : responseParts.filter((part) => part?.inlineData?.data);
      const imagePart = allImageParts[allImageParts.length - 1];
      const outputBase64 = imagePart?.inlineData?.data;
      const outputMimeType = imagePart?.inlineData?.mimeType || 'image/jpeg';
      
      if (!outputBase64) {
        throw new Error("No image data returned from Gemini API");
      }
      
      return { base64: outputBase64, mimeType: outputMimeType };
    } catch (error) {
      logger.error('Error generating image in cloud function:', error);
      throw new HttpsError('internal', error.message || 'Error generating image');
    }
  }
);

const admin = require('firebase-admin');
admin.initializeApp();

exports.adminUpdateCredits = onCall(async (request) => {
  assertAdmin(request);
  
  const { targetUid, credits, plan } = request.data;
  if (!targetUid || credits === undefined || !plan) {
    throw new HttpsError('invalid-argument', 'Missing required fields.');
  }
  
  try {
    await admin.firestore().collection('users').doc(targetUid).update({ credits, plan });
    return { success: true };
  } catch (error) {
    logger.error('Error in adminUpdateCredits:', error);
    throw new HttpsError('internal', 'Unable to update user credits.');
  }
});

const ALLOWED_CREDIT_AUDIENCES = new Set(['verified', 'all', 'free', 'paid']);

exports.adminGrantBulkCredits = onCall(
  { timeoutSeconds: 180 },
  async (request) => {
    const adminEmail = assertAdmin(request);
    const { amount, audience = 'verified', reason = '' } = request.data || {};

    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount < 1 || parsedAmount > 500) {
      throw new HttpsError(
        'invalid-argument',
        'Credit amount must be a whole number between 1 and 500.'
      );
    }

    const cleanAudience = String(audience || 'verified').trim().toLowerCase();
    if (!ALLOWED_CREDIT_AUDIENCES.has(cleanAudience)) {
      throw new HttpsError('invalid-argument', 'Invalid audience selected.');
    }

    const cleanReason = String(reason || '').trim().slice(0, 200);

    try {
      const allUsers = await getMergedAdminUsers();
      const targets = allUsers.filter((user) => {
        if (!user.uid || user.isDisabled) return false;
        const planLower = (user.plan || 'free').trim().toLowerCase();
        if (cleanAudience === 'verified') return user.emailVerified === true;
        if (cleanAudience === 'free') return planLower === 'free';
        if (cleanAudience === 'paid') return planLower !== 'free';
        return true; // 'all' active users
      });

      if (targets.length === 0) {
        return {
          success: true,
          updatedCount: 0,
          totalCreditsGranted: 0,
          amount: parsedAmount,
          audience: cleanAudience,
        };
      }

      const db = admin.firestore();
      const now = Date.now();
      const CHUNK_SIZE = 400; // Stay safely under Firestore's 500 writes/batch limit
      let updatedCount = 0;

      for (let i = 0; i < targets.length; i += CHUNK_SIZE) {
        const chunk = targets.slice(i, i + CHUNK_SIZE);
        const refs = chunk.map((u) => db.collection('users').doc(u.uid));
        const snaps = await db.getAll(...refs);
        const batch = db.batch();

        chunk.forEach((user, idx) => {
          const ref = refs[idx];
          const snap = snaps[idx];
          const grantMeta = {
            lastCreditGrantAt: now,
            lastCreditGrantAmount: parsedAmount,
            lastCreditGrantReason: cleanReason || 'Admin bulk credit grant',
            lastCreditGrantBy: adminEmail,
          };

          if (snap.exists) {
            const existingData = snap.data() || {};
            if (typeof existingData.credits === 'number') {
              batch.update(ref, {
                credits: admin.firestore.FieldValue.increment(parsedAmount),
                ...grantMeta,
              });
            } else {
              batch.update(ref, {
                credits: (user.credits ?? 7) + parsedAmount,
                ...grantMeta,
              });
            }
          } else {
            batch.set(
              ref,
              {
                name: user.name || user.email?.split('@')[0] || 'User',
                email: user.email || '',
                photoFileName: '',
                createdAt: user.createdAt || now,
                credits: (user.credits ?? 7) + parsedAmount,
                plan: user.plan || 'free',
                emailVerified: Boolean(user.emailVerified),
                ...grantMeta,
              },
              { merge: true }
            );
          }
          updatedCount += 1;
        });

        await batch.commit();
      }

      const totalCreditsGranted = updatedCount * parsedAmount;
      logger.info('Admin granted bulk credits', {
        adminEmail,
        audience: cleanAudience,
        amount: parsedAmount,
        updatedCount,
        totalCreditsGranted,
        reason: cleanReason || undefined,
      });

      return {
        success: true,
        updatedCount,
        totalCreditsGranted,
        amount: parsedAmount,
        audience: cleanAudience,
      };
    } catch (error) {
      logger.error('Error in adminGrantBulkCredits:', error);
      if (error instanceof HttpsError) throw error;
      throw new HttpsError('internal', error.message || 'Unable to grant bulk credits.');
    }
  }
);

exports.sendVerificationEmail = onCall(
  { secrets: [resendApiKey] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'You must be signed in to request a verification email.');
    }

    const uid = request.auth.uid;

    try {
      const userRecord = await admin.auth().getUser(uid);
      if (!userRecord.email) {
        throw new HttpsError('invalid-argument', 'No email address is associated with this account.');
      }

      if (userRecord.emailVerified) {
        return { success: true, alreadyVerified: true };
      }

      const userRef = admin.firestore().collection('users').doc(uid);
      const userSnap = await userRef.get();
      const lastSentAt = userSnap.exists ? userSnap.data()?.lastVerificationEmailSentAt : 0;
      const now = Date.now();

      if (lastSentAt && now - lastSentAt < VERIFICATION_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((VERIFICATION_COOLDOWN_MS - (now - lastSentAt)) / 1000);
        throw new HttpsError(
          'resource-exhausted',
          `Please wait ${waitSeconds} seconds before requesting another verification email.`
        );
      }

      const verificationUrl = await buildOnDomainVerificationLink(userRecord.email);
      const displayName =
        (userSnap.exists && userSnap.data()?.name) ||
        userRecord.displayName ||
        userRecord.email.split('@')[0];

      await sendVerificationEmailViaResend({
        to: userRecord.email,
        verificationUrl,
        displayName,
      });

      await userRef.set(
        {
          lastVerificationEmailSentAt: now,
          emailVerified: false,
        },
        { merge: true }
      );

      logger.info('Sent custom verification email via Resend', { uid, email: userRecord.email });
      return { success: true, alreadyVerified: false };
    } catch (error) {
      if (error instanceof HttpsError) {
        throw error;
      }
      logger.error('Error in sendVerificationEmail:', error);
      throw new HttpsError('internal', error.message || 'Unable to send verification email.');
    }
  }
);

const getMergedAdminUsers = async () => {
  const authUsers = [];
  let nextPageToken;
  do {
    const result = await admin.auth().listUsers(1000, nextPageToken);
    authUsers.push(...result.users);
    nextPageToken = result.pageToken;
  } while (nextPageToken);

  const firestoreSnap = await admin.firestore().collection('users').get();
  const firestoreByUid = new Map();
  firestoreSnap.forEach((docSnap) => {
    firestoreByUid.set(docSnap.id, docSnap.data());
  });

  const mergedUsers = authUsers.map((authUser) => {
    const profile = firestoreByUid.get(authUser.uid) || {};
    firestoreByUid.delete(authUser.uid);

    const authCreatedAt = authUser.metadata?.creationTime
      ? new Date(authUser.metadata.creationTime).getTime()
      : 0;
    const authLastLoginAt = authUser.metadata?.lastSignInTime
      ? new Date(authUser.metadata.lastSignInTime).getTime()
      : 0;

    return {
      uid: authUser.uid,
      name: profile.name || authUser.displayName || authUser.email?.split('@')[0] || 'User',
      email: authUser.email || profile.email || '',
      photoFileName: profile.photoFileName || '',
      photoURL: authUser.photoURL || profile.photoURL || '',
      createdAt: profile.createdAt || authCreatedAt || Date.now(),
      credits: profile.credits ?? 7,
      plan: profile.plan || 'free',
      lastLoginAt: profile.lastLoginAt || authLastLoginAt || undefined,
      isDisabled: Boolean(profile.isDisabled || authUser.disabled),
      emailVerified: Boolean(authUser.emailVerified),
      manuallyApproved: Boolean(profile.manuallyApproved),
      approvedAt: profile.approvedAt || undefined,
      marketingUnsubscribed: Boolean(profile.marketingUnsubscribed),
      providers: (authUser.providerData || []).map((p) => p.providerId),
    };
  });

  // Include any Firestore-only user documents if they exist
  firestoreByUid.forEach((profile, uid) => {
    mergedUsers.push({
      uid,
      name: profile.name || profile.email?.split('@')[0] || 'User',
      email: profile.email || '',
      photoFileName: profile.photoFileName || '',
      photoURL: profile.photoURL || '',
      createdAt: profile.createdAt || 0,
      credits: profile.credits ?? 0,
      plan: profile.plan || 'free',
      lastLoginAt: profile.lastLoginAt || undefined,
      isDisabled: Boolean(profile.isDisabled),
      emailVerified: Boolean(profile.emailVerified),
      manuallyApproved: Boolean(profile.manuallyApproved),
      approvedAt: profile.approvedAt || undefined,
      marketingUnsubscribed: Boolean(profile.marketingUnsubscribed),
      providers: [],
    });
  });

  mergedUsers.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return mergedUsers;
};

exports.adminListUsers = onCall(async (request) => {
  assertAdmin(request);

  try {
    const users = await getMergedAdminUsers();
    return { users };
  } catch (error) {
    logger.error('Error in adminListUsers:', error);
    throw new HttpsError('internal', 'Unable to load users.');
  }
});

exports.adminApproveUser = onCall(async (request) => {
  const adminEmail = assertAdmin(request);
  const { targetUid, email } = request.data || {};

  if (!targetUid && !email) {
    throw new HttpsError('invalid-argument', 'Provide either targetUid or email.');
  }

  try {
    let userRecord;
    if (targetUid) {
      userRecord = await admin.auth().getUser(targetUid);
    } else {
      userRecord = await admin.auth().getUserByEmail(String(email).trim());
    }

    const updatedUser = await admin.auth().updateUser(userRecord.uid, {
      emailVerified: true,
    });

    const userRef = admin.firestore().collection('users').doc(updatedUser.uid);
    const userSnap = await userRef.get();
    const now = Date.now();

    if (userSnap.exists) {
      await userRef.update({
        emailVerified: true,
        manuallyApproved: true,
        approvedAt: now,
        approvedBy: adminEmail,
      });
    } else {
      await userRef.set({
        name: updatedUser.displayName || updatedUser.email?.split('@')[0] || 'User',
        email: updatedUser.email || '',
        photoFileName: '',
        createdAt: updatedUser.metadata?.creationTime
          ? new Date(updatedUser.metadata.creationTime).getTime()
          : now,
        credits: 7,
        plan: 'free',
        emailVerified: true,
        manuallyApproved: true,
        approvedAt: now,
        approvedBy: adminEmail,
      });
    }

    logger.info('Admin manually approved user email verification', {
      uid: updatedUser.uid,
      email: updatedUser.email,
      approvedBy: adminEmail,
    });

    return {
      success: true,
      uid: updatedUser.uid,
      email: updatedUser.email || '',
      emailVerified: true,
    };
  } catch (error) {
    if (error?.code === 'auth/user-not-found') {
      throw new HttpsError('not-found', 'No user account found with that email or ID.');
    }
    logger.error('Error in adminApproveUser:', error);
    throw new HttpsError('internal', error.message || 'Unable to manually approve user.');
  }
});

exports.adminResendVerificationEmail = onCall(
  { secrets: [resendApiKey] },
  async (request) => {
    const adminEmail = assertAdmin(request);
    const { targetUid } = request.data || {};

    if (!targetUid) {
      throw new HttpsError('invalid-argument', 'Missing targetUid.');
    }

    try {
      const userRecord = await admin.auth().getUser(targetUid);
      if (!userRecord.email) {
        throw new HttpsError('invalid-argument', 'User does not have an email address.');
      }

      if (userRecord.emailVerified) {
        return { success: true, alreadyVerified: true };
      }

      const userRef = admin.firestore().collection('users').doc(targetUid);
      const userSnap = await userRef.get();
      const displayName =
        (userSnap.exists && userSnap.data()?.name) ||
        userRecord.displayName ||
        userRecord.email.split('@')[0];

      const verificationUrl = await buildOnDomainVerificationLink(userRecord.email);
      await sendVerificationEmailViaResend({
        to: userRecord.email,
        verificationUrl,
        displayName,
      });

      await userRef.set(
        {
          lastVerificationEmailSentAt: Date.now(),
          emailVerified: false,
        },
        { merge: true }
      );

      logger.info('Admin resent verification email via Resend', {
        uid: targetUid,
        email: userRecord.email,
        triggeredBy: adminEmail,
      });

      return { success: true, alreadyVerified: false };
    } catch (error) {
      if (error instanceof HttpsError) {
        throw error;
      }
      logger.error('Error in adminResendVerificationEmail:', error);
      throw new HttpsError('internal', error.message || 'Unable to resend verification email.');
    }
  }
);

exports.adminDeleteUser = onCall(async (request) => {
  const adminEmail = assertAdmin(request);
  const targetUid = typeof request.data?.targetUid === 'string' ? request.data.targetUid.trim() : '';

  if (!targetUid) {
    throw new HttpsError('invalid-argument', 'Missing targetUid.');
  }

  if (request.auth?.uid && targetUid === request.auth.uid) {
    throw new HttpsError('failed-precondition', 'You cannot delete your own admin account.');
  }

  try {
    let userRecord = null;
    try {
      userRecord = await admin.auth().getUser(targetUid);
    } catch (authLookupErr) {
      if (authLookupErr?.code !== 'auth/user-not-found') {
        throw authLookupErr;
      }
    }

    const userRef = admin.firestore().collection('users').doc(targetUid);
    const userSnap = await userRef.get();

    if (!userRecord && !userSnap.exists) {
      throw new HttpsError('not-found', 'No user account found with that ID.');
    }

    const targetEmail = (
      userRecord?.email ||
      (userSnap.exists ? userSnap.data()?.email : '') ||
      ''
    ).trim().toLowerCase();

    if (targetEmail && ADMIN_EMAILS.has(targetEmail)) {
      throw new HttpsError('permission-denied', 'Admin accounts cannot be deleted from the dashboard.');
    }

    let deletedAuth = false;
    if (userRecord) {
      await admin.auth().deleteUser(targetUid);
      deletedAuth = true;
    }

    let deletedFirestore = false;
    await admin.firestore().recursiveDelete(userRef);
    deletedFirestore = true;

    let deletedStorage = false;
    try {
      const bucket = admin.storage().bucket();
      await bucket.deleteFiles({ prefix: `user_uploads/${targetUid}/` });
      deletedStorage = true;
    } catch (storageErr) {
      logger.warn('Could not clean up user storage files during adminDeleteUser:', {
        uid: targetUid,
        error: storageErr?.message || String(storageErr),
      });
    }

    logger.info('Admin permanently deleted user account', {
      uid: targetUid,
      email: targetEmail,
      deletedAuth,
      deletedFirestore,
      deletedStorage,
      deletedBy: adminEmail,
    });

    return {
      success: true,
      uid: targetUid,
      email: targetEmail,
      deletedAuth,
      deletedFirestore,
      deletedStorage,
    };
  } catch (error) {
    if (error instanceof HttpsError) {
      throw error;
    }
    logger.error('Error in adminDeleteUser:', error);
    throw new HttpsError('internal', error.message || 'Unable to delete user account.');
  }
});

exports.adminSendBulkEmail = onCall(
  { secrets: [resendApiKey], timeoutSeconds: 180 },
  async (request) => {
    const adminEmail = assertAdmin(request);
    const { subject, body, audience = 'all' } = request.data || {};

    const cleanSubject = String(subject || '').trim();
    const cleanBody = String(body || '').trim();

    if (!cleanSubject || !cleanBody) {
      throw new HttpsError('invalid-argument', 'Subject and message body are required.');
    }

    const apiKey = resendApiKey.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'RESEND_API_KEY is not configured.');
    }

    const fromEmail = process.env.RESEND_MARKETING_FROM_EMAIL || DEFAULT_MARKETING_FROM_EMAIL;

    try {
      if (audience === 'test') {
        const testUid = request.auth.uid || 'admin-test';
        const unsubToken = createUnsubscribeToken(testUid, apiKey);
        const unsubscribeUrl = `${APP_BASE_URL}/?unsubscribe=1&uid=${encodeURIComponent(testUid)}&token=${encodeURIComponent(unsubToken)}`;
        const emailPayload = buildBulkEmailPayload({
          to: adminEmail,
          subject: `[TEST] ${cleanSubject}`,
          body: cleanBody,
          displayName: 'Admin',
          unsubscribeUrl,
          fromEmail,
        });

        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(emailPayload),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          logger.error("Resend test bulk email error:", { status: response.status, payload });
          throw new HttpsError('internal', payload?.message || `Resend failed with status ${response.status}`);
        }

        return {
          success: true,
          isTest: true,
          sentCount: 1,
          failedCount: 0,
          skippedUnsubscribed: 0,
          totalTargeted: 1,
        };
      }

      const allUsers = await getMergedAdminUsers();
      let skippedUnsubscribed = 0;
      const seenEmails = new Set();
      const recipients = [];

      for (const user of allUsers) {
        const emailLower = (user.email || '').trim().toLowerCase();
        if (!emailLower || user.isDisabled) continue;

        const planLower = (user.plan || 'free').trim().toLowerCase();
        const matchesAudience =
          audience === 'all' ||
          (audience === 'verified' && user.emailVerified === true) ||
          (audience === 'pending' && user.emailVerified === false) ||
          (audience === 'free' && planLower === 'free') ||
          (audience === 'paid' && planLower !== 'free');

        if (!matchesAudience) continue;

        if (user.marketingUnsubscribed) {
          skippedUnsubscribed += 1;
          continue;
        }

        if (seenEmails.has(emailLower)) continue;
        seenEmails.add(emailLower);
        recipients.push(user);
      }

      if (recipients.length === 0) {
        return {
          success: true,
          isTest: false,
          sentCount: 0,
          failedCount: 0,
          skippedUnsubscribed,
          totalTargeted: 0,
        };
      }

      let sentCount = 0;
      let failedCount = 0;
      const batchErrors = [];
      const BATCH_SIZE = 100; // Resend Batch API max per request

      for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
        const chunk = recipients.slice(i, i + BATCH_SIZE);
        const batchPayloads = chunk.map((recipient) => {
          const unsubToken = createUnsubscribeToken(recipient.uid, apiKey);
          const unsubscribeUrl = `${APP_BASE_URL}/?unsubscribe=1&uid=${encodeURIComponent(recipient.uid)}&token=${encodeURIComponent(unsubToken)}`;
          return buildBulkEmailPayload({
            to: recipient.email,
            subject: cleanSubject,
            body: cleanBody,
            displayName: recipient.name || recipient.email.split('@')[0],
            unsubscribeUrl,
            fromEmail,
          });
        });

        const response = await fetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(batchPayloads),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          failedCount += chunk.length;
          const errMsg = payload?.message || `Resend batch failed with status ${response.status}`;
          batchErrors.push(errMsg);
          logger.error("Resend batch email error:", { batchStart: i, status: response.status, payload });
          // Stop if quota/rate limit or domain verification error occurs
          if (response.status === 403 || response.status === 422 || response.status === 429) {
            const remaining = recipients.length - (i + chunk.length);
            if (remaining > 0) failedCount += remaining;
            break;
          }
        } else {
          sentCount += chunk.length;
        }
      }

      await admin.firestore().collection('admin_email_broadcasts').add({
        subject: cleanSubject,
        audience,
        sentCount,
        failedCount,
        skippedUnsubscribed,
        totalTargeted: recipients.length,
        sentBy: adminEmail,
        sentAt: admin.firestore.FieldValue.serverTimestamp(),
        ...(batchErrors.length > 0 ? { errors: batchErrors } : {}),
      });

      logger.info('Admin bulk email broadcast completed', {
        audience,
        sentCount,
        failedCount,
        skippedUnsubscribed,
        sentBy: adminEmail,
      });

      return {
        success: failedCount === 0,
        isTest: false,
        sentCount,
        failedCount,
        skippedUnsubscribed,
        totalTargeted: recipients.length,
        errorDetails: batchErrors.length > 0 ? batchErrors[0] : undefined,
      };
    } catch (error) {
      if (error instanceof HttpsError) {
        throw error;
      }
      logger.error('Error in adminSendBulkEmail:', error);
      throw new HttpsError('internal', error.message || 'Unable to send bulk email.');
    }
  }
);

exports.unsubscribeMarketingEmail = onCall(
  { secrets: [resendApiKey] },
  async (request) => {
    const { uid, token } = request.data || {};
    if (!uid || !token) {
      throw new HttpsError('invalid-argument', 'Missing unsubscribe parameters.');
    }

    const apiKey = resendApiKey.value();
    if (!apiKey || !verifyUnsubscribeToken(String(uid), String(token), apiKey)) {
      throw new HttpsError('permission-denied', 'Invalid or expired unsubscribe link.');
    }

    try {
      await admin.firestore().collection('users').doc(String(uid)).set(
        {
          marketingUnsubscribed: true,
          unsubscribedAt: Date.now(),
        },
        { merge: true }
      );

      logger.info('User unsubscribed from marketing emails', { uid: String(uid) });
      return { success: true };
    } catch (error) {
      logger.error('Error in unsubscribeMarketingEmail:', error);
      throw new HttpsError('internal', 'Unable to process unsubscribe request.');
    }
  }
);

const functions = require("firebase-functions/v1");

const CREDIT_MAP = {
  // Subscriptions
  'price_1T1OzEIY2wu1OpEHADGXvsXV': { credits: 20, plan: 'Basic' },
  'price_1T1OzVIY2wu1OpEHvMGvtAmL': { credits: 45, plan: 'Standard' },
  'price_1T1OzcIY2wu1OpEHcjoWtrdt': { credits: 100, plan: 'Premium' },
  // Payments (Top-up)
  'price_1T2dYXIY2wu1OpEHx43rE2WD': { credits: 25, plan: 'Pay as You Go' },
  'price_1T2dYdIY2wu1OpEHxhSwJWYO': { credits: 50, plan: 'Pay as You Go' },
  'price_1T2dYiIY2wu1OpEHxCsp12Cx': { credits: 100, plan: 'Pay as You Go' }
};

const handleStripeSync = async (change, type, context) => {
  const logger = require("firebase-functions/logger");
  logger.info("STRIPE SYNC FUNCTION FIRED", { type, params: context.params });

  const afterData = change.after ? change.after.data() : null;
  if (!afterData) {
    logger.info("Event data is deleted or null, skipping.");
    return; // Deleted
  }

  const { uid, docId } = context.params;
  logger.info(`Processing ${type} for user: ${uid}, docId: ${docId}, status: ${afterData.status}`);

  // Check if conditions met
  if (type === 'subscriptions') {
    if (afterData.status !== 'active' && afterData.status !== 'trialing') {
      logger.info(`Status ${afterData.status} not active/trialing, skipping.`);
      return;
    }
  } else {
    if (afterData.status !== 'succeeded') {
      logger.info(`Status ${afterData.status} not succeeded, skipping.`);
      return;
    }
  }

  // Determine priceId
  let priceId = "";
  if (type === 'subscriptions') {
    priceId = afterData.items?.[0]?.price?.id || afterData.price?.id;
  } else {
    let firstPrice = afterData.prices?.[0];
    priceId = afterData.items?.[0]?.price?.id || (typeof firstPrice === 'string' ? firstPrice : firstPrice?.id);
    
    const amount = afterData.amount || afterData.amount_received;
    if (!priceId && amount) {
      if (amount === 3999) priceId = 'price_1T2dYXIY2wu1OpEHx43rE2WD';
      else if (amount === 6999) priceId = 'price_1T2dYdIY2wu1OpEHxhSwJWYO';
      else if (amount === 11999) priceId = 'price_1T2dYiIY2wu1OpEHxCsp12Cx';
      // Subscriptions
      else if (amount === 2999) priceId = 'price_1T1OzEIY2wu1OpEHADGXvsXV';
      else if (amount === 4999) priceId = 'price_1T1OzVIY2wu1OpEHvMGvtAmL';
      else if (amount === 9999) priceId = 'price_1T1OzcIY2wu1OpEHcjoWtrdt';
    }
  }

  logger.info(`Determined priceId: ${priceId}`);

  if (!priceId || !CREDIT_MAP[priceId]) {
    logger.error(`No matching priceId found in map for ${priceId}`);
    return;
  }

  const award = CREDIT_MAP[priceId];
  const userSyncRef = admin.firestore().collection('users').doc(uid).collection(type === 'subscriptions' ? 'subscriptions' : 'payment').doc(docId);

  try {
    logger.info(`Starting transaction for ${award.credits} credits to ${uid}`);
    let processed = false;
    await admin.firestore().runTransaction(async (transaction) => {
      const syncDoc = await transaction.get(userSyncRef);
      if (syncDoc.exists) {
        logger.info(`Sync doc already exists, already processed. Skipping.`);
        return; // Already processed
      }

      const userRef = admin.firestore().collection('users').doc(uid);
      const userSnap = await transaction.get(userRef);
      if (!userSnap.exists) {
        logger.error(`User document does not exist for uid ${uid}`);
        return;
      }

      const currentData = userSnap.data();
      const newCredits = (currentData.credits || 0) + award.credits;
      const updates = { credits: newCredits };
      
      if (award.plan) updates.plan = award.plan;

      transaction.update(userRef, updates);
      // Mark as synced immediately
      transaction.set(userSyncRef, {
        syncedAt: admin.firestore.FieldValue.serverTimestamp(),
        awardedCredits: award.credits,
        priceId
      });
      processed = true;
      logger.info(`Transaction writes queued successfully`);
    });
    if (processed) {
      await heycatchAnalytics.setIdentity(uid, { plan: award.plan });
      await heycatchAnalytics.trackEvent(
        type === 'subscriptions' ? 'subscription_started' : 'credits_purchased',
        { plan: award.plan, credits: award.credits, price_id: priceId },
        { userId: uid }
      );
      logger.info(`Successfully credited ${award.credits} credits to ${uid} for ${type} ${docId}`);
    }
  } catch (err) {
    logger.error(`Error in handleStripeSync for ${uid} / ${docId}:`, err);
  }
};

exports.onStripeSubscriptionWrittenV1 = functions.firestore.document("customers/{uid}/subscriptions/{docId}").onWrite((change, context) => {
  return handleStripeSync(change, 'subscriptions', context);
});

exports.onStripePaymentWrittenV1 = functions.firestore.document("customers/{uid}/payments/{docId}").onWrite((change, context) => {
  return handleStripeSync(change, 'payments', context);
});
