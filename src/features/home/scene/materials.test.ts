import { MeshPhysicalMaterial } from "three";
import { expect, test } from "vitest";
import { materials } from "./materials";

const METALS = ["kase", "bezel", "bridge", "polished", "frosted", "rotor", "setting", "chamfer", "back"] as const;
test("full: the metals are metal, and the case is brushed", () => {
  const m = materials("full");
  for (const k of METALS) expect(m[k].metalness, k).toBeGreaterThanOrEqual(0.9);
  expect((m.kase as MeshPhysicalMaterial).anisotropy).toBeGreaterThan(0);
  expect(m.polished.roughness).toBeLessThan(m.frosted.roughness);
});
test("lite: no physical materials", () => {
  for (const [k, mat] of Object.entries(materials("lite"))) expect(mat, k).not.toBeInstanceOf(MeshPhysicalMaterial);
});
test("the orange is the brand orange", () => {
  expect(materials("full").neon.color.getHexString()).toBe("f15a24");
});
