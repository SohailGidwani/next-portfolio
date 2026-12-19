import { NextRequest, NextResponse } from 'next/server'

const SITE = 'https://sohailgidwani.app'

const profile = {
  name: 'Sohail Gidwani',
  fullName: 'Sohail Haresh Gidwani',
  label: 'AI/ML Engineer & Full-Stack Developer',
  email: 'sohailgidwani15@gmail.com',
  url: SITE,
  location: { city: 'Los Angeles', region: 'CA', countryCode: 'US', also: 'Mumbai, India' },
  openToWork: true,
  summary: 'AI/ML engineer and full-stack developer graduating with an M.S. in Computer Science from USC in May 2027. Builds production AI systems (RAG pipelines, multi-modal deep learning, LLM-powered applications) and pairs them with clean, user-facing frontends. Thrives in ambiguous, fast-moving environments.',
  profiles: [
    { network: 'GitHub', url: 'https://github.com/SohailGidwani' },
    { network: 'LinkedIn', url: 'https://linkedin.com/in/sohail-gidwani/' },
    { network: 'ORCID', url: 'https://orcid.org/0009-0009-3348-3911' },
    { network: 'Google Scholar', url: 'https://scholar.google.com/citations?user=bb3RfPcAAAAJ' },
    { network: 'Portfolio', url: SITE },
  ],
  languages: [
    { language: 'English', fluency: 'Fluent' },
    { language: 'Hindi', fluency: 'Native speaker' },
    { language: 'Sindhi', fluency: 'Native speaker' },
  ],
  interests: ['AI/ML Research', 'Video Games', 'Travel', 'Swimming', 'Coffee'],
}

