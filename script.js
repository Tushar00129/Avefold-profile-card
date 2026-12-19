// Use the saved theme when available, otherwise follow the device preference.
const themeButton = document.getElementById('theme-toggle');
const themeIcon = themeButton.querySelector('.theme-icon');
const root = document.documentElement;
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function readTheme() {
  try {
    return localStorage.getItem('profile-theme');
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(isDark));
  themeIcon.textContent = isDark ? '☀' : '☾';
}

const savedTheme = readTheme();
applyTheme(savedTheme === 'dark' || savedTheme === 'light'
  ? savedTheme
  : systemTheme.matches ? 'dark' : 'light');

themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  try {
    localStorage.setItem('profile-theme', nextTheme);
  } catch {
    // The toggle still works when storage is unavailable.
  }
});

// Try the modern clipboard API first, then a fallback for local files.
const copyButton = document.getElementById('copy-email');
const feedback = document.getElementById('copy-feedback');
const email = 'vermatushar20mar@gmail.com';
let feedbackTimer;

function copyWithFallback(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    copyButton.focus();
  }
}

copyButton.addEventListener('click', async () => {
  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(email);
      copied = true;
    }
  } catch {
    // Try the fallback if clipboard access is denied.
  }
  if (!copied) {
    try {
      copied = copyWithFallback(email);
    } catch {
      copied = false;
    }
  }
  feedback.textContent = copied
    ? 'Email copied to clipboard.'
    : 'Could not copy automatically. Please select the email address above.';
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 5000);
});
