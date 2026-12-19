export function startEncore() {
  const audio = new AudioContext();
  const master = audio.createGain();
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.connect(master);
  master.connect(audio.destination);
  master.gain.value = 0.24;
  const delay = audio.createDelay();
  delay.delayTime.value = 0.435;
  const echo = audio.createGain();
  echo.gain.value = 0.24;
  delay.connect(echo);
  echo.connect(delay);
  echo.connect(filter);
  let beat = 0,
    next = audio.currentTime + 0.04;
  const chords = [
    [50, 57, 61, 66],
    [47, 54, 57, 62],
    [43, 50, 57, 59],
    [45, 52, 59, 62],
  ];
  const melody = [
    78, 81, 85, 81, 76, 78, 73, 74, 78, 74, 69, 73, 76, 81, 80, 76,
  ];
  function note(
    pitch: number,
    start: number,
    length: number,
    volume: number,
    pad = false,
  ) {
    const source = audio.createOscillator();
    const envelope = audio.createGain();
    source.type = pad ? "triangle" : "sine";
    source.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(
      volume,
      start + (pad ? 0.45 : 0.014),
    );
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(envelope);
    envelope.connect(filter);
    if (!pad) envelope.connect(delay);
    source.start(start);
    source.stop(start + length + 0.01);
  }
  function schedule() {
    if (audio.state === "closed") return;
    if (next < audio.currentTime) next = audio.currentTime + 0.03;
    while (next < audio.currentTime + 0.16) {
      const chord = chords[Math.floor(beat / 8) % 4];
      if (beat % 8 === 0)
        for (const pitch of chord) note(pitch, next, 4.4, 0.15, true);
      if (beat % 2 === 0) {
        note(melody[(beat / 2) % 16], next, 1.35, 0.25);
        note(chord[0] - 12, next, 1, 0.34);
      }
      if (beat % 4 === 0) {
        const drum = audio.createOscillator(),
          gain = audio.createGain();
        drum.frequency.setValueAtTime(130, next);
        drum.frequency.exponentialRampToValueAtTime(47, next + 0.13);
        gain.gain.setValueAtTime(0.56, next);
        gain.gain.exponentialRampToValueAtTime(0.001, next + 0.37);
        drum.connect(gain);
        gain.connect(filter);
        drum.start(next);
        drum.stop(next + 0.4);
      }
      beat++;
      next += 0.29;
    }
  }
  void audio.resume();
  schedule();
  const timer = window.setInterval(schedule, 65);
  return {
    move(fraction: number) {
      filter.frequency.setTargetAtTime(
        420 + 4800 * fraction * fraction,
        audio.currentTime,
        0.19,
      );
    },
    stop() {
      clearInterval(timer);
      master.gain.setTargetAtTime(0, audio.currentTime, 0.03);
      window.setTimeout(() => void audio.close(), 180);
    },
  };
}
