'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const nav = $('#links');
const menu = $('.menu');
const zoom = $('#zoom');
const book = $('.book');
const front = $('.paper');
const stand = $('.stand');
const people = {
  manager: {
    graphic: 'lampa', background: 'lilac',
    text: 'Άλλη μια λάμπα κάηκε στο κλιμακοστάσιο. Ο διαχειριστής βιδώνει μια καινούργια κι ο κόσμος παίρνει μια μικρή αναβολή.'
  },
  myrsini: {"graphic":"lampa","background":"mint","text":"Διδάσκει το θάρρος σε μέγεθος κουνουπιού."},
  bzz: {"graphic":"lampa","background":"sky","text":"Έχει επινοήσει έναν ήχο για να μικραίνει τον φόβο."},
  hair: {"graphic":"xtena","background":"lilac","text":"Κάποτε έκανε ένα ολόκληρο κτίριο να χάσει την αλαζονεία του."},
  gossip: {"graphic":"karekla","background":"mint","text":"Αξιολογούν τον κόσμο από πλαστικές καρέκλες."},
  above: {"graphic":"xtena","background":"sky","text":"Διατηρεί μια μικρή ποσότητα νερού από άλλον κόσμο."},
  leila: {"graphic":"boukali","background":"lilac","text":"Διατηρεί ένα ιδιωτικό μουσείο ανθρώπινων βλεμμάτων."},
  okay: {"graphic":"kleidi","background":"mint","text":"Δεν άφησε κανένα κουτάκι ασυμπλήρωτο."},
  mezzanine: {"graphic":"kleidi","background":"sky","text":"Ένα κουδούνι με δύο ορίζοντες."},
  nirupama: {"graphic":"lampa","background":"lilac","text":"Κάθε Πέμπτη απαντά με φως."},
  piraeus: {"graphic":"boukali","background":"mint","text":"Κατοικεί σε λάθος λιμάνι."},
  seeds: {"graphic":"boukali","background":"sky","text":"Μεταφέρει παρανόμως ένα καλοκαίρι."},
  sea: {"graphic":"boukali","background":"lilac","text":"Φυλάει έναν ωκεανό για την αναχώρηση."},
  maria: {"graphic":"boukali","background":"mint","text":"Μετρά τον έρωτα σε στάθμη νερού."},
  giorgos: {"graphic":"kleidi","background":"sky","text":"Επισκευάζει βρύσες. Αγνοεί τις υπόλοιπες διαρροές."},
  student: {"graphic":"boukali","background":"lilac","text":"Μελετά ποιο πένθος έχει ακόμη ρίζα."},
  rena: {"graphic":"xtena","background":"mint","text":"Διεκδικεί τον ουρανό ως προσωπικό της ύφασμα."},
  basement: {"graphic":"kleidi","background":"sky","text":"Πιστεύει πως κάθε σώμα οφείλει να γνωρίζει την κάθοδο."},
  sixth: {"graphic":"kleidi","background":"lilac","text":"Συλλέγει σημειώματα χωρίς να απαντά."}
};
const swatches = {
  mint: {x:-185.6, y:-49.9, label:'Πράσινο', right:237.4},
  sky: {x:-655, y:-50, label:'Γαλάζιο', right:238.9},
  lilac: {x:-1133.2, y:-50, label:'Λιλά', right:239.1}
};
const animate = (target, keyframes, duration) => {
  if (!motion.matches && target.animate) {
    target.getAnimations().forEach(animation => animation.cancel());
    target.animate(keyframes, {duration, easing:'cubic-bezier(.22,.74,.28,1)'});
  }
};

function toggleNav(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Κλείσιμο μενού' : 'Άνοιγμα μενού');
}
menu.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
matchMedia('(max-width:900px)').addEventListener('change', () => toggleNav(false));

const largeBook = front.cloneNode(true);
largeBook.querySelector('clipPath').id = 'largeframe';
largeBook.querySelector('g').setAttribute('clip-path','url(#largeframe)');
$('.large-book').append(largeBook);
$('.zoom-tones').append($('.swatches').cloneNode(true));
function chooseCover(tone) {
  const {x,y,label,right} = swatches[tone];
  const changed = book.dataset.cover !== tone;
  book.dataset.cover = tone;
  for (const paper of [front, largeBook]) {
    const image = paper.querySelector('image');
    image.setAttribute('x',x);
    image.setAttribute('y',y);
    paper.querySelector('path').setAttribute('d', 'M.8 6.7 16.8 1 '+right+' 13.1 '+right+' 436.1 16.7 452.2 .8 446Z');
    paper.setAttribute('aria-label', label+' εξώφυλλο της Κατακόρυφης Γειτονιάς με τέσσερα παράθυρα και μία μαύρη είσοδο');
  }
  $$('.swatches button').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.tone === tone)));
  zoom.style.backgroundColor = 'var(--'+tone+')';
  if (changed) animate(zoom.open ? largeBook : front, [
    {transform:'translateY(-2.2%) rotate(-1.3deg)',opacity:.7},
    {transform:'translateY(0) rotate(0)',opacity:1}
  ],430);
}
function adjacentCover(dir) {
  const keys = Object.keys(swatches);
  return keys[(keys.indexOf(book.dataset.cover)+keys.length+dir)%keys.length];
}
$$('.swatches button').forEach(el => {
  el.addEventListener('click', () => chooseCover(el.dataset.tone));
});
document.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  if (!zoom.open && !e.target.closest('.showcase')) return;
  e.preventDefault();
  const next = adjacentCover(e.key === 'ArrowRight' ? 1 : -1);
  chooseCover(next);
  const control = e.target.closest('.swatches');
  if (control) control.querySelector('[data-tone="'+next+'"]').focus({preventScroll:true});
});
for (const area of [stand, $('.large-book')]) {
  let touch;
  area.addEventListener('touchstart', e => {
    touch=e.touches.length===1 ? e.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchend', e => {
    if(!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5) {
      if(e.cancelable) e.preventDefault();
      chooseCover(adjacentCover(dx<0 ? 1 : -1));
    }
    touch = null;
  }, {passive:false});
}
book.addEventListener('click', () => {
  zoom.showModal();
  animate(largeBook,[{opacity:.15,transform:'scale(.88)'},{opacity:1,transform:'scale(1)'}],370);
});
$('.dismiss').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', e => {if (e.target === zoom) zoom.close();});
zoom.addEventListener('close', () => book.focus({preventScroll:true}));
chooseCover('sky');

function ring(who) {
  const data = people[who];
  const panel = $('#tenant');
  const scene = $('.scene');
  $$('.buzzers button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.resident === who)));
  panel.style.backgroundColor='var(--'+data.background+')';
  scene.querySelector('img').src='assets/'+data.graphic+'.svg';
  scene.querySelector('p').textContent=data.text;
  animate(scene,[{transform:'translateY(10px)',opacity:.25},{transform:'translateY(0)',opacity:1}],410);
}
for (const button of $$('.buzzers button')) {
  button.addEventListener('click', () => {
    ring(button.dataset.resident);
    if (matchMedia('(max-width:700px)').matches && $('#tenant').getBoundingClientRect().bottom > window.innerHeight+8) {
      $('#tenant').scrollIntoView({block:'end'});
    }
  });
}
for (const button of $$('.ring-link')) button.addEventListener('click', () => {
  ring('manager');
  animate($('.buzzers i'),[{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],1000);
});
