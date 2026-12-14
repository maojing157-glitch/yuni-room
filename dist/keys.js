let context;
export function playNote(index) {
  if(!Number.isInteger(index)||index<0||index>87) return;
  const hz = 27.5 * 2 ** (index / 12);
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});
  const t = context.currentTime,
    decay = 2.25 - index * 0.019;
  for (const [harmonic, gain] of [
    [1, 0.103],
    [2.001, 0.039],
    [3.005, 0.024],
    [4.014, 0.009],
    [6.034, 0.003],
  ]) {
    if (hz * harmonic > 11500) continue;
    const osc = context.createOscillator(),
      env = context.createGain();
    osc.frequency.value = hz * harmonic;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    env.gain.exponentialRampToValueAtTime(gain * 0.32, t + 0.1);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14 + decay / Math.sqrt(harmonic));
    osc.connect(env).connect(context.destination);
    osc.start(t);
    osc.stop(t + 0.2 + decay);
  }
}