const projects = [
  {
    name: 'Portage',
    slug: 'portage',
    url: `${SITE}/projects/portage`,
    deepDive: `${SITE}/projects/portage/deep-dive`,
    github: 'https://github.com/SohailGidwani/Portage',
    type: 'application',
    description:
      'Autonomous code-migration agent (Flask → FastAPI): plans a per-file task DAG, rewrites files with an LLM on a git worktree, verifies in a network-off Docker sandbox, recovers under bounded budgets, and reports honestly. One engine, two interfaces: CLI + MCP.',
    highlights: [
      'LangGraph agent checkpointed to Postgres after every node; kill the worker mid-run and it resumes (thread_id = job_id)',
      'Postgres job queue claimed via FOR UPDATE SKIP LOCKED with heartbeat lease; content-hash idempotent Execute',
      'Ephemeral --network none Docker sandbox verification with anti-gaming predicates (passed > 0, recomputed diffs, task truth reloaded from Postgres)',
      'Bounded recovery, targeted first: a failure that traces to one artifact repairs only that artifact, and a failed repair restores the last coherent cut rather than the original sources. Since September, ambiguous failures stop at Report with the evidence kept instead of regenerating a batch (cost control, not a measured success gain). Every attempt is logged in attempts_log with its cost',
      'Eval harness runs the real queue/worker path: 10/10 green on the Flaskr + Watchlist K=5 gates, 12/12 on the smaller K=3 tiers, 6/7 on a fresh full-corpus sweep, and 0/9 on the frozen held-out evaluation of three previously unseen repositories, published beside the development gates rather than behind them. All three later reached one strict autonomous development K1 green (42/42, 34/34, 18/18 tests) as development inputs, which is not held-out evidence. Active development closed in October 2026 with that remediation incomplete.',
      'MCP server exposes verify_patch_in_sandbox, repo_graph, and blast_radius so co-pilot agents (Claude Code, Cursor) can verify patches before writing',
    ],
    tags: ['Python', 'FastAPI', 'LangGraph', 'Postgres', 'pgvector', 'LiteLLM', 'Docker', 'MCP', 'Next.js', 'Agents'],
    status: 'development closed 8 October 2026 (deliberate stopping point; remediation incomplete)',
  },
  {
    name: 'Footnote',
    slug: 'footnote',
    url: `${SITE}/projects/footnote`,
    github: 'https://github.com/SohailGidwani/Footnote',
    video: 'https://youtu.be/yOo_5GBPvQ0',
    devpost: 'https://devpost.com/software/footnote-dh1fi9',
    type: 'application',
    team: ['Sohail Gidwani', 'Kartik Pradip Shelar'],
    description:
      'Even Realities G2 smart-glasses app co-built with Kartik Pradip Shelar at LA Hacks 2026. It explains company jargon during a meeting (what a word means and who to ask), saves a question with one press, and sends follow-up emails only after the user approves them.',
    highlights: [
      'The G2 mic records the meeting, the phone sends 4-second audio chunks to a FastAPI + SQLite backend, and ElevenLabs turns them into text; known terms return as cards, unknown ones are explained by StepFun in the background and arrive later marked as a guess',
      'Gestures: one press saves a question for after the meeting, swipe down stops a known term from showing up, hold ends the meeting',
      'A Fetch.ai agent in ASI:One reads the saved meeting context for glossary questions and meeting prep, and sends follow-ups only after per-draft approval',
      'Sohail built the TypeScript glasses and phone app, the React digest page, the speech-matching fixes, the agent\'s personalized meeting prep and approval step, and the Railway deployment, and tested it on real G2 glasses',
      'Kartik built the backend, the company data (Halcyon Robotics, a made-up company), the first version of the agent, and the final design',
    ],
    tags: ['TypeScript', 'Even Hub SDK', 'React', 'FastAPI', 'SQLite', 'ElevenLabs', 'StepFun', 'Fetch.ai'],
    status: 'built at LA Hacks 2026 (17-18 October); the hosted services are stopped, so the demo video and code are the record',
  },
  {
    name: 'Looped Transformer Study',
    slug: 'looped-transformer',
    url: `${SITE}/projects/looped-transformer`,
    github: 'https://github.com/SohailGidwani/CSCI-566-Project',
    report: 'https://github.com/SohailGidwani/CSCI-566-Project/blob/f6b2d4d95af60a97cf78b059ef107a301183b5f6/report/final/CSCI566_Final_Report_Group46.pdf',
    type: 'research',
    team: ['Sohail Gidwani (lead)', 'Manaswi Kalyan', 'Aditya Raj Vepamaninti', 'Tyler Davis'],
    description:
      'USC CSCI 566 group project, "Can a Neural Network Learn How Long to Think?". A looped Transformer on matched graph puzzles under the associative S3 group and a non-associative Latin square fit its training puzzles but not new ones, so the learned stopping head was never trained; 13 controlled experiments located where it broke.',
    highlights: [
      'Final model (run 037) fit 99.0% / 97.8% of training puzzles (S3 / Latin) but scored 21.0% / 18.3% on new ones, against 17.3% / 17.0% for always answering the most common class, at every path depth',
      'The original model largely ignored the query: 391 of 400 answers unchanged when the queried nodes changed',
      'A separate model given the node matching and trained on one-edge puzzles answered both queries right on all 400 fresh graphs; trained on mixed depths, the same design memorized again',
      'With the path labels given in order and no graph, S3 reached 31.3% vs 12.3% for the constant class and Latin 16.3% vs 17.5%: the only place the rules separated (one seed, suggestive only)',
      'Sohail led the project, designed the model, ran every training job on an M4 Pro, designed the diagnostic experiments, merged all pull requests, and assembled the reports and the poster',
    ],
    tags: ['Python', 'PyTorch', 'scikit-learn', 'NetworkX', 'Matplotlib', 'GitHub Actions'],
    status: 'complete (final report frozen 7 December 2026); the adaptive-computation question remains open, one seed throughout',
  },
  {
    name: 'Knowledge Hub',
    slug: 'knowledge-hub',
    url: `${SITE}/projects/knowledge-hub`,
    deepDive: `${SITE}/projects/knowledge-hub/deep-dive`,
    github: 'https://github.com/SohailGidwani/knowledge_hub',
    type: 'application',
    description: 'Flask + pgvector document manager with OCR, semantic search, and local RAG Q&A via Ollama. Built to manage USC course PDFs and handwritten notes.',
    highlights: [
      'OCR pipeline for handwritten notes and PDFs using Tesseract (multi-pass PSM) with TrOCR fallback',
      'pgvector semantic search (IVFFlat ANN) alongside full-text search (GIN + ts_rank_cd) in PostgreSQL',
      'Z-score hybrid ranking: score = 0.6·z_semantic + 0.4·z_fts with OCR confidence penalty',
      'RAG Q&A with local LLM (Ollama gemma3:1b) that cites source passages via [CIT-#] tags',
      'Containerized with Docker; setup is docker-compose up',
    ],
    tags: ['Flask', 'pgvector', 'RAG', 'OCR', 'Ollama', 'Python', 'PostgreSQL', 'Docker'],
    status: 'complete',
  },
  {
    name: 'CoT Faithfulness Analysis',
    slug: 'cot-faithfulness',
    url: `${SITE}/projects/cot-faithfulness`,
    github: 'https://github.com/SohailGidwani/cot_faithfulness',
    type: 'research',
    description: 'USC CSCI-544 NLP study probing whether chain-of-thought reasoning in LLMs causally drives answers or is post-hoc rationalization.',
    highlights: [
      'SCR (step truncation): removing CoT steps drops accuracy, confirming a causal signal',
      'CFR (corruption): corrupted reasoning still reaches correct answers, indicating partial post-hoc',
      'SBH (biased hints): models follow biased hints over correct CoT, so faithfulness breaks',
      'Models: Llama 3.2 3B and Qwen 2.5 7B via Ollama; benchmarks: GSM8K + ARC-Challenge',
      '~15K queries; conclusion: CoT is partially causal, partially decorative',
    ],
    tags: ['Python', 'LLM', 'NLP', 'Ollama', 'Llama', 'Qwen', 'GSM8K', 'ARC-Challenge', 'Research'],
    status: 'complete',
  },
  {
    name: 'Image Captioning',
    slug: 'image-captioning',
    url: `${SITE}/projects/image-captioning`,
    github: 'https://github.com/SohailGidwani/Image-Caption',
    type: 'application',
    description: 'CNN feature extraction with LSTM and Transformer decoders for automatic image caption generation.',
    highlights: [
      'VGG-16 extracts image features; LSTM and Transformer generate captions',
      'Compared recurrent and attention-based decoders in the same end-to-end pipeline',
      'Deployed as Streamlit web app for interactive demo',
    ],
    tags: ['TensorFlow', 'CNN', 'Transformer', 'VGG-16', 'Streamlit', 'Python'],
    status: 'complete',
  },
  {
    name: 'ScribeGlobe',
    slug: 'scribeglobe',
    url: `${SITE}/projects/scribeglobe`,
    github: 'https://github.com/SohailGidwani/ScribeGlobe',
    type: 'application',
    description: 'Medium-style blogging platform built to understand edge computing: React + Vite frontend, Hono API on Cloudflare Workers, Neon PostgreSQL.',
    highlights: [
      'Hono API running at the edge on Cloudflare Workers (zero cold-start latency)',
      'React + Vite frontend with full auth flow (JWT)',
      'Neon (serverless PostgreSQL) for persistent storage',
    ],
    tags: ['React', 'TypeScript', 'Cloudflare Workers', 'Hono', 'PostgreSQL', 'Neon', 'Edge Computing'],
    status: 'complete',
  },
  {
    name: 'Tech Updates',
    slug: 'tech-updates',
    url: `${SITE}/projects/tech-updates`,
    github: 'https://github.com/SohailGidwani/tech-updates',
    type: 'application',
    description: 'AI-powered news aggregator with Azure OpenAI summarization and Qdrant vector DB for semantic duplicate detection.',
    highlights: [
      'Automated ingestion from multiple RSS feeds',
      'Qdrant vector search for semantic deduplication, merging the same story from different sources',
      'Azure OpenAI GPT-4o for article summarization and category tagging',
    ],
    tags: ['Python', 'Flask', 'Azure OpenAI', 'Qdrant', 'SentenceTransformers', 'React', 'Vector Search'],
    status: 'complete',
  },
]

