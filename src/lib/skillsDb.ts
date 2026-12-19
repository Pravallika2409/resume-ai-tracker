// A curated skills knowledge base used for skill extraction and gap analysis.
// Each skill has aliases (case-insensitive substring matches) and a category.

export interface SkillDef {
  name: string;
  aliases: string[];
  category: 'technical' | 'soft' | 'tool' | 'cloud' | 'framework' | 'language' | 'database' | 'methodology';
  importance: 'High' | 'Medium' | 'Low';
}

export const SKILLS_DB: SkillDef[] = [
  // Languages
  { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'], category: 'language', importance: 'High' },
  { name: 'TypeScript', aliases: ['typescript', 'ts'], category: 'language', importance: 'High' },
  { name: 'Python', aliases: ['python', 'py'], category: 'language', importance: 'High' },
  { name: 'Java', aliases: ['java'], category: 'language', importance: 'High' },
  { name: 'C++', aliases: ['c++', 'cpp'], category: 'language', importance: 'Medium' },
  { name: 'C#', aliases: ['c#', 'csharp', '.net'], category: 'language', importance: 'Medium' },
  { name: 'Go', aliases: ['golang', 'go lang'], category: 'language', importance: 'Medium' },
  { name: 'Rust', aliases: ['rust'], category: 'language', importance: 'Medium' },
  { name: 'Ruby', aliases: ['ruby'], category: 'language', importance: 'Low' },
  { name: 'PHP', aliases: ['php'], category: 'language', importance: 'Low' },
  { name: 'Swift', aliases: ['swift'], category: 'language', importance: 'Medium' },
  { name: 'Kotlin', aliases: ['kotlin'], category: 'language', importance: 'Medium' },
  { name: 'SQL', aliases: ['sql'], category: 'language', importance: 'High' },
  { name: 'HTML', aliases: ['html', 'html5'], category: 'language', importance: 'Medium' },
  { name: 'CSS', aliases: ['css', 'css3'], category: 'language', importance: 'Medium' },
  { name: 'Shell', aliases: ['bash', 'shell', 'sh', 'zsh'], category: 'language', importance: 'Low' },

  // Frontend frameworks
  { name: 'React', aliases: ['react', 'reactjs', 'react.js'], category: 'framework', importance: 'High' },
  { name: 'Next.js', aliases: ['next.js', 'nextjs', 'next js'], category: 'framework', importance: 'High' },
  { name: 'Vue', aliases: ['vue', 'vue.js', 'vuejs'], category: 'framework', importance: 'Medium' },
  { name: 'Angular', aliases: ['angular', 'angularjs'], category: 'framework', importance: 'Medium' },
  { name: 'Svelte', aliases: ['svelte', 'sveltekit'], category: 'framework', importance: 'Low' },
  { name: 'Redux', aliases: ['redux'], category: 'framework', importance: 'Medium' },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], category: 'framework', importance: 'Low' },
  { name: 'Bootstrap', aliases: ['bootstrap'], category: 'framework', importance: 'Low' },
  { name: 'Sass', aliases: ['sass', 'scss'], category: 'framework', importance: 'Low' },

  // Backend frameworks
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node'], category: 'framework', importance: 'High' },
  { name: 'Express', aliases: ['express', 'express.js'], category: 'framework', importance: 'Medium' },
  { name: 'Django', aliases: ['django'], category: 'framework', importance: 'Medium' },
  { name: 'Flask', aliases: ['flask'], category: 'framework', importance: 'Low' },
  { name: 'FastAPI', aliases: ['fastapi'], category: 'framework', importance: 'Low' },
  { name: 'Spring Boot', aliases: ['spring boot', 'spring'], category: 'framework', importance: 'Medium' },
  { name: 'Rails', aliases: ['rails', 'ruby on rails'], category: 'framework', importance: 'Low' },
  { name: 'NestJS', aliases: ['nestjs', 'nest.js'], category: 'framework', importance: 'Low' },

  // Databases
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres', 'psql'], category: 'database', importance: 'High' },
  { name: 'MySQL', aliases: ['mysql'], category: 'database', importance: 'Medium' },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo'], category: 'database', importance: 'Medium' },
  { name: 'Redis', aliases: ['redis'], category: 'database', importance: 'Medium' },
  { name: 'SQLite', aliases: ['sqlite'], category: 'database', importance: 'Low' },
  { name: 'DynamoDB', aliases: ['dynamodb'], category: 'database', importance: 'Medium' },
  { name: 'Elasticsearch', aliases: ['elasticsearch', 'elastic search'], category: 'database', importance: 'Low' },
  { name: 'Supabase', aliases: ['supabase'], category: 'database', importance: 'Low' },
  { name: 'Firebase', aliases: ['firebase'], category: 'database', importance: 'Low' },

  // Cloud / DevOps
  { name: 'AWS', aliases: ['aws', 'amazon web services'], category: 'cloud', importance: 'High' },
  { name: 'Azure', aliases: ['azure', 'microsoft azure'], category: 'cloud', importance: 'Medium' },
  { name: 'GCP', aliases: ['gcp', 'google cloud'], category: 'cloud', importance: 'Medium' },
  { name: 'Docker', aliases: ['docker'], category: 'tool', importance: 'High' },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'], category: 'tool', importance: 'High' },
  { name: 'Terraform', aliases: ['terraform'], category: 'tool', importance: 'Medium' },
  { name: 'CI/CD', aliases: ['ci/cd', 'ci cd', 'continuous integration', 'continuous deployment', 'github actions', 'jenkins', 'gitlab ci'], category: 'methodology', importance: 'Medium' },
  { name: 'Serverless', aliases: ['serverless', 'lambda'], category: 'cloud', importance: 'Low' },

  // Tools
  { name: 'Git', aliases: ['git', 'github', 'gitlab'], category: 'tool', importance: 'Medium' },
  { name: 'REST API', aliases: ['rest', 'rest api', 'restful'], category: 'methodology', importance: 'High' },
  { name: 'GraphQL', aliases: ['graphql'], category: 'methodology', importance: 'Medium' },
  { name: 'gRPC', aliases: ['grpc'], category: 'methodology', importance: 'Low' },
  { name: 'WebSocket', aliases: ['websocket', 'websockets'], category: 'methodology', importance: 'Low' },
  { name: 'Webpack', aliases: ['webpack'], category: 'tool', importance: 'Low' },
  { name: 'Vite', aliases: ['vite'], category: 'tool', importance: 'Low' },
  { name: 'Jest', aliases: ['jest'], category: 'tool', importance: 'Medium' },
  { name: 'Cypress', aliases: ['cypress'], category: 'tool', importance: 'Low' },
  { name: 'Playwright', aliases: ['playwright'], category: 'tool', importance: 'Low' },
  { name: 'Figma', aliases: ['figma'], category: 'tool', importance: 'Low' },

  // Data / AI
  { name: 'Machine Learning', aliases: ['machine learning', 'ml', 'ml models'], category: 'technical', importance: 'High' },
  { name: 'Deep Learning', aliases: ['deep learning', 'neural networks', 'neural network'], category: 'technical', importance: 'Medium' },
  { name: 'NLP', aliases: ['nlp', 'natural language processing'], category: 'technical', importance: 'Medium' },
  { name: 'TensorFlow', aliases: ['tensorflow', 'tf'], category: 'framework', importance: 'Medium' },
  { name: 'PyTorch', aliases: ['pytorch'], category: 'framework', importance: 'Medium' },
  { name: 'Pandas', aliases: ['pandas'], category: 'framework', importance: 'Medium' },
  { name: 'NumPy', aliases: ['numpy'], category: 'framework', importance: 'Low' },
  { name: 'Data Analysis', aliases: ['data analysis', 'data analytics', 'analyzing data'], category: 'technical', importance: 'High' },
  { name: 'Data Visualization', aliases: ['data visualization', 'data viz', 'tableau', 'powerbi', 'power bi'], category: 'technical', importance: 'Medium' },
  { name: 'Statistics', aliases: ['statistics', 'statistical'], category: 'technical', importance: 'Medium' },
  { name: 'ETL', aliases: ['etl', 'extract transform load'], category: 'technical', importance: 'Medium' },
  { name: 'Big Data', aliases: ['big data', 'spark', 'hadoop', 'kafka'], category: 'technical', importance: 'Medium' },

  // Methodologies
  { name: 'Agile', aliases: ['agile', 'scrum', 'kanban'], category: 'methodology', importance: 'Medium' },
  { name: 'Microservices', aliases: ['microservices', 'microservice', 'micro-services'], category: 'methodology', importance: 'Medium' },
  { name: 'TDD', aliases: ['tdd', 'test driven development', 'test-driven'], category: 'methodology', importance: 'Low' },
  { name: 'OOP', aliases: ['oop', 'object oriented', 'object-oriented'], category: 'methodology', importance: 'Medium' },
  { name: 'System Design', aliases: ['system design', 'system architecture', 'scalability', 'scalable'], category: 'technical', importance: 'High' },

  // Soft skills
  { name: 'Leadership', aliases: ['leadership', 'lead a team', 'led team', 'team lead'], category: 'soft', importance: 'High' },
  { name: 'Communication', aliases: ['communication', 'communicate', 'communicating'], category: 'soft', importance: 'High' },
  { name: 'Teamwork', aliases: ['teamwork', 'collaboration', 'collaborate', 'team player', 'cross-functional'], category: 'soft', importance: 'High' },
  { name: 'Problem Solving', aliases: ['problem solving', 'problem-solving', 'troubleshoot', 'troubleshooting'], category: 'soft', importance: 'High' },
  { name: 'Critical Thinking', aliases: ['critical thinking', 'analytical', 'analysis'], category: 'soft', importance: 'Medium' },
  { name: 'Time Management', aliases: ['time management', 'prioritization', 'prioritize'], category: 'soft', importance: 'Medium' },
  { name: 'Adaptability', aliases: ['adaptability', 'adaptable', 'flexible', 'flexibility'], category: 'soft', importance: 'Medium' },
  { name: 'Creativity', aliases: ['creativity', 'creative', 'innovation', 'innovative'], category: 'soft', importance: 'Medium' },
  { name: 'Mentorship', aliases: ['mentor', 'mentorship', 'mentoring', 'mentored'], category: 'soft', importance: 'Low' },
  { name: 'Project Management', aliases: ['project management', 'project manager', 'pm', 'stakeholder'], category: 'soft', importance: 'High' },
  { name: 'Presentation', aliases: ['presentation', 'presenting', 'public speaking'], category: 'soft', importance: 'Low' },
  { name: 'Negotiation', aliases: ['negotiation', 'negotiate'], category: 'soft', importance: 'Low' },
];

export const SOFT_SKILL_NAMES = new Set(SKILLS_DB.filter((s) => s.category === 'soft').map((s) => s.name));
