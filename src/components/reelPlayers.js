// The České Reálie reels, as video elements kept for the whole visit.
//
// An iPhone lets a video play with sound only if that same video element was
// started during a tap. Visitors usually reach the book page by tapping
// something else on the site first (its card on the home page), so the first
// tap anywhere starts and at once pauses each reel's player, out of sight. The
// book page then shows those very players, and they can play with sound as soon
// as they are on screen. Someone who opens the book page directly and only
// scrolls still needs one tap there (the page shows "Tap for sound").

export const REELS = [
  {
    src: '/videos/ceske-realie-promo.mp4?v=12', // ?v: a phone that cached the earlier cut fetches this one
    poster: '/images/ceske-realie-promo.jpg?v=12',
    label: 'Reálie ČR: Vybarvi si své Česko, a one-minute animated promo',
    caption: 'Vybarvi si své Česko',
  },
  {
    src: '/videos/ceske-realie-reel.mp4',
    poster: '/images/ceske-realie-reel.jpg',
    label: 'České Reálie: the book in 80 seconds',
    caption: 'The book in 80 seconds',
  },
];

const players = new Map(); // src → <video>
const allowed = new WeakSet(); // players a tap has let play with sound

/** The one player for a reel, made the first time it is asked for. */
export function reelPlayer(reel) {
  let video = players.get(reel.src);
  if (!video) {
    video = document.createElement('video');
    video.className = 'ceske-reel-video';
    video.src = reel.src;
    video.poster = reel.poster;
    video.preload = 'none';
    video.loop = true;
    video.playsInline = true;
    video.muted = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-label', reel.label);
    video.tabIndex = 0;
    players.set(reel.src, video);
  }
  return video;
}

/** True once a tap has let this player play with sound. */
export const soundAllowed = (video) => allowed.has(video);

/**
 * Call from inside a tap or key press: starts and at once pauses every reel
 * player not yet allowed, which an iPhone counts as permission for sound later.
 * `except` is a player that is playing right now and must not be paused.
 */
export function allowReelSound(except = null) {
  REELS.forEach((reel) => {
    const video = reelPlayer(reel);
    if (allowed.has(video)) return;
    allowed.add(video);
    if (video === except) return;
    const wasMuted = video.muted;
    video.muted = false;
    video.play().catch(() => {});
    video.pause();
    video.muted = wasMuted;
  });
}

let listening = false;

/** Lets the reels play with sound after the visitor's first real tap or key anywhere on the site. */
export function listenForFirstTap() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  const onTap = () => {
    allowReelSound();
    ['click', 'keydown'].forEach((type) => document.removeEventListener(type, onTap, true));
  };
  ['click', 'keydown'].forEach((type) => document.addEventListener(type, onTap, true));
}