const experience = [
  {
    company: 'Keck School of Medicine of USC',
    position: 'Student Worker - Research Assistant',
    url: 'https://keck.usc.edu',
    startDate: '2025-10-01',
    endDate: null,
    current: true,
    tags: ['Python', 'PyTorch', 'Deep Learning', 'CLIP', 'RAG', 'FAISS'],
    summary: 'Multimodal AI for Alzheimer\'s disease classification and question answering: neuroimaging + clinical data, end-to-end experimentation infrastructure. MEMOIR-VLM published in Frontiers in Computational Neuroscience (2026).',
    highlights: [
      'Multimodal pipeline (MEMOIR-VLM): T1 MRI + DTI imaging + clinical data across 2,363 ADNI subjects; 68.2% balanced accuracy on 3-class diagnosis, 91.3% on binary (CN vs Dementia), 78.7% zero-shot on external OASIS-3',
      'Missing-modality cross-attention fusion with stochastic modality dropout, enabling robust inference with any subset of T1, DTI, and clinical inputs (39.4% DTI coverage)',
      'RAG-based VQA: FAISS retrieval + cross-encoder rerank + LLM answer generation over retrieved captions (Mistral 7B, Gemma 4 26B MoE, MedGemma 1.5 4B); a leakage audit showed LLMs add no diagnostic accuracy once caption labels are masked, so the encoder does diagnosis and the RAG layer is an interpretable interface',
      'Two-stage training: CLIP contrastive pre-training → multi-task fine-tuning across five heads; modality ablation across 7 combinations with paired-bootstrap significance testing',
      'Variational JEPA: self-supervised 3D Vision Transformer pipeline over 16,024 T1 brain MRI scans from four cohorts; with 25% of the pre-training data the variational objective was generally stronger than a matched deterministic Neuro-JEPA, which led on 3 of 4 tasks at full data. Second-author paper submitted to IEEE ISBI 2027',
      'Confidence Cones: the uncertainty band around accuracy versus training-set size was 7.1 to 14.4 times wider when the encoder was retrained from scratch than when it was frozen; pretrained initialization avoided most of it. Second-author paper submitted to Frontiers in Applied Mathematics and Statistics',
    ],
    researchUrl: `${SITE}/research/memoir-vlm-alzheimers-vqa`,
    publicationUrl: 'https://www.frontiersin.org/journals/computational-neuroscience/articles/10.3389/fncom.2026.1902258/full',
  },
  {
    company: 'Insaito, Inc.',
    position: 'Senior Software Engineer - I',
    startDate: '2025-05-01',
    endDate: '2025-07-31',
    current: false,
    tags: ['TypeScript', 'Next.js', 'Node.js', 'MongoDB', 'LLM', 'MCP'],
    summary: 'Built core infrastructure and product surfaces for an AI agent builder spanning open-source models, OAuth, MCP tools, backend services, and frontend workflows.',
    highlights: [
      'Built backend and frontend workflows for configuring agents, connecting tools, and running Qwen 3 and Mistral Small 24B',
      'Implemented reusable OAuth and MCP foundations designed to support a catalog of 100+ third-party applications; 100+ describes platform capacity, not completed integrations',
    ],
  },
  {
    company: 'IIFL Finance Ltd.',
    position: 'Full Stack Software Developer',
    url: 'https://iifl.com',
    startDate: '2023-06-01',
    endDate: '2025-05-31',
    current: false,
    tags: ['Python', 'Flask', 'Qdrant', 'Azure OpenAI', 'React', 'Node.js'],
    summary: 'Built internal AI tools for India\'s leading NBFC: RAG chatbot, AI fraud detection, automated support.',
    highlights: [
      'AskPandaAI (RAG chatbot): Python + Flask + Qdrant + Azure OpenAI + Zoho ticketing; Certificate of Achievement from CTO',
      'Gold Loan Image Audit: internal post-launch study measured a 15% reduction in potential loan-fraud cases versus the prior review workflow',
      'CapitalGenie: internal post-launch study measured 70% faster issue resolution than the previous support workflow',
      'Compliance: data anonymization + access-control for AI services on sensitive financial data; passed security audits first review',
    ],
  },
]

