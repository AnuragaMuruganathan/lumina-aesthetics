/* The opening: light crosses a green screen and finds the logo, then the green lifts away along the
   gold line and the logo flies to its place in the header. CSS runs it all, so it starts with the first
   paint and always ends by itself. Any key, tap or scroll hurries it along. */
const start = `(function(){
var d=document.documentElement,n=performance.getEntriesByType('navigation')[0];
if((location.hash&&location.hash!=='#home')||matchMedia('(prefers-reduced-motion: reduce)').matches||(n&&n.type==='back_forward')||!CSS.supports('width','1cqw'))return;
d.setAttribute('data-intro','');
var ev=['pointerdown','keydown','wheel','touchmove'],o={passive:true,capture:true};
function hurry(){document.getAnimations().forEach(function(a){if(/^in-/.test(a.animationName||''))a.updatePlaybackRate(4)})}
function end(){ev.forEach(function(e){removeEventListener(e,hurry,o)});d.removeAttribute('data-intro')}
ev.forEach(function(e){addEventListener(e,hurry,o)});
document.addEventListener('animationend',function(e){if(e.animationName==='in-art')end()});
setTimeout(end,8000);
})()`;

export function IntroStart() {
  return <script dangerouslySetInnerHTML={{ __html: start }} />;
}

export default function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="in-sheet">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path className="wave-in" d="M0 0V26C250 -8 470 14 720 44S1200 92 1440 22V0Z" />
          <path className="wave-line" d="M0 26C250 -8 470 14 720 44S1200 92 1440 22" />
        </svg>
      </div>
      <div className="in-logo" />
      <div className="in-beam" />
    </div>
  );
}
