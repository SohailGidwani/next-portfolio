"use client"

import { useRef } from "react"
import { FlowBox, FlowEdge, FlowFigure, FlowHeader, useDrawOnce } from "@/app/research/components/flow"

// Sections 3.3 to 4.1 of the Frontiers manuscript: the frozen sweep and the
// from-scratch sweep use the same seed-aligned draws, so every comparison
// between them is paired.

/** One draw of N subjects, trained two ways and scored on the same test set. */
export default function MethodDiagram() {
  const ref = useRef<HTMLElement>(null)
  const { shown, animate } = useDrawOnce(ref)
  const e = { shown, animate }

  const wide = (
    <>
      <FlowHeader x={65}>Data</FlowHeader>
      <FlowHeader x={236}>One draw</FlowHeader>
      <FlowHeader x={440} accent>
        Two ways to train
      </FlowHeader>
      <FlowHeader x={647}>Score</FlowHeader>

      <FlowEdge d="M130,136 H166" order={0} head={{ x: 166, y: 136, dir: "right" }} {...e} />
      <FlowEdge d="M306,136 C324,136 324,64 342,64" order={1} head={{ x: 342, y: 64, dir: "right" }} accent {...e} />
      <FlowEdge d="M306,136 C324,136 324,208 342,208" order={1} head={{ x: 342, y: 208, dir: "right" }} {...e} />
      <FlowEdge d="M538,64 C556,64 556,136 574,136" order={2} accent {...e} />
      <FlowEdge d="M538,208 C556,208 556,136 574,136" order={2} head={{ x: 574, y: 136, dir: "right" }} {...e} />

      <FlowBox x={0} y={98} w={130} h={76} title="ADNI pool" lines={["2,822 scans", "AD vs controls"]} />
      <FlowBox x={166} y={98} w={140} h={76} title="Draw N subjects" lines={["N = 50 to 800", "50 seeds each"]} />
      <FlowBox x={342} y={26} w={196} h={76} title="Frozen encoder" lines={["pretrained, fixed", "refit the probe only"]} tone="accent" />
      <FlowBox x={342} y={170} w={196} h={76} title="From scratch" lines={["random starting weights", "train encoder + probe"]} />
      <text x={440} y={140} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
        same subjects
      </text>
      <FlowBox x={574} y={98} w={146} h={76} title="Fixed test set" lines={["AUROC per draw", "paired by draw"]} />
    </>
  )

  const stacked = (
    <>
      <FlowEdge d="M170,60 V88" order={0} head={{ x: 170, y: 88, dir: "down" }} {...e} />
      <FlowEdge d="M170,162 V180 H86 V206" order={1} head={{ x: 86, y: 206, dir: "down" }} accent {...e} />
      <FlowEdge d="M170,162 V180 H254 V206" order={1} head={{ x: 254, y: 206, dir: "down" }} {...e} />
      <FlowEdge d="M86,282 V300 H170 V326" order={2} accent {...e} />
      <FlowEdge d="M254,282 V300 H170 V326" order={2} head={{ x: 170, y: 326, dir: "down" }} {...e} />

      <FlowBox x={30} y={0} w={280} h={60} title="ADNI pool, 2,822 scans" lines={["AD vs controls"]} />
      <FlowBox x={30} y={88} w={280} h={74} title="Draw N subjects" lines={["N = 50 to 800", "50 seeds each"]} />
      <FlowBox x={6} y={206} w={160} h={76} title="Frozen encoder" lines={["pretrained, fixed", "refit the probe"]} size={12} tone="accent" />
      <FlowBox x={174} y={206} w={160} h={76} title="From scratch" lines={["random weights", "train encoder"]} size={12} />
      <FlowBox x={30} y={326} w={280} h={74} title="Fixed test set" lines={["AUROC per draw", "paired by draw"]} />
    </>
  )

  return (
    <FlowFigure
      figureRef={ref}
      label="From a pool of 2,822 ADNI scans, each draw picks N subjects, from 50 to 800, with 50 seeds per size. The same subjects train two ways: a frozen pretrained encoder with only the probe refit, and an encoder trained from random weights. Both are scored on one fixed test set, paired by draw."
      wide={{ viewBox: "0 0 720 250", body: wide }}
      stacked={{ viewBox: "0 0 340 400", body: stacked }}
      caption="The spread of AUROC across the 50 draws at one size is the cone's width at that size. Because both arms use the same subjects, their difference is measured draw by draw."
    />
  )
}
