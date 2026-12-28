import '@fontsource-variable/onest';
import './styles.css';
import { previewEntry, replyLines, tashkentToday } from './lib/entry-preview';

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch (err) {
    // Xotira yopiq (maxfiy oyna) — rejim shu sahifada baribir almashdi.
    console.warn('Rejim saqlanmadi:', err);
  }
});

const form = document.querySelector<HTMLFormElement>('#demo-form');
const input = document.querySelector<HTMLInputElement>('#demo-input');
const sent = document.getElementById('demo-text');
const reply = document.getElementById('demo-reply');

function submit(text: string): void {
  if (!form || !sent || !reply || !text) return;
  const result = previewEntry(text, tashkentToday());
  sent.textContent = text;
  reply.textContent = result.ok
    ? replyLines(result, form.dataset.author ?? '').join('\n').replace(/(\d) (\d{3})/g, '$1\u00a0$2')
    : (result.reason === 'future' ? form.dataset.future : form.dataset.failed) ?? '';
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!input) return;
  submit(input.value.trim());
  input.value = '';
});
document.querySelectorAll<HTMLButtonElement>('[data-example]').forEach((button) => {
  button.addEventListener('click', () => submit(button.dataset.example ?? ''));
});
