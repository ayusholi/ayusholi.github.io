import { isValidElement } from "react";
import { expect, test } from "vitest";
import { rich } from "./rich";

test("marks starred words and leaves HTML as plain text", () => {
  const [before, mark, after] = rich("a *b* <script>", "mark");
  expect(before).toBe("a ");
  expect(isValidElement(mark) && mark.type).toBe("mark");
  expect(after).toBe(" <script>");
});