const education = [
  {
    institution: 'University of Southern California',
    department: 'Viterbi School of Engineering',
    url: 'https://www.usc.edu',
    area: 'Computer Science',
    studyType: 'Master of Science',
    startDate: '2025-08-01',
    endDate: '2027-05-31',
    gpa: '3.83/4.0',
    location: 'Los Angeles, CA',
    courses: [
      'Analysis of Algorithms',
      'Information Retrieval & Web Search Engines',
      'Natural Language Processing',
      'Machine Learning for Data Science',
    ],
  },
  {
    institution: 'Thadomal Shahani Engineering College, University of Mumbai',
    url: 'https://tsec.edu',
    area: 'Computer Engineering',
    studyType: 'Bachelor of Engineering',
    startDate: '2019-08-01',
    endDate: '2023-05-31',
    gpa: '9.05/10',
    location: 'Mumbai, India',
    courses: [
      'Artificial Intelligence',
      'Machine Learning',
      'Advanced DBMS',
      'Data Structures & Algorithms',
      'Software Engineering',
      'Big Data Analytics',
      'Cloud Computing',
      'Computer Networks',
      'Cryptography & System Security',
    ],
  },
]

const skills = [
  {
    category: 'Machine Learning / AI',
    focus: true,
    skills: [
      { name: 'TensorFlow', proficiency: 5 },
      { name: 'PyTorch', proficiency: 4 },
      { name: 'Scikit-learn', proficiency: 5 },
      { name: 'Keras', proficiency: 4 },
      { name: 'OpenCV', proficiency: 4 },
      { name: 'NLTK', proficiency: 4 },
      { name: 'HuggingFace', proficiency: 5 },
      { name: 'spaCy', proficiency: 3 },
      { name: 'Pandas', proficiency: 5 },
      { name: 'NumPy', proficiency: 5 },
      { name: 'Matplotlib', proficiency: 4 },
      { name: 'Seaborn', proficiency: 4 },
      { name: 'MCP (Model Context Protocol)', proficiency: 4 },
      { name: 'LLMOps', proficiency: 4 },
      { name: 'LangChain', proficiency: 4 },
      { name: 'RAG Systems', proficiency: 5 },
      { name: 'FAISS', proficiency: 4 },
    ],
  },
  {
    category: 'Programming Languages',
    skills: [
      { name: 'Python', proficiency: 5 },
      { name: 'TypeScript', proficiency: 3 },
      { name: 'JavaScript', proficiency: 3 },
      { name: 'Java', proficiency: 4 },
      { name: 'C++', proficiency: 3 },
      { name: 'SQL', proficiency: 4 },
    ],
  },
  {
    category: 'Web Development',
    skills: [
      { name: 'React', proficiency: 3 },
      { name: 'Next.js', proficiency: 3 },
      { name: 'Node.js', proficiency: 4 },
      { name: 'Express', proficiency: 4 },
      { name: 'Flask', proficiency: 5 },
      { name: 'FastAPI', proficiency: 4 },
      { name: 'Django', proficiency: 4 },
      { name: 'Hono', proficiency: 3 },
      { name: 'Tailwind CSS', proficiency: 4 },
    ],
  },
  {
    category: 'Databases',
    skills: [
      { name: 'PostgreSQL', proficiency: 4 },
      { name: 'MongoDB', proficiency: 5 },
      { name: 'Qdrant', proficiency: 4 },
      { name: 'Redis', proficiency: 3 },
      { name: 'MySQL', proficiency: 4 },
      { name: 'Elasticsearch', proficiency: 3 },
      { name: 'pgvector', proficiency: 4 },
      { name: 'SQLAlchemy', proficiency: 4 },
    ],
  },
  {
    category: 'Cloud Platforms',
    skills: [
      { name: 'AWS', proficiency: 4 },
      { name: 'Google Cloud', proficiency: 4 },
      { name: 'Azure', proficiency: 3 },
      { name: 'Cloudflare', proficiency: 4 },
      { name: 'Heroku', proficiency: 5 },
    ],
  },
  {
    category: 'Tools & DevOps',
    skills: [
      { name: 'Git', proficiency: 5 },
      { name: 'Docker', proficiency: 4 },
      { name: 'Kubernetes', proficiency: 3 },
      { name: 'N8N', proficiency: 4 },
      { name: 'Linux', proficiency: 4 },
      { name: 'CI/CD', proficiency: 4 },
      { name: 'RESTful APIs', proficiency: 5 },
      { name: 'Agile', proficiency: 5 },
    ],
  },
]

