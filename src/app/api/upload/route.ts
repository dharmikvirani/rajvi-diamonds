import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminSession } from '@/lib/auth';
import { isSameOrigin } from '@/lib/request-security';
import { getCloudinaryConfig, isCloudinaryConfigured } from '@/lib/cloudinary';
import { stripCloudinaryVideoAudio } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function signCloudinaryFolder(folder: string, apiSecret: string) {
  const timestamp = Math.round(Date.now() / 1000).toString();
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(paramsToSign + apiSecret)
    .digest('hex');
  return { timestamp, signature };
}

function resolveUploadTarget(kind: string | null) {
  if (kind === 'spin360') {
    return { resourceType: 'video' as const, folder: 'rajvi-diamonds/360' };
  }
  if (kind === 'video') {
    return { resourceType: 'video' as const, folder: 'rajvi-diamonds/videos' };
  }
  return { resourceType: 'image' as const, folder: 'rajvi-diamonds' };
}

/**
 * Generates a short-lived signed Cloudinary upload payload so large diamond videos
 * and 360° spins can upload directly from the admin browser without hitting serverless body limits.
 */
export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin' }, { status: 403 });
  }

  try {
    const session = await getAdminSession();
    if (!session.isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized access' }, { status: 401 });
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cloudinary credentials are not properly configured. Check your environment variables.',
        },
        { status: 500 }
      );
    }

    const mediaKind = request.nextUrl.searchParams.get('mediaKind') || request.nextUrl.searchParams.get('resourceType');
    const { resourceType, folder } = resolveUploadTarget(mediaKind);
    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const { timestamp, signature } = signCloudinaryFolder(folder, apiSecret);

    return NextResponse.json({
      success: true,
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder,
      resourceType,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Cloudinary sign error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to prepare upload signature' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin' }, { status: 403 });
  }

  try {
    // 1. Verify admin session
    const session = await getAdminSession();
    if (!session.isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized access' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const directUrl = formData.get('imageUrl') as string | null;
    const requestedKind = formData.get('mediaKind') as string | null;

    if (directUrl && directUrl.trim()) {
      return NextResponse.json({
        success: true,
        imageUrl: directUrl.trim(),
        publicId: null,
      });
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    // 2. Validate file type & size (15MB images, 50MB server-proxied videos)
    if (!isImage && !isVideo) {
      return NextResponse.json({ success: false, error: 'Only image or video files are allowed' }, { status: 400 });
    }
    const maxBytes = isVideo ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { success: false, error: isVideo ? 'Video exceeds 50MB upload limit' : 'Image exceeds 15MB size limit' },
        { status: 400 }
      );
    }

    // 3. Upload to Cloudinary
    if (isCloudinaryConfigured()) {
      const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
      const buffer = Buffer.from(await file.arrayBuffer());
      const { resourceType, folder } = isVideo
        ? resolveUploadTarget(requestedKind === 'spin360' ? 'spin360' : 'video')
        : resolveUploadTarget('image');
      const { timestamp, signature } = signCloudinaryFolder(folder, apiSecret);

      const cFormData = new FormData();
      cFormData.append('file', new Blob([buffer], { type: file.type }), file.name || (isVideo ? 'diamond.mp4' : 'diamond.jpg'));
      cFormData.append('folder', folder);
      cFormData.append('api_key', apiKey);
      cFormData.append('timestamp', timestamp);
      cFormData.append('signature', signature);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
      const uploadRes = await fetch(uploadUrl, {
        method: 'POST',
        body: cFormData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || uploadData.error) {
        const errorMsg = uploadData.error?.message || 'Cloudinary upload failed';
        console.error('Cloudinary API error:', errorMsg);
        return NextResponse.json({ success: false, error: `Cloudinary error: ${errorMsg}` }, { status: 400 });
      }

      if (uploadData.secure_url) {
        const finalUrl = isVideo ? stripCloudinaryVideoAudio(uploadData.secure_url) : uploadData.secure_url;
        return NextResponse.json({
          success: true,
          imageUrl: finalUrl,
          videoUrl: isVideo ? finalUrl : undefined,
          publicId: uploadData.public_id,
          resourceType,
        });
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Cloudinary credentials are not properly configured. Check your environment variables.',
      },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Media upload error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Media upload failed' },
      { status: 500 }
    );
  }
}
