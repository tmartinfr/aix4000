// Read the note and tempo events in the bundled Standard MIDI File. Browsers do
// not play .mid files directly, so MidiMusic schedules these notes in Web Audio.
export function parseMidi(buffer) {
  const view = new DataView(buffer);
  let offset = 0;
  const byte = () => view.getUint8(offset++);
  const word = () => { const value = view.getUint16(offset); offset += 2; return value; };
  const dword = () => { const value = view.getUint32(offset); offset += 4; return value; };
  const chunk = () => String.fromCharCode(byte(), byte(), byte(), byte());
  const variable = () => { let value = 0, part; do { part = byte(); value = (value << 7) | (part & 127); } while (part & 128); return value; };
  if (chunk() !== 'MThd') throw new Error('Invalid MIDI header');
  const headerLength = dword();
  const headerEnd = offset + headerLength;
  word(); // File format.
  const trackCount = word();
  const ticksPerBeat = word();
  if (!ticksPerBeat || ticksPerBeat & 0x8000) throw new Error('Unsupported MIDI time division');
  offset = headerEnd;

  const notes = [], tempos = [{ tick: 0, micros: 500000 }];
  let endTick = 0;
  for (let track = 0; track < trackCount; track++) {
    if (chunk() !== 'MTrk') throw new Error('Invalid MIDI track');
    const trackLength = dword();
    const trackEnd = offset + trackLength;
    let tick = 0, status = 0;
    const active = new Map();
    while (offset < trackEnd) {
      tick += variable();
      let event = byte();
      if (event < 0x80) offset--;
      else status = event;
      event = status;
      if (event === 0xff) {
        const type = byte(), length = variable(), dataStart = offset;
        if (type === 0x51 && length === 3) tempos.push({ tick, micros: (byte() << 16) | (byte() << 8) | byte() });
        offset = dataStart + length;
      } else if (event === 0xf0 || event === 0xf7) {
        offset += variable();
      } else {
        const kind = event & 0xf0;
        const pitch = byte();
        const value = kind === 0xc0 || kind === 0xd0 ? 0 : byte();
        if (kind === 0x90 && value > 0) {
          const key = `${event & 15}:${pitch}`;
          if (!active.has(key)) active.set(key, []);
          active.get(key).push({ tick, pitch, velocity: value / 127, track });
        } else if (kind === 0x80 || (kind === 0x90 && value === 0)) {
          const key = `${event & 15}:${pitch}`;
          const note = active.get(key)?.shift();
          if (note) notes.push({ ...note, endTick: tick });
        }
      }
    }
    endTick = Math.max(endTick, tick);
    offset = trackEnd;
  }

  tempos.sort((a, b) => a.tick - b.tick);
  const secondsAt = tick => {
    let seconds = 0, previous = 0, micros = 500000;
    for (const tempo of tempos) {
      if (tempo.tick > tick) break;
      seconds += (tempo.tick - previous) * micros / ticksPerBeat / 1e6;
      previous = tempo.tick;
      micros = tempo.micros;
    }
    return seconds + (tick - previous) * micros / ticksPerBeat / 1e6;
  };
  return {
    notes: notes.map(note => ({ pitch: note.pitch, start: secondsAt(note.tick), duration: Math.max(.04, secondsAt(note.endTick) - secondsAt(note.tick)), velocity: note.velocity, track: note.track })).sort((a, b) => a.start - b.start),
    duration: secondsAt(endTick),
  };
}