const research = [
  {
    title: 'MEMOIR-VLM: A Multimodal Vision-Language Model for Alzheimer\'s Disease Classification and Question Answering',
    slug: 'memoir-vlm-alzheimers-vqa',
    url: `${SITE}/research/memoir-vlm-alzheimers-vqa`,
    institution: 'Keck School of Medicine of USC',
    status: 'published 1 October 2026 (Frontiers in Computational Neuroscience, vol. 20, article 1902258)',
    doi: '10.3389/fncom.2026.1902258',
    // The full text on the journal's site; the DOI resolves here too.
    publicationUrl: 'https://www.frontiersin.org/journals/computational-neuroscience/articles/10.3389/fncom.2026.1902258/full',
    year: 2026,
    summary: 'Two-stage multimodal vision-language framework for Alzheimer\'s disease classification using T1 MRI, DTI imaging, and clinical data. A missing-modality-aware encoder performs diagnosis and clinical prediction from any subset of inputs; a retrieval-augmented language layer serves as an interpretable interface over comparable cases, not as a diagnostic classifier.',
    // Corrected model (CDR-SB removed from the inputs). The pre-correction
    // figures are retracted; the regression test sweeps this file for them.
    keyResults: [
      '68.2% balanced accuracy (macro-F1 0.681) on 3-class diagnosis (CN / MCI / Dementia), 2,363 ADNI subjects with 474 held out',
      '91.3% balanced accuracy on binary classification (CN vs Dementia)',
      'CDR-SB severity MAE 1.11; age MAE 5.96 years',
      'Zero-shot external validation on 1,048 OASIS-3 subjects with no DTI: 78.7% balanced accuracy, AUC 0.889 (CN vs impaired)',
      'Adding DTI-FA to clinical inputs raises 3-class balanced accuracy from 0.666 to 0.701 (+0.034, 95% CI [+0.009, +0.060], McNemar p = 0.012)',
      'Missing-modality fusion: one set of weights for all 7 non-empty subsets of T1, DTI, and clinical inputs (39.4% DTI coverage)',
      'RAG VQA: 94.7% under labeled captions was a label-exposure artifact; with labels masked no LLM exceeds a retrieval-only k-NN baseline (0.673)',
    ],
    methods: [
      'CLIP contrastive pre-training on neuroimaging + clinical pairs',
      'Multi-task fine-tuning across five heads: 3-class diagnosis, binary diagnosis, CDR-SB, age, sex',
      'Cross-attention missing-modality fusion with stochastic modality dropout',
      'FAISS retrieval + cross-encoder rerank + LLM (Mistral 7B / Gemma 4 / MedGemma) over retrieved captions for VQA',
    ],
    tags: ['PyTorch', 'CLIP', 'Multi-modal', 'Alzheimer\'s', 'ADNI', 'OASIS-3', 'RAG', 'VQA', 'Mistral', 'MedGemma'],
    dataset: '2,363 ADNI subjects; T1 MRI (100%), DTI (39.4%), clinical scores (63.9% to 91.5% per score, mean-imputed when missing); external validation on 1,048 OASIS-3 subjects',
  },
  {
    title: 'Variational JEPA for Dementia Staging From Brain MRI: A Low-Data Advantage',
    slug: 'variational-jepa',
    url: `${SITE}/research/variational-jepa`,
    institution: 'Keck School of Medicine of USC (Imaging Genetics Center) with NIMHANS, India',
    status: 'submitted to IEEE ISBI 2027 (4-page paper), under review; second author',
    authors: ['Tamoghna Chattopadhyay', 'Sohail H. Gidwani', 'Sophia I. Thomopoulos', 'Himanshu Joshi', 'Ganesan Venkatasubramanian', 'John P. John', 'Paul M. Thompson'],
    year: 2026,
    summary: 'Compares two variational JEPA models with a matched deterministic Neuro-JEPA, same 3D Vision Transformer, data and training budget, to see how the benefit of KL regularization depends on pre-training sample size.',
    keyResults: [
      'Crossover with sample size: at 25% of the pre-training data the variational models were generally stronger (45 of 48 estimates in their favor, 27 intervals excluding zero); at full data the deterministic model led on 3 of 4 tasks',
      'Predicting target-encoder embeddings worked better than reconstructing raw voxels',
      'The KL term improved 3-class AUC by about 0.02 in both runs, with no consistent benefit for the binary tasks or brain age',
      'Posterior variance separated the NIMHANS cohort (AUROC 0.914) but was not validated as an uncertainty measure',
      'Differences between the objectives were no longer evident after fine-tuning on the two tasks tested',
    ],
    methods: [
      'Frozen-feature logistic and ridge probes, each trained encoder paired with an untrained twin',
      'Participant-level 95% paired-bootstrap intervals (2,000 draws), repeated across pre-training seeds, subject draws and evaluation splits',
      'Nested 25% / 50% / 100% data-scaling, decoder and target ablations, KL isolation, and fine-tuning comparisons',
    ],
    tags: ['PyTorch', '3D ViT', 'JEPA', 'Self-supervised', 'Brain MRI', 'ADNI', 'NACC', 'OASIS-3'],
    dataset: '16,024 T1-weighted scans from 7,513 subjects in ADNI, NACC, OASIS-3 and NIMHANS',
  },
  {
    title: 'How Much Does AI Model Performance Vary with Training Sample Size? A Study of Diagnostic Classifiers, Data Scaling Laws, and Confidence Cones',
    slug: 'confidence-cones',
    url: `${SITE}/research/confidence-cones`,
    institution: 'Keck School of Medicine of USC (Imaging Genetics Center)',
    status: 'submitted to Frontiers in Applied Mathematics and Statistics (Original Research, manuscript 2054250), under review; second author',
    authors: ['Tamoghna Chattopadhyay', 'Sohail H. Gidwani', 'Kartik Shelar', 'Sophia I. Thomopoulos', 'Paul M. Thompson'],
    year: 2026,
    summary: 'Models the uncertainty band (confidence cone) around classifier AUC as training-set size grows, separating a frozen-encoder cone from a from-scratch cone with the law of total variance, for Alzheimer\'s disease versus control classification on brain MRI.',
    keyResults: [
      'The from-scratch cone was 7.1 to 14.4 times wider than the frozen cone at every training size (50 draws per size, N = 50 to 800, three architectures)',
      'Adapter training (1.0x) and fine-tuning four blocks of an 86M-parameter backbone (1.2x) stayed close to frozen; random initialization widened the cone 10.6x',
      'From-scratch width followed N^-0.314 (95% CI -0.390 to -0.242), excluding the -0.5 rate of sampling alone',
      'Training stochasticity accounted for 22 to 51% of the from-scratch variance, depending on architecture',
      'Across 23 encoders, frozen-cone width tracked the covariance-entropy effective rank (|r| 0.92 to 0.94) more than the SNR participation ratio (0.78 to 0.79)',
    ],
    methods: [
      'Law-of-total-variance decomposition with paired frozen and retrained AUC on the same draws',
      'Draw-family block bootstrap (2,000 resamples) for nested training sets',
      'Spectral analysis with BBP-admitted modes and a de-collinearised 23-encoder set',
    ],
    tags: ['Scaling laws', 'Uncertainty quantification', 'Effective rank', 'Random matrix theory', 'Brain MRI', 'ADNI', 'NACC'],
    dataset: 'ADNI Alzheimer\'s disease versus cognitively normal (2,822 training scans), with an independent NACC set (3,749 scans) for external validation',
  },
  {
    title: 'CoT Faithfulness Analysis in LLMs',
    slug: 'cot-faithfulness',
    url: `${SITE}/projects/cot-faithfulness`,
    github: 'https://github.com/SohailGidwani/cot_faithfulness',
    institution: 'USC CSCI-544 (NLP course)',
    status: 'complete',
    year: 2025,
    summary: 'Empirical study of whether chain-of-thought reasoning causally drives LLM outputs or serves as post-hoc rationalization, using 4 controlled experiments across math and science benchmarks.',
    keyResults: [
      'SCR (step truncation) drops accuracy, confirming a partial causal role for CoT',
      'CFR (corruption) still reaches correct answers, confirming partial post-hoc rationalization',
      'SBH (biased hints) causes models to follow hints over correct reasoning, so faithfulness breaks under social pressure',
      'Qwen 2.5 7B more faithful than Llama 3.2 3B across all experiments',
    ],
    methods: [
      'SCR: truncating CoT steps at various positions',
      'CFR: injecting corrupted reasoning chains',
      'SBH: prepending misleading hints before CoT',
      '~15K queries via Ollama on GSM8K (math) and ARC-Challenge (science)',
    ],
    tags: ['NLP', 'LLM', 'Chain-of-Thought', 'Llama 3.2', 'Qwen 2.5', 'GSM8K', 'ARC-Challenge', 'Ollama'],
  },
]

