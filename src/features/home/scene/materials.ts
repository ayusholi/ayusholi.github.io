// The watch's finishes: brushed dark steel with polished edges, orange only as an accent.
import { CustomBlending, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, OneFactor, ZeroFactor, type MeshPhysicalMaterialParameters } from "three";
import type { Tier } from "../tier";

export const ACCENT = "#F15A24";
export const INK = "#F0EEE7";

export const materials = (tier: Tier) => {
  // the physical extras (brushing, clearcoat) cost fill rate, so lite drops them
  const mat = (p: MeshPhysicalMaterialParameters): MeshStandardMaterial => {
    if (tier !== "lite") return new MeshPhysicalMaterial(p);
    const plain = { ...p };
    delete plain.anisotropy; delete plain.anisotropyRotation; delete plain.clearcoat;
    return new MeshStandardMaterial(plain);
  };
  // the brushing runs round the case, so its highlights stretch across it (a quarter turn from the UVs' u)
  const metal = (color: string, roughness: number, anisotropy = 0) => mat({ color, metalness: 1, roughness, anisotropy, anisotropyRotation: Math.PI / 2 });
  return {
    kase: metal("#43474b", 0.36, 0.7),
    bezel: metal("#33363a", 0.3, 0.5),
    chamfer: metal("#7c8287", 0.2), // the bezel's polished slope: dark steel, but it always finds a softbox
    back: mat({ color: "#ffffff", metalness: 0.9, roughness: 0.42, envMapIntensity: 2.8 }), // the caseback: its painted art carries the grey
    plate: mat({ color: "#a8a8a8", metalness: 0.4, roughness: 0.75 }), // its texture carries the grey; the tint only dims it, so the orange traces stay orange
    bridge: metal("#666b6f", 0.38),
    polished: metal("#90959a", 0.34),
    frosted: metal("#5e6367", 0.5),
    dark: mat({ color: "#222527", metalness: 0.3, roughness: 0.62 }),
    hand: mat({ color: INK, metalness: 0.1, roughness: 0.6 }),
    handSteel: mat({ color: "#dfe2e4", metalness: 0.7, roughness: 0.3 }), // not all mirror: the hand stays light when the dial tips away
    accent: mat({ color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.6, metalness: 0, roughness: 0.5 }),
    jewel: mat({ color: "#c2410f", emissive: "#c2410f", emissiveIntensity: 0.3, metalness: 0, roughness: 0.12, clearcoat: 1 }),
    rotor: metal("#5a5e61", 0.34, 0.6),
    setting: metal("#d8c9a8", 0.18),
    // added over what's behind it, so only its reflections show. It leaves the canvas's alpha alone,
    // or the lifted glass would paint a black disc over the page
    crystal: mat({ color: "#000000", metalness: 0, roughness: 0.04, transparent: true, depthWrite: false, envMapIntensity: 0.6, blending: CustomBlending, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }),
    // neon: unlit and outside tone mapping, so it reads as light, not paint
    neon: new MeshBasicMaterial({ color: ACCENT, toneMapped: false }),
  };
};
export type Mats = ReturnType<typeof materials>;
