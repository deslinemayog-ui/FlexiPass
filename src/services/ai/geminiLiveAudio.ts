// Base64 lookup table for high performance binary conversions
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_LOOKUP = new Uint8Array(256);
for (let i = 0; i < B64_CHARS.length; i++) {
  B64_LOOKUP[B64_CHARS.charCodeAt(i)] = i;
}

export function base64ToUint8Array(b64: string): Uint8Array {
  let len = b64.length;
  if (b64.endsWith('==')) len -= 2;
  else if (b64.endsWith('=')) len -= 1;
  const byteLen = (len * 3) >> 2;
  const bytes = new Uint8Array(byteLen);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const enc1 = B64_LOOKUP[b64.charCodeAt(i)];
    const enc2 = B64_LOOKUP[b64.charCodeAt(i + 1)];
    const enc3 = B64_LOOKUP[b64.charCodeAt(i + 2)];
    const enc4 = B64_LOOKUP[b64.charCodeAt(i + 3)];
    bytes[p++] = (enc1 << 2) | (enc2 >> 4);
    if (p < byteLen) bytes[p++] = ((enc2 & 15) << 4) | (enc3 >> 2);
    if (p < byteLen) bytes[p++] = ((enc3 & 3) << 6) | (enc4 & 63);
  }
  return bytes;
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let base64 = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < len ? bytes[i + 1] : 0;
    const b3 = i + 2 < len ? bytes[i + 2] : 0;
    const enc1 = b1 >> 2;
    const enc2 = ((b1 & 3) << 4) | (b2 >> 4);
    const enc3 = ((b2 & 15) << 2) | (b3 >> 6);
    const enc4 = b3 & 63;
    base64 += B64_CHARS.charAt(enc1) + B64_CHARS.charAt(enc2);
    base64 += i + 1 < len ? B64_CHARS.charAt(enc3) : '=';
    base64 += i + 2 < len ? B64_CHARS.charAt(enc4) : '=';
  }
  return base64;
}

/**
 * Converts raw 24,000Hz 16-bit Mono Little-Endian PCM base64 chunks from Gemini Live API into a valid WAV base64 string
 */
export function pcmChunksToWavBase64(
  base64Chunks: string[],
  sampleRate: number = 24000,
  channels: number = 1,
  bitDepth: number = 16
): string {
  const arrays = base64Chunks.map(base64ToUint8Array);
  let totalPcmBytes = 0;
  for (const arr of arrays) {
    totalPcmBytes += arr.length;
  }

  const header = new Uint8Array(44);
  const dataView = new DataView(header.buffer);
  const byteRate = sampleRate * channels * (bitDepth / 8);
  const blockAlign = channels * (bitDepth / 8);

  // "RIFF" chunk
  header[0] = 0x52;
  header[1] = 0x49;
  header[2] = 0x46;
  header[3] = 0x46;
  dataView.setUint32(4, 36 + totalPcmBytes, true); // ChunkSize
  // "WAVE" format
  header[8] = 0x57;
  header[9] = 0x41;
  header[10] = 0x56;
  header[11] = 0x45;
  // "fmt " sub-chunk
  header[12] = 0x66;
  header[13] = 0x6d;
  header[14] = 0x74;
  header[15] = 0x20;
  dataView.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  dataView.setUint16(20, 1, true);  // AudioFormat (1 for PCM)
  dataView.setUint16(22, channels, true);
  dataView.setUint32(24, sampleRate, true);
  dataView.setUint32(28, byteRate, true);
  dataView.setUint16(32, blockAlign, true);
  dataView.setUint16(34, bitDepth, true);
  // "data" sub-chunk
  header[36] = 0x64;
  header[37] = 0x61;
  header[38] = 0x74;
  header[39] = 0x61;
  dataView.setUint32(40, totalPcmBytes, true); // Subchunk2Size

  const fullWav = new Uint8Array(44 + totalPcmBytes);
  fullWav.set(header, 0);
  let offset = 44;
  for (const arr of arrays) {
    fullWav.set(arr, offset);
    offset += arr.length;
  }

  return uint8ArrayToBase64(fullWav);
}
