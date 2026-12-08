const tabs = [...document.querySelectorAll('[role="tab"]')];

function activate(tab) {
  for (const item of tabs) {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => activate(tab));
  tab.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(tab);
    let next;
    if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      next.focus();
      activate(next);
    }
  });
}

const add = document.querySelector('.add');
add?.addEventListener('click', () => {
  add.classList.remove('is-added');
  void add.offsetWidth;
  add.classList.add('is-added');
  add.textContent = 'Added to basket';
  window.setTimeout(() => {
    add.classList.remove('is-added');
    add.textContent = 'Add to basket';
  }, 1600);
});