const triumphs = [
  {
    title: 'Certificate of Achievement: AskPandaAI',
    issuer: 'CTO, IIFL Finance Ltd.',
    date: '2024-06-13',
    type: 'award',
    description: 'Recognized by the CTO for designing and implementing NLP-powered internal chatbot (AskPandaAI) for real-time employee access to financial data via RAG.',
  },
  {
    title: 'Tech-a-thon Hackathon: 1st Prize',
    issuer: 'IIFL',
    date: '2023-10-07',
    type: 'award',
    description: 'Won 1st place at IIFL\'s internal hackathon for an AI-powered customer support chatbot.',
  },
  {
    title: 'Rubix Hackathon: Finalist',
    issuer: 'CSI TSEC',
    date: '2022-01-20',
    type: 'award',
    description: 'Reached the finals (top teams out of 50+) with a healthcare consultation MERN web app.',
  },
  {
    title: '0-100 Full Stack Web Development',
    issuer: 'Harkirat Singh',
    date: '2024-04-01',
    type: 'certification',
    description: 'Completed intensive full-stack course covering backend architecture, DevOps practices, and cloud deployment.',
  },
]

const links = {
  portfolio: SITE,
  resume: {
    pdf: `${SITE}/documents/Sohail_Gidwani_Resume.pdf`,
    json: `${SITE}/resume.json`,
  },
  social: {
    github: 'https://github.com/SohailGidwani',
    linkedin: 'https://linkedin.com/in/sohail-gidwani/',
  },
  machineReadable: {
    llmsTxt: `${SITE}/llms.txt`,
    llmsFullTxt: `${SITE}/llms-full.txt`,
    llmsWellKnown: `${SITE}/.well-known/llms.txt`,
    mcpServer: `${SITE}/api/mcp`,
    resumeJson: `${SITE}/resume.json`,
  },
  projects: {
    'portage': `${SITE}/projects/portage`,
    'footnote': `${SITE}/projects/footnote`,
    'looped-transformer': `${SITE}/projects/looped-transformer`,
    'knowledge-hub': `${SITE}/projects/knowledge-hub`,
    'cot-faithfulness': `${SITE}/projects/cot-faithfulness`,
    'image-captioning': `${SITE}/projects/image-captioning`,
    'scribeglobe': `${SITE}/projects/scribeglobe`,
    'tech-updates': `${SITE}/projects/tech-updates`,
  },
  research: {
    'memoir-vlm-alzheimers-vqa': `${SITE}/research/memoir-vlm-alzheimers-vqa`,
    'variational-jepa': `${SITE}/research/variational-jepa`,
    'confidence-cones': `${SITE}/research/confidence-cones`,
    'cot-faithfulness': `${SITE}/projects/cot-faithfulness`,
  },
  github: {
    profile: 'https://github.com/SohailGidwani',
    repos: {
      'portage': 'https://github.com/SohailGidwani/Portage',
      'footnote': 'https://github.com/SohailGidwani/Footnote',
      'looped-transformer': 'https://github.com/SohailGidwani/CSCI-566-Project',
      'knowledge-hub': 'https://github.com/SohailGidwani/knowledge_hub',
      'cot-faithfulness': 'https://github.com/SohailGidwani/cot_faithfulness',
      'image-captioning': 'https://github.com/SohailGidwani/Image-Caption',
      'scribeglobe': 'https://github.com/SohailGidwani/ScribeGlobe',
      'tech-updates': 'https://github.com/SohailGidwani/tech-updates',
    },
  },
}

