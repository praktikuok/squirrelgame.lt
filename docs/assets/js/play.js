document.addEventListener('DOMContentLoaded', () => {
  const launch = document.getElementById('play-launch');
  const launchTime = Date.parse(launch.dateTime);
  const countdown = document.getElementById('play-countdown');
  const launchPassed = document.getElementById('play-launch-passed');
  const countdownUnits = countdown.querySelectorAll('[data-countdown-unit]');
  let countdownInterval;

  const updateCountdown = () => {
    const remainingSeconds = Math.ceil((launchTime - Date.now()) / 1000);
    if (remainingSeconds <= 0) {
      clearInterval(countdownInterval);
      countdown.hidden = true;
      launchPassed.hidden = false;
      document.getElementById('play-launch-announcement').hidden = true;
      return;
    }

    const values = {
      days: Math.floor(remainingSeconds / 86400),
      hours: Math.floor(remainingSeconds / 3600) % 24,
      minutes: Math.floor(remainingSeconds / 60) % 60,
      seconds: remainingSeconds % 60
    };

    countdownUnits.forEach((unit) => {
      unit.textContent = String(values[unit.dataset.countdownUnit]).padStart(2, '0');
    });
    countdown.hidden = false;
  };

  countdownInterval = setInterval(updateCountdown, 1000);
  updateCountdown();

  const form = document.getElementById('play-waitlist-form');
  const emailInput = document.getElementById('play-email');
  const submitButton = form.querySelector('button');
  const status = document.getElementById('play-waitlist-status');
  const submitLabel = submitButton.textContent.trim();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    submitButton.disabled = true;
    emailInput.readOnly = true;
    submitButton.textContent = 'Registruojama…';
    status.textContent = '';

    try {
      await window.sgSaveDiscountEmail(emailInput.value, {
        source: 'play-waitlist',
        context: 'game-launch'
      });
      form.hidden = true;
      status.textContent = 'Ačiū! Esi laukiančiųjų sąraše. Apie startą pranešime el. paštu.';
    } catch (error) {
      status.textContent = 'Nepavyko prisijungti prie sąrašo. Bandyk dar kartą.';
      status.classList.add('mt-3');
      submitButton.disabled = false;
      emailInput.readOnly = false;
      submitButton.textContent = submitLabel;
    }
  });

  submitButton.disabled = false;
});
