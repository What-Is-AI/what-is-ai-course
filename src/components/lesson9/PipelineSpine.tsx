"use client";

import { Fragment, useId, useState } from "react";
import { interpolate } from "@/i18n/translate";
import {
  PIPELINE_GROUP_IDS,
  PIPELINE_LAST_INDEX,
  PIPELINE_STAGES,
  type PipelineStageId,
  type SpineExtras,
} from "@/lib/lesson9-data";
import { useLesson9Chrome } from "@/lib/useLesson9Copy";

type Props = {
  /** Highest node index reached so far (-1 = every stage greyed out). */
  litThrough: number;
  /** The one stage this step is about (extra emphasis). */
  highlightIndex?: number | null;
  extras?: SpineExtras;
  /** When true, stages are tappable for name hints (Opening). */
  tappable?: boolean;
};

/**
 * Pipeline spine: one slim row.
 * Optional chips: Tools (before Input), Parameters (on Layers).
 * Loop arc only when a case emphasises add-and-repeat.
 * litOnly lights specific stages instead of a cumulative range.
 */
export function PipelineSpine({
  litThrough,
  highlightIndex = null,
  extras,
  tappable = false,
}: Props) {
  const chrome = useLesson9Chrome();
  const spine = chrome.spine;
  const loopMarkerId = useId().replace(/:/g, "");
  const [hint, setHint] = useState<string | null>(null);
  const litOnly = extras?.litOnly;
  const hasLitOnly = Boolean(litOnly && litOnly.length > 0);
  const slim = !hasLitOnly && litThrough < 0;
  const showTools = Boolean(extras?.toolsLit) && !hasLitOnly;
  const showParameters =
    Boolean(extras?.parametersGlow || extras?.parametersDate) && !hasLitOnly;
  const loopVisible =
    !slim && Boolean(extras?.loopEmphasised) && !hasLitOnly;
  const active = hasLitOnly
    ? PIPELINE_STAGES.find((s) => s.id === litOnly![0]) ?? null
    : litThrough >= 0
      ? PIPELINE_STAGES[litThrough]
      : null;
  const groupCount = PIPELINE_GROUP_IDS.length;

  const compact = active
    ? interpolate(spine.mobile, {
        n: PIPELINE_GROUP_IDS.indexOf(active.group) + 1,
        total: groupCount,
        name: spine.groups[active.group],
      })
    : spine.idle;

  const onStageClick = (id: PipelineStageId) => {
    if (tappable) setHint(spine.hints[id] ?? spine.nodes[id]);
  };

  const stageIsLit = (id: PipelineStageId, index: number) => {
    if (hasLitOnly) return litOnly!.includes(id);
    const layersForced =
      id === "layers" &&
      litThrough >= PIPELINE_LAST_INDEX &&
      highlightIndex === 2;
    return index <= litThrough || layersForced;
  };

  return (
    <nav
      className={["mi-spine-wrap", slim ? "is-slim" : ""].filter(Boolean).join(" ")}
      aria-label={spine.label}
    >
      <p className="mi-spine-compact" role="status">
        {hasLitOnly
          ? litOnly!.map((id) => spine.nodes[id]).join(" · ")
          : compact}
        {showTools ? ` · ${spine.side.tools}` : ""}
        {showParameters ? ` · ${spine.side.parameters}` : ""}
      </p>

      <div
        className={[
          "mi-spine-track",
          loopVisible ? "has-loop" : "",
          extras?.loopEmphasised ? "is-loop-emphasised" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <ol className="mi-spine">
          {showTools ? (
            <>
              <li
                className={[
                  "mi-spine-node mi-spine-chip",
                  extras?.toolsLit ? "is-lit is-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <button
                  type="button"
                  className="mi-spine-node-btn"
                  disabled={!tappable}
                  onClick={() => tappable && setHint(spine.hints.tools)}
                  aria-pressed={extras?.toolsLit || undefined}
                >
                  <span className="mi-spine-name">{spine.side.tools}</span>
                </button>
              </li>
              <li className="mi-spine-arrow" aria-hidden>
                →
              </li>
            </>
          ) : null}

          {PIPELINE_STAGES.map((stage, i) => {
            const isLit = stageIsLit(stage.id, i);
            const isActive = hasLitOnly
              ? litOnly!.includes(stage.id)
              : i === litThrough ||
                (stage.id === "layers" &&
                  litThrough >= PIPELINE_LAST_INDEX &&
                  highlightIndex === 2);
            const isHighlight = !hasLitOnly && highlightIndex === i;
            const paramsOnLayers = stage.id === "layers" && showParameters;
            return (
              <Fragment key={stage.id}>
                <li
                  className={[
                    "mi-spine-node",
                    stage.id === "tokens" ? "is-loop-end" : "",
                    stage.id === "addRepeat" ? "is-loop-start" : "",
                    isLit || paramsOnLayers ? "is-lit" : "",
                    isActive ? "is-active" : "",
                    isHighlight ? "is-highlight" : "",
                    paramsOnLayers ? "has-chip" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-current={isActive ? "step" : undefined}
                >
                  <button
                    type="button"
                    className="mi-spine-node-btn"
                    disabled={!tappable}
                    onClick={() => onStageClick(stage.id)}
                  >
                    <span className="mi-spine-name-row">
                      <span className="mi-spine-name">
                        {spine.nodes[stage.id]}
                      </span>
                      {paramsOnLayers ? (
                        <span
                          className={[
                            "mi-spine-inline-chip",
                            extras?.parametersGlow ? "is-glow" : "",
                            extras?.parametersDate ? "is-date" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          {spine.side.parameters}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
                {i < PIPELINE_STAGES.length - 1 ? (
                  <li className="mi-spine-arrow" aria-hidden>
                    →
                  </li>
                ) : null}
              </Fragment>
            );
          })}
        </ol>

        {loopVisible ? (
          <svg
            className="mi-spine-loop-curve"
            viewBox="0 0 100 18"
            preserveAspectRatio="none"
            aria-label={spine.loop}
            role="img"
          >
            <defs>
              <marker
                id={loopMarkerId}
                markerWidth="6"
                markerHeight="6"
                refX="5"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L6,3 L0,6 Z" className="mi-spine-loop-head" />
              </marker>
            </defs>
            <path
              className="mi-spine-loop-path"
              d="M 92 3 C 92 15, 18 15, 18 3"
              fill="none"
              markerEnd={`url(#${loopMarkerId})`}
            />
          </svg>
        ) : null}
      </div>

      {hint ? (
        <p className="mi-hint" role="status">
          {hint}
        </p>
      ) : null}
    </nav>
  );
}
