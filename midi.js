'use strict';

function playHeldKey(entry, velocity, active) {
  withSound((time, out) => {
    if (!active()) return;
    const { gain, stop } = makeVoice(entry.note, time, out);
    const peak = .023 + .11 * velocity / 127;
    gain.exponentialRampToValueAtTime(peak, time + .012);
    gain.exponentialRampToValueAtTime(peak * .35, time + .42);
    gain.exponentialRampToValueAtTime(.0001, time + 12);
    stop(time + 12.1);
    entry.stop = () => {
      const end = Math.max(audio.currentTime, time + .035);
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(end);
      else gain.cancelScheduledValues(end);
      gain.setTargetAtTime(.0001, end, .05);
      stop(end + .3);
    };
  }, false);
}

function setupMidi(onDown, onUp, onConnect = () => {}, onPedal = () => {}) {
  const midiPorts = new Map();
  let midiAccess;

  function releaseMidiNote(held, id) {
    const entry = held.get(id);
    if (!entry) return;
    held.delete(id);
    entry.stop?.();
    onUp(entry.note, entry);
  }

  function handleMidi(event, held) {
    const [status, note, velocity] = event.data;
    const channel = status & 15;
    const command = status & 240;
    const id = channel * 128 + note;
    if (command === 176 && note === 64) {
      onPedal(velocity >= 64);
      return;
    }
    if (command === 128 || (command === 144 && velocity === 0)) {
      releaseMidiNote(held, id);
      return;
    }
    if (command === 176 && [120, 123].includes(note)) {
      for (const id of held.keys()) {
        if (Math.floor(id / 128) === channel) releaseMidiNote(held, id);
      }
      return;
    }
    if (command !== 144 || note === undefined || velocity === undefined) return;
    releaseMidiNote(held, id);
    const entry = { note };
    held.set(id, entry);
    onDown(note, velocity, entry);
    if (!byId('midi-sound').checked) return;
    playHeldKey(entry, velocity, () => held.get(id) === entry && byId('midi-sound').checked);
  }

  function removeMidiPort(id, close) {
    const { port, held } = midiPorts.get(id);
    midiPorts.delete(id);
    port.onmidimessage = null;
    for (const noteId of held.keys()) releaseMidiNote(held, noteId);
    if (close) port.close().catch(() => {});
  }

  function refreshMidiPorts() {
    const inputs = [...midiAccess.inputs.values()].filter((port) => port.state === 'connected');
    for (const [id, { port }] of midiPorts) {
      if (!inputs.includes(port)) removeMidiPort(id, false);
    }
    for (const port of inputs) {
      if (midiPorts.has(port.id)) continue;
      const held = new Map();
      midiPorts.set(port.id, { port, held });
      port.onmidimessage = (event) => handleMidi(event, held);
    }
    byId('midi-status').textContent = inputs.length
      ? 'MIDI · ' + inputs.map((port) => port.name || 'клавиатура').join(', ')
      : 'MIDI включён. Подключи клавиатуру, чтобы начать.';
  }

  const midiButton = byId('midi-connect');
  if (!navigator.requestMIDIAccess) {
    midiButton.disabled = true;
    byId('midi-status').textContent = 'MIDI недоступен в этом окне. Открой страницу в Chrome или Edge.';
  }
  midiButton.addEventListener('click', async () => {
    if (midiAccess) {
      midiAccess.onstatechange = null;
      for (const id of midiPorts.keys()) removeMidiPort(id, true);
      midiAccess = null;
      midiButton.textContent = 'Подключить MIDI';
      byId('midi-status').textContent = 'MIDI отключён.';
      return;
    }
    midiButton.disabled = true;
    byId('midi-status').textContent = 'Ожидаю разрешение MIDI в браузере.';
    if (byId('midi-sound').checked) withSound(() => {}, false);
    try {
      midiAccess = await navigator.requestMIDIAccess({ sysex: false });
      midiAccess.onstatechange = refreshMidiPorts;
      midiButton.textContent = 'Отключить MIDI';
      onConnect();
      refreshMidiPorts();
    } catch (error) {
      byId('midi-status').textContent = ['NotAllowedError', 'SecurityError'].includes(error.name)
        ? 'Браузер не дал доступ к MIDI. Проверь разрешения этой страницы.'
        : 'Не удалось открыть MIDI. Переподключи клавиатуру и попробуй снова.';
    } finally {
      midiButton.disabled = false;
    }
  });
  byId('midi-sound').addEventListener('change', (event) => {
    if (event.target.checked) {
      withSound(() => {}, false);
      return;
    }
    for (const { held } of midiPorts.values()) {
      for (const entry of held.values()) {
        entry.stop?.();
        entry.stop = null;
      }
    }
  });
}
