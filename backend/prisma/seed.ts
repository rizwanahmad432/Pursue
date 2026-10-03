import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const themes = [
  {
    name: 'Minimal',
    type: 'cv',
    previewImageUrl: null,
    isDefault: true,
  },
  {
    name: 'Academic',
    type: 'cv',
    previewImageUrl: null,
    isDefault: false,
  },
  {
    name: 'Modern',
    type: 'cv',
    previewImageUrl: null,
    isDefault: false,
  },
  {
    name: 'Compact',
    type: 'cv',
    previewImageUrl: null,
    isDefault: false,
  },
  {
    name: 'Modern',
    type: 'portfolio',
    previewImageUrl: null,
    isDefault: true,
  },
  {
    name: 'Classic',
    type: 'portfolio',
    previewImageUrl: null,
    isDefault: false,
  },
];

async function main() {
  console.log('Seeding themes...');

  for (const theme of themes) {
    const existingTheme = await prisma.theme.findFirst({
      where: {
        name: theme.name,
        type: theme.type,
      },
    });

    if (existingTheme) {
      await prisma.theme.update({
        where: { id: existingTheme.id },
        data: {
          isDefault: theme.isDefault,
          previewImageUrl: theme.previewImageUrl,
        },
      });
      console.log(`Updated theme: ${theme.name} (${theme.type})`);
    } else {
      await prisma.theme.create({
        data: theme,
      });
      console.log(`Created theme: ${theme.name} (${theme.type})`);
    }
  }

  console.log('Theme seeding completed successfully.');

  console.log('Seeding professors & publications...');
  const professorsData = [
    {
      name: 'Dr. Elena Rostova',
      email: 'erostova@cs.stanford.edu',
      university: 'Stanford University',
      country: 'United States',
      department: 'Computer Science Department',
      title: 'Associate Professor of Computer Science',
      websiteUrl: 'https://cs.stanford.edu',
      photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Leading the Robot Perception and Learning Lab at Stanford. Investigating foundation models for embodied robotics and multimodal visual reasoning.',
      researchInterests: ['Machine Learning', 'Computer Vision', 'Robotics'],
      papers: [
        {
          title: 'Diffusion Models for Robotic Visual Manipulation and Trajectory Synthesis',
          venue: 'CVPR',
          year: 2024,
          link: 'https://arxiv.org',
        },
        {
          title: 'Zero-Shot Cross-Embodiment Robot Learning at Scale',
          venue: 'NeurIPS',
          year: 2023,
          link: 'https://arxiv.org',
        },
        {
          title: 'Contrastive Visual Representations for Closed-Loop Manipulation Control',
          venue: 'ICRA',
          year: 2022,
          link: 'https://arxiv.org',
        },
      ],
    },
    {
      name: 'Prof. Marcus Vance',
      email: 'mvance@mit.edu',
      university: 'MIT',
      country: 'United States',
      department: 'Electrical Engineering & Computer Science',
      title: 'Professor of Electrical Engineering & CS',
      websiteUrl: 'https://www.csail.mit.edu',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Director of the Language & Cognition Group at CSAIL. Researching LLM reasoning capabilities, interpretability, and human-aligned interactive agents.',
      researchInterests: ['Artificial Intelligence', 'Natural Language Processing', 'Machine Learning'],
      papers: [
        {
          title: 'Long-Context Reasoning and Retrieval Dynamics in Modern Large Language Models',
          venue: 'ACL',
          year: 2024,
          link: 'https://arxiv.org',
        },
        {
          title: 'Direct Preference Optimization for Robust Mathematical Problem Solving',
          venue: 'NeurIPS',
          year: 2023,
          link: 'https://arxiv.org',
        },
        {
          title: 'Retrieval-Augmented Thought Chains for Multi-Hop Question Answering',
          venue: 'EMNLP',
          year: 2023,
          link: 'https://arxiv.org',
        },
      ],
    },
    {
      name: 'Dr. Ananya Sharma',
      email: 'sharma@eecs.berkeley.edu',
      university: 'UC Berkeley',
      country: 'United States',
      department: 'Department of Electrical Engineering & Computer Sciences',
      title: 'Assistant Professor',
      websiteUrl: 'https://eecs.berkeley.edu',
      photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Building energy-efficient runtime systems and distributed schedulers for planet-scale deep learning workloads and heterogeneous AI accelerators.',
      researchInterests: ['Computer Systems', 'Machine Learning', 'Distributed Systems'],
      papers: [
        {
          title: 'Accelerating LLM Serving via Speculative Pipeline Execution and Flash KV Cache',
          venue: 'OSDI',
          year: 2024,
          link: 'https://arxiv.org',
        },
        {
          title: 'Decentralized Training of Mixture-of-Experts across Spot Cloud Instances',
          venue: 'SOSP',
          year: 2023,
          link: 'https://arxiv.org',
        },
      ],
    },
    {
      name: 'Prof. David Chen',
      email: 'dchen@ri.cmu.edu',
      university: 'Carnegie Mellon University',
      country: 'United States',
      department: 'The Robotics Institute',
      title: 'Full Professor of Robotics',
      websiteUrl: 'https://www.ri.cmu.edu',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Pioneering legged locomotion and dynamic manipulation algorithms for rough terrain traversal and robotic search & rescue.',
      researchInterests: ['Robotics', 'Reinforcement Learning', 'Control Systems'],
      papers: [
        {
          title: 'Agile Quadruped Locomotion on Dynamic Extreme Terrain using Latent RL',
          venue: 'Science Robotics',
          year: 2024,
          link: 'https://science.org',
        },
        {
          title: 'Sim-to-Real Transfer with Contrastive Latent Dynamics Adaptation',
          venue: 'CoRL',
          year: 2023,
          link: 'https://arxiv.org',
        },
        {
          title: 'Model-Predictive Control with Deep Residual Networks for Bipedal Recovery',
          venue: 'IROS',
          year: 2022,
          link: 'https://arxiv.org',
        },
      ],
    },
    {
      name: 'Dr. Sarah Lindqvist',
      email: 'sarah.lindqvist@eng.ox.ac.uk',
      university: 'Oxford University',
      country: 'United Kingdom',
      department: 'Department of Engineering Science',
      title: 'Associate Professor in Computational Biomedicine',
      websiteUrl: 'https://www.eng.ox.ac.uk',
      photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Applying geometric deep learning and structural biology modeling to discover novel small molecule therapies and decipher protein-protein complexes.',
      researchInterests: ['Bioinformatics', 'Machine Learning', 'Computational Biology'],
      papers: [
        {
          title: 'Geometric Deep Learning for Cryo-EM Protein Structure Reconstruction',
          venue: 'Nature Methods',
          year: 2024,
          link: 'https://nature.com',
        },
        {
          title: 'Equivariant Graph Neural Networks for De Novo Molecular Scaffold Generation',
          venue: 'Bioinformatics',
          year: 2023,
          link: 'https://academic.oup.com',
        },
      ],
    },
    {
      name: 'Prof. Hiroshi Tanaka',
      email: 'tanaka@is.u-tokyo.ac.jp',
      university: 'University of Tokyo',
      country: 'Japan',
      department: 'Department of Information Science',
      title: 'Professor of Quantum Computing & Information Physics',
      websiteUrl: 'https://www.is.u-tokyo.ac.jp',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=256&h=256&fit=crop&crop=faces&q=80',
      bio: 'Investigating topological error-correcting codes, quantum algorithms for quantum chemistry simulation, and hybrid quantum-classical hardware compilers.',
      researchInterests: ['Quantum Computing', 'Physics', 'Computer Systems'],
      papers: [
        {
          title: 'Fault-Tolerant Quantum Circuit Compilation with 3D Topological Surface Codes',
          venue: 'PRX Quantum',
          year: 2024,
          link: 'https://journals.aps.org',
        },
        {
          title: 'Variational Quantum Algorithms for Strongly Correlated Electronic Systems',
          venue: 'Phys. Rev. A',
          year: 2023,
          link: 'https://journals.aps.org',
        },
      ],
    },
  ];

  for (const prof of professorsData) {
    const existing = await prisma.professor.findFirst({
      where: { name: prof.name, university: prof.university },
    });

    if (!existing) {
      const created = await prisma.professor.create({
        data: {
          name: prof.name,
          email: prof.email,
          university: prof.university,
          country: prof.country,
          department: prof.department,
          title: prof.title,
          bio: prof.bio,
          websiteUrl: prof.websiteUrl,
          photoUrl: prof.photoUrl,
          researchInterests: prof.researchInterests,
          researchFields: prof.researchInterests,
          papers: {
            create: prof.papers,
          },
        },
      });
      console.log(`Created professor: ${created.name} (${created.university})`);
    } else {
      await prisma.professor.update({
        where: { id: existing.id },
        data: {
          websiteUrl: existing.websiteUrl || prof.websiteUrl,
          photoUrl: existing.photoUrl || prof.photoUrl,
        },
      });
    }
  }

  console.log('Professor seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
