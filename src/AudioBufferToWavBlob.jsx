// ====== 工具：AudioBuffer -> WAV(PCM16 mono) ====== // helpers: AudioBuffer -> WAV(PCM16 mono)
export default function audioBufferToWavBlob(buffer) {
  const numChannels = 1; // already mono from OfflineAudioContext
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLen = samples.length;

  const headerSize = 44;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;

  const view = new DataView(new ArrayBuffer(headerSize + dataLen * bytesPerSample));

  function writeStr(off, s) {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  }

  let off = 0;
  writeStr(off, 'RIFF'); off += 4;
  view.setUint32(off, 36 + dataLen * bytesPerSample, true); off += 4;
  writeStr(off, 'WAVE'); off += 4;
  writeStr(off, 'fmt '); off += 4;
  view.setUint32(off, 16, true); off += 4;      // Subchunk1Size
  view.setUint16(off, 1, true); off += 2;       // PCM
  view.setUint16(off, numChannels, true); off += 2;
  view.setUint32(off, sampleRate, true); off += 4;
  view.setUint32(off, byteRate, true); off += 4;
  view.setUint16(off, blockAlign, true); off += 2;
  view.setUint16(off, 16, true); off += 2;      // bitsPerSample
  writeStr(off, 'data'); off += 4;
  view.setUint32(off, dataLen * bytesPerSample, true); off += 4;

  for (let i = 0; i < dataLen; i++, off += 2) {
    let s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}