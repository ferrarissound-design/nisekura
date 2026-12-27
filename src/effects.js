'use strict';
function playEffect(kind, tone, noise) {
  switch (kind) {
    case 'caveDrip':
      // One falling drop and two progressively quieter wall reflections.
      for (const [delay, gain] of [[0, .11], [.14, .044], [.31, .018]]) {
        tone('sine', 740, 1470, .075, gain, delay);
        noise(.052, gain, 'bandpass', 1950, delay);
      }
      break;
    case 'undergroundWater':
      noise(.46, .09, 'bandpass', 840);
      noise(.45, .07, 'bandpass', 620, .24);
      noise(.49, .035, 'bandpass', 720, .58);
      break;
    case 'cavernAir':
      noise(.48, .055, 'lowpass', 340);
      noise(.47, .035, 'lowpass', 230, .36);
      break;
    case 'whistle':
      tone('sine', 420, 1260, 0.58, 0.085);
      break;
    case 'bloom':
      noise(0.42, 0.6, 'lowpass', 650);
      tone('triangle', 128, 38, 0.48, 0.32);
      break;
    case 'thunder':
      noise(0.48, 0.68, 'lowpass', 280, 0.25);
      tone('triangle', 92, 31, 1.7, 0.24, 0.32);
      noise(0.49, 0.48, 'lowpass', 180, 0.62);
      break;
    case 'swing':
      noise(0.13, 0.3, 'bandpass', 1500);
      break;
    case 'hit':
      tone('square', 240, 80, 0.12, 0.3);
      noise(0.09, 0.45, 'lowpass', 1100);
      break;
    case 'hurt':
      tone('sawtooth', 320, 110, 0.25, 0.35);
      noise(0.1, 0.3, 'lowpass', 700);
      break;
    case 'defeat':
      [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.18, 0.22, i * 0.07));
      noise(0.3, 0.2, 'lowpass', 500);
      break;
    case 'eat':
      for (let i = 0; i < 3; i++) noise(0.07, 0.35, 'bandpass', 800, i * 0.13);
      tone('sine', 660, 990, 0.25, 0.15, 0.42);
      break;
    case 'craft':
      tone('triangle', 600, 900, 0.1, 0.2);
      tone('triangle', 900, 1300, 0.12, 0.18, 0.09);
      break;
    case 'draw':
      tone('triangle', 180, 420, 0.5, 0.08);
      break;
    case 'shoot':
      tone('triangle', 700, 180, 0.16, 0.25);
      noise(0.1, 0.2, 'highpass', 2500);
      break;
    case 'thunk':
      noise(0.05, 0.3, 'lowpass', 700);
      break;
    case 'dig':
      noise(0.05, 0.22, 'bandpass', 700 + Math.random() * 500);
      break;
    case 'clank':
      tone('square', 300, 260, 0.08, 0.12);
      noise(0.05, 0.2, 'highpass', 2400);
      break;
    case 'ore':
      noise(0.06, 0.3, 'lowpass', 900);
      tone('triangle', 880, 1320, 0.12, 0.16, 0.04);
      break;
    case 'first':
      [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.2, 0.2, i * 0.08));
      tone('sine', 1568, 1568, 0.35, 0.12, 0.34);
      break;
    case 'rare':
      [784, 988, 1175, 1568, 1976].forEach((f, i) => tone('sine', f, f * 1.005, 0.22, 0.18, i * 0.07));
      noise(0.4, 0.08, 'highpass', 5000, 0.1);
      break;
    case 'chest':
      noise(0.25, 0.25, 'lowpass', 420);
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, 0.18, 0.16, 0.12 + i * 0.06));
      break;
    case 'hatch':
      for (let i = 0; i < 4; i++) noise(0.06, 0.4, 'bandpass', 1800 + i * 300, i * 0.12);
      [659, 784, 988, 1319, 1568].forEach((f, i) =>
        tone('sine', f, f * 1.004, 0.3, 0.16, 0.55 + i * 0.09),
      );
      break;
    case 'pet':
      tone('sine', 880, 1320, 0.16, 0.12);
      tone('sine', 1320, 1760, 0.18, 0.1, 0.12);
      break;
    case 'flap':
      noise(0.35, 0.35, 'lowpass', 380);
      noise(0.3, 0.25, 'lowpass', 420, 0.32);
      break;
    case 'breath':
      noise(0.6, 0.3, 'bandpass', 2600);
      tone('sine', 1700, 900, 0.5, 0.06);
      break;
    case 'door':
      tone('triangle', 190, 240, 0.28, 0.08);
      noise(0.06, 0.25, 'lowpass', 600, 0.02);
      break;
    case 'doorShut':
      noise(0.08, 0.45, 'lowpass', 380);
      tone('square', 120, 80, 0.1, 0.12);
      break;
    case 'down':
      tone('triangle', 392, 196, 0.6, 0.3);
      tone('triangle', 294, 147, 0.8, 0.25, 0.3);
      break;
    case 'revive':
      [392, 523, 659, 784].forEach((f, i) => tone('sine', f, f, 0.25, 0.2, i * 0.09));
      break;
  }
}
