

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

/**
 * Strips control characters, enforces length limits, and normalizes whitespace.
 * React text bindings handle HTML escaping automatically; this prevents control/null byte injection.
 */
export function sanitizePlainText(input, maxLen) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Validates portrait URLs to prevent XSS (javascript:, data:text/html) and SSRF (private network IPs).
 * Allows HTTPS URLs or safe raster image Data URLs (JPEG/PNG/WebP) generated from verified uploads.
 */
export function validatePortraitUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.length > 350_000) {
    throw new Error('Portrait URL or image payload exceeds maximum allowed size.');
  }

  // Allow safe canvas-reencoded raster data URIs only
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Portrait URL must be a valid HTTPS link.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only secure HTTPS portrait URLs are permitted.');
  }

  if (PRIVATE_IP_PATTERNS.some((rx) => rx.test(parsed.hostname))) {
    throw new Error('Private or local network portrait URLs are blocked.');
  }

  return parsed.toString();
}

export function sanitizeMemoryInput(raw, idx) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Memory at index ${idx} must be a valid object.`);
  }
  const obj = raw ;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error('Forbidden property key detected in memory payload.');
    }
  }

  const title = sanitizePlainText(obj.title, 80);
  const story = sanitizePlainText(obj.story, 480);
  if (!title || !story) {
    throw new Error(`Memory "${title || idx}" requires both a title and story.`);
  }

  return {
    id: sanitizePlainText(obj.id, 40) || `mem_${idx}_${Date.now().toString(36)}`,
    title,
    year: sanitizePlainText(obj.year, 24),
    story,
  };
}

/**
 * Strict allowlist sanitizer blocking field tampering, prototype pollution, oversized payloads, and invalid URLs.
 */
export function sanitizeFamilyTreeInput(raw) {
  if (typeof raw === 'string') {
    if (raw.length > 500_000) {
      throw new Error('Family JSON payload exceeds 500 KB limit.');
    }
    raw = JSON.parse(raw);
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Family payload must be a JSON object.');
  }

  const obj = raw ;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error('Forbidden prototype key rejected.');
    }
  }

  if (!Array.isArray(obj.members) || obj.members.length === 0) {
    throw new Error('Family JSON must contain a non-empty "members" array.');
  }
  if (obj.members.length > 150) {
    throw new Error('Family tree cannot exceed 150 members in a single payload.');
  }

  const seenIds = new Set();
  const members = obj.members.map((entry, idx) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error(`Member at index ${idx} must be an object.`);
    }
    const m = entry ;
    for (const key of Object.keys(m)) {
      if (FORBIDDEN_KEYS.has(key)) {
        throw new Error('Forbidden property key detected in member object.');
      }
    }

    const id = sanitizePlainText(m.id, 48);
    const name = sanitizePlainText(m.name, 80);
    if (!id) throw new Error(`Member at index ${idx} is missing a valid "id".`);
    if (!name) throw new Error(`Member "${id}" is missing a valid "name".`);
    if (seenIds.has(id)) throw new Error(`Duplicate member id "${id}" detected.`);
    seenIds.add(id);

    const parentIds = Array.isArray(m.parentIds)
      ? m.parentIds
          .map((p) => sanitizePlainText(p, 48))
          .filter((p) => Boolean(p) && p !== id)
          .slice(0, 4)
      : [];

    const spouseIds = Array.isArray(m.spouseIds)
      ? m.spouseIds
          .map((s) => sanitizePlainText(s, 48))
          .filter((s) => Boolean(s) && s !== id)
          .slice(0, 4)
      : [];

    const generation =
      typeof m.generation === 'number' && Number.isFinite(m.generation)
        ? Math.max(0, Math.min(12, Math.round(m.generation)))
        : 0;

    const photoUrl = validatePortraitUrl(m.photoUrl);

    const memories = Array.isArray(m.memories)
      ? m.memories.slice(0, 12).map((mem, mIdx) => sanitizeMemoryInput(mem, mIdx))
      : undefined;

    return {
      id,
      name,
      years: sanitizePlainText(m.years, 32),
      photoUrl,
      parentIds,
      spouseIds,
      generation,
      role: sanitizePlainText(m.role, 64) || undefined,
      location: sanitizePlainText(m.location, 80) || undefined,
      bio: sanitizePlainText(m.bio, 360) || undefined,
      memories: memories && memories.length > 0 ? memories : undefined,
    };
  });

  const requestedRoot = sanitizePlainText(obj.rootId, 48);
  const rootId = seenIds.has(requestedRoot) ? requestedRoot : members[0].id;
  const treeTitle = sanitizePlainText(obj.treeTitle, 80) || 'Clan1 Living Family Tree';

  return {
    treeTitle,
    rootId,
    members,
  };
}

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Restricts file uploads to verified raster images (JPEG/PNG/WebP <= 2 MB)
 * and re-encodes to a clean 256x256 JPEG/WebP Data URL, stripping all EXIF metadata.
 */
export async function processRestrictedPortraitUpload(file) {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP portrait images are permitted.');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Portrait image must be under 2 MB.');
  }

  // Verify magic bytes header
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  const isWebp =
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error('File signature does not match a valid JPEG, PNG, or WebP image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    const scale = Math.max(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
