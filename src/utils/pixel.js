// src/utils/pixel.js
const PIXEL_ID = '783031216669928';
const KEY = 'lrs-cookie-consent';

let consent = null;
let leadSent = false;

try { consent = localStorage.getItem(KEY); } catch {}

export const getConsent = () => consent;

function loadPixel() {
  if (window.fbq) return;
  /* Meta base code */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');

  // stops Meta auto-tracking button clicks and page details
  window.fbq('set', 'autoConfig', false, PIXEL_ID);
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
}

export function initPixel() {
  if (consent === 'granted') loadPixel();
}

export function setConsent(value) {
  consent = value;
  try { localStorage.setItem(KEY, value); } catch {}

  if (value === 'granted') {
    if (window.fbq) window.fbq('consent', 'grant');
    else loadPixel();
  } else if (window.fbq) {
    window.fbq('consent', 'revoke');
  }
}

export function trackLead() {
  if (consent !== 'granted' || !window.fbq || leadSent) return;
  window.fbq('track', 'Lead');
  leadSent = true;
}