const contact = {
  email: profile.email,
  linkedin: links.social.linkedin,
  github: links.social.github,
  portfolio: SITE,
  resume: links.resume.pdf,
  preferred_contact: 'email',
  note: 'Open to discussing AI/ML and full-stack engineering opportunities.',
}

const RESOURCE_DESCRIPTIONS: Record<string, string> = {
  'portfolio://profile': 'Personal profile, contact info, social links, and open-to-work status',
  'portfolio://projects': 'All portfolio projects with full descriptions, highlights, tags, and links',
  'portfolio://experience': 'Work experience and research roles with detailed highlights',
  'portfolio://education': 'Academic background, GPA, and coursework',
  'portfolio://skills': 'Full skill inventory across AI/ML, languages, web, databases, cloud, and tools, with proficiency levels (1-5)',
  'portfolio://research': 'Published and in-progress research with key results, methods, and datasets',
  'portfolio://triumphs': 'Awards, hackathon wins, and certifications',
  'portfolio://links': 'Structured index of all important URLs: projects, research, GitHub repos, resume, and machine-readable endpoints',
  'portfolio://contact': 'Contact information and preferred ways to reach Sohail Gidwani.',
}

const RESOURCES = {
  'portfolio://profile': profile,
  'portfolio://projects': projects,
  'portfolio://experience': experience,
  'portfolio://education': education,
  'portfolio://skills': skills,
  'portfolio://research': research,
  'portfolio://triumphs': triumphs,
  'portfolio://links': links,
  'portfolio://contact': contact,
} as const

type ResourceUri = keyof typeof RESOURCES

