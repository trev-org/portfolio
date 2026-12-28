"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import styles from "./Tooltip.module.css";

export interface TooltipProps {
  children: ReactNode;
  content: ReactNode;
  className?: string;
}

type Placement = "top" | "bottom";

type TooltipPosition = {
  top: number;
  left: number;
  placement: Placement;
  arrowLeft: number;
};

const GAP = 8;
const VIEWPORT_PADDING = 12;
const ARROW_EDGE_INSET = 12;
const CLOSE_DELAY_MS = 100;

export default function Tooltip({
  children,
  content,
  className,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);

  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const ignoreNextFocusRef = useRef(false);
  const lastPointerTypeRef = useRef<string>("mouse");

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const open = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setIsOpen(false);
    setPosition(null);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
      setPosition(null);
      closeTimerRef.current = null;
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const clientRects = trigger.getClientRects();
    const anchorRect =
      clientRects.length > 0 ? clientRects[0] : trigger.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    if (
      anchorRect.bottom < 0 ||
      anchorRect.top > window.innerHeight ||
      anchorRect.right < 0 ||
      anchorRect.left > window.innerWidth
    ) {
      closeImmediately();
      return;
    }

    const fitsAbove =
      anchorRect.top - tooltipRect.height - GAP >= VIEWPORT_PADDING;
    const fitsBelow =
      anchorRect.bottom + tooltipRect.height + GAP <=
      window.innerHeight - VIEWPORT_PADDING;

    const placement: Placement = fitsAbove || !fitsBelow ? "top" : "bottom";

    const rawTop =
      placement === "top"
        ? anchorRect.top - tooltipRect.height - GAP
        : anchorRect.bottom + GAP;

    const top = Math.max(
      VIEWPORT_PADDING,
      Math.min(
        rawTop,
        window.innerHeight - tooltipRect.height - VIEWPORT_PADDING,
      ),
    );

    const anchorCenterX = anchorRect.left + anchorRect.width / 2;
    const maxLeft = Math.max(
      VIEWPORT_PADDING,
      window.innerWidth - tooltipRect.width - VIEWPORT_PADDING,
    );
    const left = Math.max(
      VIEWPORT_PADDING,
      Math.min(anchorCenterX - tooltipRect.width / 2, maxLeft),
    );

    const arrowLeft = Math.max(
      ARROW_EDGE_INSET,
      Math.min(anchorCenterX - left, tooltipRect.width - ARROW_EDGE_INSET),
    );

    setPosition({ top, left, placement, arrowLeft });
  }, [closeImmediately]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, content, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeImmediately();
      }
    };

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !tooltipRef.current?.contains(target)
      ) {
        closeImmediately();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, {
      capture: true,
      passive: true,
    });
    document.addEventListener("pointerdown", handleOutsidePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, { capture: true });
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, [isOpen, updatePosition, closeImmediately]);

  if (content === null || content === undefined || content === "") {
    return <>{children}</>;
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLSpanElement>) {
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType !== "mouse") {
      ignoreNextFocusRef.current = true;
    }
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLSpanElement>) {
    if (event.pointerType === "mouse") {
      open();
    }
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLSpanElement>) {
    if (event.pointerType === "mouse") {
      scheduleClose();
    }
  }

  function handleClick() {
    ignoreNextFocusRef.current = false;
    if (lastPointerTypeRef.current !== "mouse") {
      if (isOpen) {
        closeImmediately();
      } else {
        open();
      }
    }
  }

  function handleFocus() {
    if (ignoreNextFocusRef.current) {
      ignoreNextFocusRef.current = false;
      return;
    }
    open();
  }

  const triggerClassName = [
    styles.trigger,
    isOpen ? styles.triggerOpen : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        className={triggerClassName}
        aria-describedby={isOpen ? tooltipId : undefined}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={closeImmediately}
      >
        {children}
      </span>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className={[
              styles.tooltip,
              position
                ? position.placement === "top"
                  ? styles.tooltipTop
                  : styles.tooltipBottom
                : styles.tooltipHidden,
            ].join(" ")}
            style={
              position
                ? { top: position.top, left: position.left }
                : { top: 0, left: 0 }
            }
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
          >
            {content}
            {position && (
              <span
                className={`${styles.arrow} ${
                  position.placement === "top"
                    ? styles.arrowTop
                    : styles.arrowBottom
                }`}
                style={{ left: position.arrowLeft }}
                aria-hidden="true"
              />
            )}
          </span>,
          document.body,
        )}
    </>
  );
}
