import crypto from 'crypto';
import mongoose from 'mongoose';
import { Readable } from 'stream';

const isConfigured = (val) => typeof val === 'string' && val.trim().length > 0 && !val.includes('your_');

export const uploadBufferToGridFS = (bucketName, filename, buffer, contentType, metadata = {}) => {
  return new Promise((resolve, reject) => {
    const db = mongoose.connection.db;
    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName });
    const uploadStream = bucket.openUploadStream(filename, {
      contentType,
      metadata,
    });

    Readable.from(buffer)
      .pipe(uploadStream)
      .on('error', reject)
      .on('finish', () => resolve(uploadStream.id));
  });
};

const uploadToCloudinary = async ({ buffer, fileName, mimeType, userId, sportId, taskId }) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `sports_ai/${userId}/${sportId}`;
  const publicId = `${taskId}_${timestamp}`;

  const signaturePayload = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const formData = new FormData();
  formData.append('file', new Blob([buffer], { type: mimeType || 'video/mp4' }), fileName);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('public_id', publicId);
  formData.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary video upload failed');
  }

  return {
    videoUrl: data.secure_url,
    storageProvider: 'cloudinary',
    publicId: data.public_id,
  };
};

const hmac = (key, msg, encoding) => crypto.createHmac('sha256', key).update(msg).digest(encoding);

const uploadToS3 = async ({ buffer, fileName, mimeType, userId, sportId, taskId }) => {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY.trim();
  const region = process.env.AWS_REGION.trim();
  const bucket = process.env.AWS_S3_BUCKET.trim();

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `assessments/${userId}/${sportId}/${taskId}_${Date.now()}_${safeName}`;
  const host = `${bucket}.s3.${region}.amazonaws.com`;
  const endpoint = `https://${host}/${key}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = crypto.createHash('sha256').update(buffer).digest('hex');

  const canonicalHeaders =
    `content-type:${mimeType || 'video/mp4'}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'PUT',
    `/${key}`,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    crypto.createHash('sha256').update(canonicalRequest).digest('hex'),
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = hmac(kSigning, stringToSign, 'hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType || 'video/mp4',
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: authorization,
    },
    body: buffer,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AWS S3 upload failed (${res.status}): ${errText}`);
  }

  return {
    videoUrl: endpoint,
    storageProvider: 's3',
    s3Key: key,
  };
};

export const storeAssessmentVideo = async ({
  buffer,
  fileName,
  mimeType,
  userId,
  email,
  sportId,
  taskId,
  baseUrl,
}) => {
  if (
    isConfigured(process.env.CLOUDINARY_CLOUD_NAME) &&
    isConfigured(process.env.CLOUDINARY_API_KEY) &&
    isConfigured(process.env.CLOUDINARY_API_SECRET)
  ) {
    return uploadToCloudinary({ buffer, fileName, mimeType, userId, sportId, taskId });
  }

  if (
    isConfigured(process.env.AWS_ACCESS_KEY_ID) &&
    isConfigured(process.env.AWS_SECRET_ACCESS_KEY) &&
    isConfigured(process.env.AWS_REGION) &&
    isConfigured(process.env.AWS_S3_BUCKET)
  ) {
    return uploadToS3({ buffer, fileName, mimeType, userId, sportId, taskId });
  }

  const gridFsFileId = await uploadBufferToGridFS('videos', fileName, buffer, mimeType, {
    userId,
    email,
    sportId,
    taskId,
  });

  return {
    videoUrl: `${baseUrl}/api/media/video/${gridFsFileId.toString()}`,
    storageProvider: 'gridfs',
    gridFsFileId,
  };
};
