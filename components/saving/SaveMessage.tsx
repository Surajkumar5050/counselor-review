"use client";
// One message with Undo. It sits in the page's top strip, where it never covers a button:
// in the empty space on a wide screen, and on a phone BackLink moves down to make room.
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { undoChange } from "@/app/actions";
import { focusFirst, isFocusIn } from "@/lib/focus";
import type { Message } from "./SaveMessages";
import { useSave } from "./useSave";

const timeToRead = 10_000;
const inUse = ":hover, :focus-visible, :has(:focus-visible)";

export function SaveMessage({ message, onClose }: { message: Message; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { isSaving, save } = useSave();
  const { returnTo } = message;
  const changeId = message.ok ? message.changeId : null;

  function close() {
    const hadFocus = box.current?.contains(document.activeElement);
    onClose();
    if (hadFocus) focusFirst(returnTo);
  }

  // On a phone, BackLink and the find box make room for this height, so a long message never covers them.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--message-height", `${box.current?.offsetHeight ?? 0}px`);
  }, []);

  // Take the keyboard here, unless the counselor has already moved on to something else.
  useEffect(() => {
    const isNowhere = !document.activeElement || document.activeElement === document.body;
    if (isNowhere || isFocusIn(returnTo)) box.current?.focus({ preventScroll: true });
  }, [returnTo]);

  // Close after a while, but not while the mouse or keyboard is on it.
  const closeIfIdle = useEffectEvent(() => {
    if (!isSaving && !box.current?.matches(inUse)) close();
  });
  useEffect(() => {
    let timer = setInterval(() => {
      closeIfIdle();
      clearInterval(timer);
      timer = setInterval(closeIfIdle, 2000);
    }, timeToRead);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      data-save-message
      className="pointer-events-none fixed inset-x-0 top-1.5 z-20 mx-auto flex max-w-[1140px] px-3.5 lg:justify-end lg:pr-[300px]"
    >
      <div
        ref={box}
        tabIndex={-1}
        onKeyDown={(event) => event.key === "Escape" && close()}
        className="slide-down pointer-events-auto flex min-h-[50px] grow items-center gap-1 rounded-2xl bg-ink py-0.5 pr-1 pl-4 text-[15px] leading-tight font-medium text-white lg:max-w-[420px] lg:grow-0"
      >
        <p className="grow py-1 lg:pr-4">{message.message}</p>
        {changeId !== null && (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => save(() => undoChange(changeId), returnTo)}
            className="h-11 cursor-pointer rounded-xl px-3 font-semibold underline underline-offset-3 hover:bg-white/15 focus-visible:outline-white"
          >
            {isSaving ? "Undoing…" : "Undo"}
          </button>
        )}
        <button
          type="button"
          aria-label="Close message"
          onClick={close}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-xl hover:bg-white/15 focus-visible:outline-white"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  );
}
