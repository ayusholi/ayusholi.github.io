import { MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import { expect, test } from "vitest";
import { materials } from "./materials";

const LIT = Object.entries(materials("full")).filter(([k, m]) => m instanceof MeshStandardMaterial && k !== "crystal");
test.each(LIT)("%s is matte", (_, m) => {
  expect(m).not.toBeInstanceOf(MeshPhysicalMaterial);
  expect((m as MeshStandardMaterial).metalness).toBe(0);
  expect((m as MeshStandardMaterial).roughness).toBeGreaterThanOrEqual(0.75);
});
test("orange is for the second hand; the rings are ash", () => {
  const m = materials("full");
  expect(m.accent.color.getHexString()).toBe("f15a24");
  expect(m.ring.color.getHexString()).toBe("7d807b");
});
