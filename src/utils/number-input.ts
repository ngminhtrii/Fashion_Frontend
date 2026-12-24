import type { FocusEvent } from "react";

export const clearZeroForReplacement = (
  event: FocusEvent<HTMLInputElement>,
  clearValue: () => void,
) => {
  if (event.currentTarget.valueAsNumber === 0) {
    event.currentTarget.dataset.zeroCleared = "true";
    clearValue();
  }
};

export const restoreClearedZero = (
  event: FocusEvent<HTMLInputElement>,
  restoreValue: () => void,
) => {
  if (event.currentTarget.dataset.zeroCleared !== "true") return;
  delete event.currentTarget.dataset.zeroCleared;
  if (event.currentTarget.value === "") {
    restoreValue();
  }
};
