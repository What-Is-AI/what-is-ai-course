"use client";

import { useEffect, useRef, useState } from "react";
import { interpolate } from "@/i18n/translate";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

export type OrderItem = { id: string; label: string };

export type OrderResult = {
  correct: boolean;
  order: string[];
  /** Index of the first card that is out of place (-1 when correct). */
  firstWrongIndex: number;
};

type Props = {
  items: readonly OrderItem[];
  /** Ids in correct order. */
  correctOrder: readonly string[];
  /** Fixed starting order (so renders are deterministic). */
  initialOrder: readonly string[];
  legend: string;
  checkLabel: string;
  onCheck: (result: OrderResult) => void;
  /** Lock the cards (after a scored check). */
  locked?: boolean;
  /** Card to flag as out of place (text + styling). */
  misplacedId?: string | null;
};

/**
 * Keyboard-first ordering task: select a card (Space/Enter), then move it with
 * ArrowUp / ArrowDown or the Up / Down buttons. No dragging. A linear text
 * list of the current order is always available to screen readers.
 */
export function OrderingTask({
  items,
  correctOrder,
  initialOrder,
  legend,
  checkLabel,
  onCheck,
  locked = false,
  misplacedId = null,
}: Props) {
  const chrome = useLesson9Chrome();
  const [order, setOrder] = useState<string[]>([...initialOrder]);
  const [selected, setSelected] = useState<string | null>(null);
  const focusAfterMove = useRef<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const label = (id: string) => items.find((it) => it.id === id)?.label ?? id;

  useEffect(() => {
    if (focusAfterMove.current) {
      cardRefs.current[focusAfterMove.current]?.focus();
      focusAfterMove.current = null;
    }
  }, [order]);

  function move(id: string, dir: -1 | 1) {
    if (locked) return;
    setOrder((prev) => {
      const i = prev.indexOf(id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });
    focusAfterMove.current = id;
  }

  function check() {
    const firstWrongIndex = order.findIndex((id, i) => id !== correctOrder[i]);
    onCheck({
      correct: firstWrongIndex === -1,
      order: [...order],
      firstWrongIndex,
    });
  }

  const linear = order.map((id, i) => `${i + 1}. ${label(id)}`).join(" ");

  return (
    <div className="mi-order">
      <p className="mi-choice-legend" id="mi-order-legend">
        {legend}
      </p>
      <p className="mi-hint">{chrome.shared.orderHint}</p>
      <ol className="mi-order-list" aria-labelledby="mi-order-legend">
        {order.map((id, i) => {
          const isSelected = selected === id;
          const isMisplaced = misplacedId === id;
          return (
            <li
              key={id}
              className={[
                "mi-order-card",
                isSelected ? "is-selected" : "",
                isMisplaced ? "is-misplaced" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="mi-order-idx mi-mono" aria-hidden>
                {i + 1}
              </span>
              <button
                type="button"
                ref={(el) => {
                  cardRefs.current[id] = el;
                }}
                className="mi-order-select"
                aria-pressed={isSelected}
                disabled={locked}
                onClick={() => setSelected((s) => (s === id ? null : id))}
                onKeyDown={(e) => {
                  if (!isSelected) return;
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    move(id, -1);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    move(id, 1);
                  }
                }}
              >
                <span className="sr-only">
                  {interpolate(chrome.shared.positionN, { n: i + 1 })}:{" "}
                </span>
                {label(id)}
                {isSelected ? (
                  <span className="mi-tag is-active">
                    {" "}
                    {chrome.shared.selected}
                  </span>
                ) : null}
                {isMisplaced ? (
                  <span className="mi-tag is-warn">
                    {" "}
                    ← {chrome.shared.outOfPlace}
                  </span>
                ) : null}
              </button>
              <span className="mi-order-moves">
                <button
                  type="button"
                  className="mi-btn-icon"
                  disabled={locked || i === 0}
                  aria-label={interpolate(chrome.shared.moveUpCard, {
                    label: label(id),
                  })}
                  onClick={() => move(id, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="mi-btn-icon"
                  disabled={locked || i === order.length - 1}
                  aria-label={interpolate(chrome.shared.moveDownCard, {
                    label: label(id),
                  })}
                  onClick={() => move(id, 1)}
                >
                  ↓
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mi-readout" aria-live="polite">
        {interpolate(chrome.shared.currentOrder, { order: linear })}
      </p>
      <button
        type="button"
        className="mi-btn mt-3"
        onClick={check}
        disabled={locked}
      >
        {checkLabel}
      </button>
    </div>
  );
}
