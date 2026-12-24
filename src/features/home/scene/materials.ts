// The watch's finishes: matte greys, orange only as an accent.
import { CustomBlending, MeshBasicMaterial, MeshStandardMaterial, OneFactor, ZeroFactor, type MeshStandardMaterialParameters } from "three";
import type { Tier } from "../tier";

export const ACCENT = "#F15A24";
export const INK = "#F0EEE7";
export const ASH = "#7D807B";

// every tier shares these now; callers still pass theirs
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const materials = (_tier: Tier) => {
  const mat = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ metalness: 0, ...p });
  return {
    kase: mat({ color: "#3a3d3c", roughness: 0.92 }),
    bezel: mat({ color: "#262928", roughness: 0.92 }),
    chamfer: mat({ color: "#5b5f5c", roughness: 0.9 }), // the bezel's slope: a step paler, so the case keeps an edge
    back: mat({ color: "#ffffff", roughness: 0.9, envMapIntensity: 1.1 }), // the caseback: its painted art carries the grey
    plate: mat({ color: "#a8a8a8", roughness: 0.92 }), // its texture carries the grey; the tint only dims it, so the orange traces stay orange
    bridge: mat({ color: "#4b4f4d", roughness: 0.92 }),
    polished: mat({ color: "#c9c9c1", roughness: 0.88 }),
    frosted: mat({ color: ASH, roughness: 0.92 }),
    dark: mat({ color: "#222527", roughness: 0.95 }),
    hand: mat({ color: INK, roughness: 0.85 }),
    handSteel: mat({ color: "#dfe2e4", roughness: 0.85 }),
    accent: mat({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.6, roughness: 0.8 }),
    jewel: mat({ color: "#c2410f", emissive: "#c2410f", emissiveIntensity: 0.3, roughness: 0.75 }),
    rotor: mat({ color: "#565a57", roughness: 0.92 }),
    setting: mat({ color: "#e2e1d8", roughness: 0.85 }),
    // added over what's behind it, so only its reflections show. It leaves the canvas's alpha alone,
    // or the lifted glass would paint a black disc over the page
    crystal: mat({ color: "#000000", roughness: 0.04, transparent: true, depthWrite: false, envMapIntensity: 0.05, blending: CustomBlending, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }),
    // the rims of the dial and plate: unlit and outside tone mapping, so they stay one even ash
    ring: new MeshBasicMaterial({ color: ASH, toneMapped: false }),
  };
};
export type Mats = ReturnType<typeof materials>;
