// 写真 (shashin, photograph), set down the hero's left edge. Drawn as outlines so no Japanese font
// is loaded: they are from Noto Sans CJK JP, SIL Open Font License, on a 1000-unit em with y up.
const SHA = "M78 786V567H153V716H846V567H924V786ZM300 708C277 582 240 411 210 309L286 302L295 336H685L672 217H55V148H662C648 61 632 16 612 -1C600 -11 587 -13 564 -13C539 -13 471 -12 401 -6C415 -26 425 -56 427 -77C492 -81 556 -82 590 -80C627 -78 651 -70 674 -47C701 -21 721 34 738 148H948V217H747C752 261 757 311 762 368C764 379 765 403 765 403H311L339 523H777V589H353L375 701Z";
const SHIN = "M593 42C705 2 819 -47 888 -82L951 -31C876 4 753 52 642 90ZM57 171V107H945V171ZM280 462H736V395H280ZM280 347H736V279H280ZM280 575H736V510H280ZM346 88C282 46 157 -2 57 -29C73 -43 96 -67 108 -82C207 -54 333 -4 412 45ZM207 626V230H812V626H537V692H920V756H537V841H459V756H85V692H459V626Z";

export const Shashin = () => (
  <div className="shashin" aria-hidden="true">
    <svg viewBox="0 0 1000 2375" width="24" height="57" fill="currentColor" focusable="false">
      <path d={SHA} transform="matrix(1 0 0 -1 0 880)" />
      <path d={SHIN} transform="matrix(1 0 0 -1 0 2255)" />
    </svg>
    <p className="eyebrow">Shashin / photograph</p>
  </div>
);
