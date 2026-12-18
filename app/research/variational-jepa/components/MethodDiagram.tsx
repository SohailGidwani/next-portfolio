"use client"

import { useRef } from "react"
import { FlowBox, FlowEdge, FlowFigure, FlowHeader, useDrawOnce } from "@/app/research/components/flow"

// Section II of the ISBI 2027 manuscript: one 3D ViT, three training
// objectives, the same scans and budget, tested frozen with a linear probe.

/**
 * How the comparison was set up. Only the objective changes between the
 * three models, which is what makes the crossover a fair one.
 */
export default function MethodDiagram() {
  const ref = useRef<HTMLElement>(null)
  const { shown, animate } = useDrawOnce(ref)
  const e = { shown, animate }

  const wide = (
    <>
      <FlowHeader x={70}>Data</FlowHeader>
      <FlowHeader x={251}>Encoder</FlowHeader>
      <FlowHeader x={459} accent>
        Objective · the only change
      </FlowHeader>
      <FlowHeader x={656}>Evaluation</FlowHeader>

      <FlowEdge d="M140,154 H176" order={0} head={{ x: 176, y: 154, dir: "right" }} {...e} />
      <FlowEdge d="M326,154 C344,154 344,64 362,64" order={1} head={{ x: 362, y: 64, dir: "right" }} {...e} />
      <FlowEdge d="M326,154 H362" order={1} head={{ x: 362, y: 154, dir: "right" }} accent {...e} />
      <FlowEdge d="M326,154 C344,154 344,244 362,244" order={1} head={{ x: 362, y: 244, dir: "right" }} accent {...e} />
      <FlowEdge d="M556,64 C574,64 574,154 592,154" order={2} {...e} />
      <FlowEdge d="M556,154 H592" order={2} head={{ x: 592, y: 154, dir: "right" }} accent {...e} />
      <FlowEdge d="M556,244 C574,244 574,154 592,154" order={2} accent {...e} />

      <FlowBox x={0} y={108} w={140} h={92} title="16,024 scans" lines={["T1 brain MRI", "4 cohorts", "25, 50, 100%"]} />
      <FlowBox x={176} y={108} w={150} h={92} title="3D ViT encoder" lines={["~98M parameters", "16³ patches, 768-d", "same for all three"]} />
      <FlowBox x={362} y={28} w={194} h={72} title="Standard Neuro-JEPA" lines={["predicts embeddings", "no KL term"]} />
      <FlowBox x={362} y={118} w={194} h={72} title="Variational JEPA" lines={["predicts embeddings", "+ KL term"]} tone="accent" />
      <FlowBox x={362} y={208} w={194} h={72} title="Variational JEPA" lines={["rebuilds voxels", "+ KL term"]} tone="accent" />
      <FlowBox x={592} y={108} w={128} h={92} title="Frozen probe" lines={["logistic or ridge", "vs untrained twin", "3 tasks"]} />
    </>
  )

  const stacked = (
    <>
      <FlowEdge d="M170,74 V104" order={0} head={{ x: 170, y: 104, dir: "down" }} {...e} />
      <FlowEdge d="M170,178 V196 H58 V222" order={1} head={{ x: 58, y: 222, dir: "down" }} {...e} />
      <FlowEdge d="M170,178 V222" order={1} head={{ x: 170, y: 222, dir: "down" }} accent {...e} />
      <FlowEdge d="M170,178 V196 H282 V222" order={1} head={{ x: 282, y: 222, dir: "down" }} accent {...e} />
      <FlowEdge d="M58,302 V320 H170 V346" order={2} {...e} />
      <FlowEdge d="M170,302 V346" order={2} head={{ x: 170, y: 346, dir: "down" }} accent {...e} />
      <FlowEdge d="M282,302 V320 H170 V346" order={2} accent {...e} />

      <FlowBox x={30} y={0} w={280} h={74} title="16,024 scans" lines={["T1 brain MRI, 4 cohorts", "25, 50 and 100% subsets"]} />
      <FlowBox x={30} y={104} w={280} h={74} title="3D ViT encoder" lines={["~98M parameters", "the same for all three"]} />
      <FlowBox x={6} y={222} w={104} h={80} title="Standard" lines={["predicts", "embeddings", "no KL"]} size={12} />
      <FlowBox x={118} y={222} w={104} h={80} title="Variational" lines={["predicts", "embeddings", "+ KL"]} size={12} tone="accent" />
      <FlowBox x={230} y={222} w={104} h={80} title="Variational" lines={["rebuilds", "voxels", "+ KL"]} size={12} tone="accent" />
      <FlowBox x={30} y={346} w={280} h={74} title="Frozen probe" lines={["logistic or ridge", "vs an untrained twin"]} />
    </>
  )

  return (
    <FlowFigure
      figureRef={ref}
      label="16,024 T1 brain scans train one 3D Vision Transformer three ways: standard Neuro-JEPA predicting embeddings with no KL term, a variational JEPA predicting embeddings with a KL term, and a variational JEPA rebuilding voxels with a KL term. Each trained encoder is then frozen and scored with a linear probe against an untrained copy."
      wide={{ viewBox: "0 0 720 290", body: wide }}
      stacked={{ viewBox: "0 0 340 420", body: stacked }}
      caption="All three models share one network, the same scans and the same training budget. Only the objective differs. Each was trained on 25%, 50% and 100% of the data, then frozen and tested on staging, CN vs dementia and brain age."
    />
  )
}