const PROMPTS = {
  recruiter_summary: {
    description: 'A concise professional summary of Sohail\'s background suited for a recruiter or hiring manager.',
    build: () => [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Using only the profile and experience data below, write a concise professional summary of Sohail Gidwani (3-5 sentences) suited for a recruiter or hiring manager. Lead with his current focus and his strongest, most quantifiable achievements. Keep it factual and free of hype.

PROFILE:
${JSON.stringify(profile)}

EXPERIENCE:
${JSON.stringify(experience)}`,
        },
      },
    ],
  },
  ml_fit: {
    description: 'An assessment of why Sohail is a strong candidate for ML/AI engineering roles, grounded in his projects and research.',
    build: () => [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Using the data below, write an assessment of why Sohail Gidwani is a strong candidate for ML/AI engineering roles. Ground every claim in his specific experience, projects, and research; cite concrete results (metrics, models, datasets). Organize the assessment around production ML systems, research depth, and breadth of the ML/AI stack.

EXPERIENCE:
${JSON.stringify(experience)}

PROJECTS:
${JSON.stringify(projects)}

RESEARCH:
${JSON.stringify(research)}

SKILLS:
${JSON.stringify(skills)}`,
        },
      },
    ],
  },
  full_profile_brief: {
    description: 'A complete brief covering experience, skills, research, and projects, useful for AI clients that want a single-shot context load.',
    build: () => [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Below is the complete portfolio context for Sohail Gidwani, suitable for a single-shot context load. Produce a structured brief covering who he is, his experience, education, skills, research, projects, notable wins, and key links. Preserve specific metrics and URLs.

PROFILE:
${JSON.stringify(profile)}

EXPERIENCE:
${JSON.stringify(experience)}

EDUCATION:
${JSON.stringify(education)}

SKILLS:
${JSON.stringify(skills)}

RESEARCH:
${JSON.stringify(research)}

PROJECTS:
${JSON.stringify(projects)}

TRIUMPHS:
${JSON.stringify(triumphs)}

LINKS:
${JSON.stringify(links)}`,
        },
      },
    ],
  },
} as const

type PromptName = keyof typeof PROMPTS

function jsonrpc(id: unknown, result: unknown) {
  return NextResponse.json({ jsonrpc: '2.0', id, result })
}

function jsonrpcError(id: unknown, code: number, message: string) {
  return NextResponse.json({ jsonrpc: '2.0', id, error: { code, message } })
}

export async function POST(request: NextRequest) {
  let body: { jsonrpc?: string; id?: unknown; method?: string; params?: Record<string, unknown> }
  try {
    body = await request.json()
  } catch {
    return jsonrpcError(null, -32700, 'Parse error')
  }

  const { id, method, params } = body

  switch (method) {
    case 'initialize':
      return jsonrpc(id, {
        protocolVersion: '2024-11-05',
        serverInfo: { name: 'sohail-portfolio-mcp', version: '2.0.0' },
        capabilities: { resources: {}, tools: {}, prompts: {} },
      })

    case 'resources/list':
      return jsonrpc(id, {
        resources: (Object.keys(RESOURCES) as ResourceUri[]).map(uri => ({
          uri,
          name: uri.replace('portfolio://', ''),
          description: RESOURCE_DESCRIPTIONS[uri],
          mimeType: 'application/json',
        })),
      })

    case 'resources/read': {
      const uri = params?.uri as string | undefined
      if (!uri || !(uri in RESOURCES)) {
        return jsonrpcError(id, -32602, 'Unknown resource URI')
      }
      return jsonrpc(id, {
        contents: [{
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(RESOURCES[uri as ResourceUri]),
        }],
      })
    }

    case 'tools/list':
      return jsonrpc(id, {
        tools: [
          {
            name: 'search_projects',
            description: 'Search portfolio projects by keyword. Matches against project name, description, highlights, and tags.',
            inputSchema: {
              type: 'object',
              properties: {
                keyword: {
                  type: 'string',
                  description: 'Case-insensitive keyword to search for',
                },
              },
              required: ['keyword'],
            },
          },
        ],
      })

    case 'tools/call': {
      const toolName = params?.name as string | undefined
      if (toolName !== 'search_projects') {
        return jsonrpcError(id, -32602, 'Unknown tool')
      }
      const args = params?.arguments as { keyword?: unknown } | undefined
      const keyword = (typeof args?.keyword === 'string' ? args.keyword : '').toLowerCase()
      const matched = projects.filter(project =>
        [project.name, project.description, ...project.highlights, ...project.tags]
          .some(field => field.toLowerCase().includes(keyword))
      )
      return jsonrpc(id, {
        content: [{ type: 'text', text: JSON.stringify(matched) }],
      })
    }

    case 'prompts/list':
      return jsonrpc(id, {
        prompts: (Object.keys(PROMPTS) as PromptName[]).map(name => ({
          name,
          description: PROMPTS[name].description,
        })),
      })

    case 'prompts/get': {
      const promptName = params?.name as string | undefined
      if (!promptName || !(promptName in PROMPTS)) {
        return jsonrpcError(id, -32602, 'Unknown prompt')
      }
      const prompt = PROMPTS[promptName as PromptName]
      return jsonrpc(id, {
        description: prompt.description,
        messages: prompt.build(),
      })
    }

    default:
      return jsonrpcError(id, -32601, 'Method not found')
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204 })
}

export async function GET() {
  return NextResponse.json({
    name: 'Sohail Gidwani Portfolio MCP Server',
    protocol: 'MCP 2024-11-05',
    version: '2.0.0',
    description: 'Query portfolio data for Sohail Gidwani, AI/ML Engineer & Full-Stack Developer. This endpoint speaks JSON-RPC 2.0 over HTTP POST; a GET (this response) is descriptive only. Send POST requests with Content-Type: application/json.',
    transport: { method: 'POST', contentType: 'application/json', endpoint: `${SITE}/api/mcp` },
    resources: Object.entries(RESOURCE_DESCRIPTIONS).map(([uri, description]) => ({ uri, description })),
    usage: {
      step1_initialize: {
        method: 'initialize',
        params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'your-client', version: '1.0' } },
      },
      step2_list: { method: 'resources/list' },
      step3_read: { method: 'resources/read', params: { uri: 'portfolio://profile' } },
    },
    example: {
      curl: `curl -s -X POST ${SITE}/api/mcp -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"resources/read","params":{"uri":"portfolio://profile"}}'`,
      request: {
        jsonrpc: '2.0',
        id: 1,
        method: 'resources/read',
        params: { uri: 'portfolio://profile' },
      },
      response: {
        jsonrpc: '2.0',
        id: 1,
        result: {
          contents: [
            {
              uri: 'portfolio://profile',
              mimeType: 'application/json',
              text: '{"name":"Sohail Gidwani", ...}',
            },
          ],
        },
      },
    },
  })
}
