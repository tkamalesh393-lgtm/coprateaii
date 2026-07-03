import { User, GrantSubmission, ReviewLog } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-1',
    email: 'applicant@corp.ai',
    name: 'Dr. Elena Rostova',
    role: 'applicant',
    organization: 'Neural Dynamics Labs',
  },
  {
    id: 'user-2',
    email: 'admin@corp.ai',
    name: 'Marcus Vance',
    role: 'admin',
    organization: 'Corporate AI Advisory Board',
  },
];

export const INITIAL_GRANTS: GrantSubmission[] = [
  {
    id: 'grant-1',
    applicantId: 'user-1',
    applicantName: 'Dr. Elena Rostova',
    organization: 'Neural Dynamics Labs',
    title: 'DeepGlow: Real-time Generative Radiance Fields for Medical Diagnostics',
    category: 'Computer Vision & Healthcare AI',
    budget: 150000,
    timeline: 12,
    abstract: 'Applying specialized neural radiance fields to synthesize hyper-accurate 3D tissue models in real-time from single-perspective standard MRI slices, slashing diagnostic render times by 85%.',
    detailedPitch: 'DeepGlow introduces a novel approach to medical imaging by leveraging neural radiance fields (NeRF) optimized for organic tissue. Traditional MRI scanning is expensive and stressful for patients, often requiring multiple sessions to capture high-resolution multi-angle slices. DeepGlow processes sparse inputs and reconstructs high-fidelity volumetric scans. This grant will fund clinical-grade simulation environments and GPU compute clusters to validate the model speed without compromising voxel precision.',
    keyDeliverables: [
      'High-fidelity NeRF pipeline for pediatric MRI datasets',
      'Integration plug-in for standard DICOM imaging software',
      'Phase-1 clinical trial simulation report with 98% accuracy matching standard scans'
    ],
    status: 'Approved',
    submittedAt: '2026-06-10T09:15:00-07:00',
    updatedAt: '2026-06-18T14:30:00-07:00'
  },
  {
    id: 'grant-2',
    applicantId: 'user-1',
    applicantName: 'Dr. Elena Rostova',
    organization: 'Neural Dynamics Labs',
    title: 'AetherNet: Decentralized Low-Latency Large Language Models for Edge Robotics',
    category: 'Edge Computing & NLP',
    budget: 220000,
    timeline: 18,
    abstract: 'Deploying sub-3B parameter customized models using 4-bit quantization on low-power ARM architecture to allow autonomous field drones to make real-time linguistic decisions without cloud network dependencies.',
    detailedPitch: 'AetherNet resolves the dependency of field autonomous robots on continuous, high-bandwidth cloud networks. In natural disaster zones or deep-underground research labs, connectivity is non-existent. AetherNet compresses state-of-the-art transformer architecture into small, low-power microcontrollers. By utilizing localized weights and optimized context windows, we achieve real-time speech and logical inference natively, unlocking high-tier command interpretation in remote environments.',
    keyDeliverables: [
      'Quantized weights compiler optimized for Cortex-M7 series chips',
      'Open-source dataset of rescue and exploratory tactical speech tokens',
      'Field prototype drone running native speech-command processing with under 45ms latency'
    ],
    status: 'Under Review',
    submittedAt: '2026-06-22T11:00:00-07:00',
    updatedAt: '2026-06-24T16:20:00-07:00'
  },
  {
    id: 'grant-3',
    applicantId: 'user-1',
    applicantName: 'Dr. Elena Rostova',
    organization: 'Neural Dynamics Labs',
    title: 'QuantOS: Reinforcement Learning Agents for Automated Multi-Cloud Orchestration',
    category: 'Autonomous Infrastructure',
    budget: 95000,
    timeline: 6,
    abstract: 'Training continuous action-space reinforcement learning policies to dynamically scale, partition, and relocate containerized microservices across hybrid multi-cloud configurations based on instantaneous utility pricing spikes.',
    detailedPitch: 'Modern enterprise microservices are deployed across a mix of AWS, GCP, Azure, and private datacenters. Tracking and predicting pricing tiers, ingress charges, and load demands manually is suboptimal. QuantOS is an automated infrastructure coordinator that uses custom actor-critic algorithms to execute live, sub-second migrations of non-stateful microservices, shaving operational expenses by up to 40% while respecting geographic latency constraints.',
    keyDeliverables: [
      'Reinforcement learning sandbox environment built with Kubernetes simulation',
      'Trained policy agent with multi-cloud egress cost predictive model',
      'Production-ready proxy router facilitating safe live migrations with zero packet loss'
    ],
    status: 'Needs Revision',
    submittedAt: '2026-06-15T10:00:00-07:00',
    updatedAt: '2026-06-20T13:45:00-07:00'
  }
];

export const INITIAL_REVIEWS: ReviewLog[] = [
  {
    id: 'rev-1',
    grantId: 'grant-1',
    statusFrom: 'Submitted',
    statusTo: 'Under Review',
    authorName: 'Marcus Vance',
    authorEmail: 'admin@corp.ai',
    comment: 'Fascinating methodology. Initial triage complete. Proceeding with technical advisory board evaluation.',
    timestamp: '2026-06-12T10:30:00-07:00'
  },
  {
    id: 'rev-2',
    grantId: 'grant-1',
    statusFrom: 'Under Review',
    statusTo: 'Approved',
    authorName: 'Marcus Vance',
    authorEmail: 'admin@corp.ai',
    comment: 'Approved for full phase-1 funding. The clinical simulation approach is highly rigorous, and the proposed dataset conforms entirely to ethical standards. Looking forward to the midterm deliverables.',
    timestamp: '2026-06-18T14:30:00-07:00'
  },
  {
    id: 'rev-3',
    grantId: 'grant-2',
    statusFrom: 'Submitted',
    statusTo: 'Under Review',
    authorName: 'Marcus Vance',
    authorEmail: 'admin@corp.ai',
    comment: 'Checking local memory constraints, 4-bit quantization error margins, and hardware target specifications. Will consult hardware lead.',
    timestamp: '2026-06-24T16:20:00-07:00'
  },
  {
    id: 'rev-4',
    grantId: 'grant-3',
    statusFrom: 'Submitted',
    statusTo: 'Under Review',
    authorName: 'Marcus Vance',
    authorEmail: 'admin@corp.ai',
    comment: 'Evaluating core safety policies for reinforcment learning agents in production-grade routing. Initial assessment looks promising.',
    timestamp: '2026-06-16T11:20:00-07:00'
  },
  {
    id: 'rev-5',
    grantId: 'grant-3',
    statusFrom: 'Under Review',
    statusTo: 'Needs Revision',
    authorName: 'Marcus Vance',
    authorEmail: 'admin@corp.ai',
    comment: 'Please provide detailed cloud infrastructure simulation metrics and clarify the budget allocation for ingress/egress compute costs. Additionally, the training protocol needs specific fail-safe guidelines in case of rewards instability.',
    timestamp: '2026-06-20T13:45:00-07:00'
  }
];

export const CATEGORIES = [
  'Computer Vision & Healthcare AI',
  'Edge Computing & NLP',
  'Autonomous Infrastructure',
  'Generative Media & Creativity',
  'AI Security & Cryptography',
  'Climate & Sustainability AI'
];
