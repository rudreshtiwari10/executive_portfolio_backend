const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const AboutSection = require('../models/AboutSection');
const Expertise = require('../models/Expertise');
const Company = require('../models/Company');
const Achievement = require('../models/Achievement');
const Service = require('../models/Service');
const GlobalPresence = require('../models/GlobalPresence');
const LeadershipPhilosophy = require('../models/LeadershipPhilosophy');
const HeroSection = require('../models/HeroSection');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio-db')
  .then(() => console.log('MongoDB connected for seeding'))
  .catch((err) => console.error('MongoDB connection error:', err));

const seedData = async () => {
  try {
    console.log('Starting to seed CEO data...\n');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      AboutSection.deleteMany({}),
      Expertise.deleteMany({}),
      Company.deleteMany({}),
      Achievement.deleteMany({}),
      Service.deleteMany({}),
      GlobalPresence.deleteMany({}),
      LeadershipPhilosophy.deleteMany({}),
      HeroSection.deleteMany({})
    ]);
    console.log('✓ Existing data cleared\n');

    // 1. Hero Section
    console.log('Seeding Hero Section...');
    await HeroSection.create({
      name: 'Thakur Abhishek Singh',
      primaryRole: 'Founder & CEO',
      positioningLine: 'Driving global transformation through technology, education, and strategic consulting',
      companies: [
        { name: 'CountryEdu Private Limited', role: 'Founder & CEO' },
        { name: 'Abhishek & Company', role: 'Founder & CEO' }
      ],
      ctaButtons: [
        { text: 'Schedule Consultation', link: '#contact', type: 'primary' },
        { text: 'Explore Companies', link: '#projects', type: 'secondary' }
      ],
      isActive: true
    });
    console.log('✓ Hero Section created\n');

    // 2. About Section
    console.log('Seeding About Section...');
    await AboutSection.create({
      biography: `Thakur Abhishek Singh is a visionary entrepreneur and technology leader with a strong foundation in Cyber Security, holding both B.Tech and M.Tech degrees in the discipline. As the Founder and CEO of CountryEdu Private Limited and Abhishek & Company, he has been instrumental in driving innovation across the fields of IT Managed Services, EdTech, and Global Business Consulting.

With a deep understanding of software development and a passion for strategic growth hacking, Abhishek Singh has successfully led multiple ventures to remarkable milestones. His leadership emphasizes customer-centric innovation, helping clients achieve their business goals through tailored, technology-driven solutions.

Under his direction, both companies have established cross-country collaborations in the UAE, Canada, Australia, Europe, Hong Kong, and Malaysia, enabling global partnerships and expanding opportunities for clients and stakeholders alike.

With vast domain expertise and a commitment to excellence, Thakur Abhishek Singh continues to shape the future of technology and business consulting — empowering organizations to grow, innovate, and succeed in a competitive digital world.`,
      education: [
        {
          degree: 'M.Tech',
          field: 'Cyber Security',
          institution: 'Leading Technology Institute',
          year: '2018'
        },
        {
          degree: 'B.Tech',
          field: 'Cyber Security',
          institution: 'Premier Engineering College',
          year: '2015'
        }
      ],
      highlights: [
        'Certified Life Coach with proven track record',
        'Full Stack Developer with enterprise-scale expertise',
        'Education Mentor shaping future leaders',
        'Cyber Security Advisor to Fortune 500 companies',
        'Startup Accelerator Coach with 50+ successful ventures'
      ],
      profileImage: '/images/abhishek-singh.png',
      isActive: true
    });
    console.log('✓ About Section created\n');

    // 3. Expertise
    console.log('Seeding Expertise...');
    const expertises = [
      {
        title: 'Cyber Security Strategy',
        description: 'Enterprise-level security architecture, threat assessment, and comprehensive security solutions for organizations worldwide.',
        icon: '🔒',
        displayOrder: 1
      },
      {
        title: 'IT Managed Services',
        description: 'End-to-end IT infrastructure management, cloud solutions, and digital transformation services for global enterprises.',
        icon: '💻',
        displayOrder: 2
      },
      {
        title: 'EdTech Leadership',
        description: 'Revolutionary educational technology solutions that transform learning experiences and democratize access to quality education.',
        icon: '📚',
        displayOrder: 3
      },
      {
        title: 'Global Business Consulting',
        description: 'Strategic advisory services for international expansion, market entry, and sustainable business growth across continents.',
        icon: '🌐',
        displayOrder: 4
      },
      {
        title: 'Startup Acceleration',
        description: 'Comprehensive mentorship and strategic guidance for startups, from ideation to scaling and successful exits.',
        icon: '🚀',
        displayOrder: 5
      },
      {
        title: 'Growth Hacking & Marketing',
        description: 'Data-driven growth strategies, digital marketing excellence, and LinkedIn thought leadership for B2B success.',
        icon: '📈',
        displayOrder: 6
      },
      {
        title: 'Full Stack Development',
        description: 'Advanced software architecture and product development expertise across modern technology stacks and platforms.',
        icon: '⚡',
        displayOrder: 7
      },
      {
        title: 'Executive Mentorship',
        description: 'Leadership coaching and strategic mentorship for C-level executives and emerging business leaders.',
        icon: '🎯',
        displayOrder: 8
      }
    ];
    await Expertise.insertMany(expertises);
    console.log('✓ 8 Expertise items created\n');

    // 4. Companies
    console.log('Seeding Companies...');
    const companies = [
      {
        name: 'CountryEdu Private Limited',
        description: 'A pioneering EdTech and IT Managed Services company revolutionizing education and technology infrastructure across global markets. CountryEdu delivers innovative learning solutions and comprehensive IT services to educational institutions and enterprises.',
        services: [
          'EdTech Solutions',
          'Learning Management Systems',
          'IT Infrastructure Management',
          'Cloud Services',
          'Digital Transformation',
          'Enterprise Training'
        ],
        website: 'https://countryedu.com',
        logo: '/images/countryedu-logo.png',
        geographicReach: ['India', 'UAE', 'Canada', 'Australia', 'Europe', 'Hong Kong', 'Malaysia'],
        valueProposition: 'Empowering education through technology and delivering world-class IT managed services',
        displayOrder: 1
      },
      {
        name: 'Abhishek & Company',
        description: 'A premier global business consulting firm specializing in strategic advisory, cyber security, and organizational transformation. We partner with businesses to navigate complex challenges and achieve sustainable growth.',
        services: [
          'Business Strategy Consulting',
          'Cyber Security Advisory',
          'Market Entry Strategy',
          'Organizational Development',
          'Technology Consulting',
          'Executive Coaching'
        ],
        website: 'https://abhishekcompany.com',
        logo: '/images/abhishek-company-logo.png',
        geographicReach: ['Global Operations', 'UAE', 'Canada', 'Australia', 'Europe', 'Asia Pacific'],
        valueProposition: 'Transforming businesses through strategic insight and technology excellence',
        displayOrder: 2
      }
    ];
    await Company.insertMany(companies);
    console.log('✓ 2 Companies created\n');

    // 5. Global Presence
    console.log('Seeding Global Presence...');
    const globalPresence = [
      {
        country: 'United Arab Emirates',
        region: 'Middle East',
        flagEmoji: '🇦🇪',
        description: 'Strategic hub for Middle East operations with strong partnerships in Dubai and Abu Dhabi',
        partnerships: ['Technology firms', 'Educational institutions', 'Government initiatives'],
        displayOrder: 1
      },
      {
        country: 'Canada',
        region: 'North America',
        flagEmoji: '🇨🇦',
        description: 'Growing presence in Toronto and Vancouver with focus on EdTech and consulting services',
        partnerships: ['Canadian universities', 'Tech startups', 'Corporate enterprises'],
        displayOrder: 2
      },
      {
        country: 'Australia',
        region: 'Asia-Pacific',
        flagEmoji: '🇦🇺',
        description: 'Established operations in Sydney and Melbourne serving education and technology sectors',
        partnerships: ['Australian institutions', 'Technology partners', 'Business networks'],
        displayOrder: 3
      },
      {
        country: 'Europe',
        region: 'European Union',
        flagEmoji: '🇪🇺',
        description: 'Pan-European partnerships across UK, Germany, and Netherlands for business consulting',
        partnerships: ['European enterprises', 'Innovation hubs', 'Research institutions'],
        displayOrder: 4
      },
      {
        country: 'Hong Kong',
        region: 'East Asia',
        flagEmoji: '🇭🇰',
        description: 'Gateway to Asian markets with strong fintech and education technology presence',
        partnerships: ['Financial institutions', 'Tech companies', 'Educational bodies'],
        displayOrder: 5
      },
      {
        country: 'Malaysia',
        region: 'Southeast Asia',
        flagEmoji: '🇲🇾',
        description: 'Regional hub for ASEAN operations with focus on digital transformation projects',
        partnerships: ['Malaysian corporations', 'Government projects', 'Startup ecosystem'],
        displayOrder: 6
      }
    ];
    await GlobalPresence.insertMany(globalPresence);
    console.log('✓ 6 Global Presence locations created\n');

    // 6. Leadership Philosophy
    console.log('Seeding Leadership Philosophy...');
    const philosophies = [
      {
        title: 'Customer-Centric Innovation',
        description: 'Every decision, every strategy, and every solution is designed with the customer at its core. We believe in creating value that directly addresses client needs and exceeds expectations.',
        icon: '🎯',
        displayOrder: 1
      },
      {
        title: 'Technology-Driven Decision Making',
        description: 'Leveraging data analytics, emerging technologies, and digital insights to make informed strategic decisions that drive sustainable business growth.',
        icon: '💡',
        displayOrder: 2
      },
      {
        title: 'Sustainable Growth Over Shortcuts',
        description: 'Building lasting value through ethical practices, long-term thinking, and sustainable business models that benefit all stakeholders.',
        icon: '🌱',
        displayOrder: 3
      },
      {
        title: 'Long-Term Partnerships',
        description: 'Fostering enduring relationships based on trust, mutual growth, and shared success rather than transactional engagements.',
        icon: '🤝',
        displayOrder: 4
      }
    ];
    await LeadershipPhilosophy.insertMany(philosophies);
    console.log('✓ 4 Leadership Philosophy items created\n');

    // 7. Achievements
    console.log('Seeding Achievements...');
    const achievements = [
      {
        title: 'Founded Two Successful Companies',
        description: 'Established and scaled CountryEdu Private Limited and Abhishek & Company to serve clients across 6 continents',
        category: 'business',
        year: '2018',
        displayOrder: 1
      },
      {
        title: 'Expanded to 6+ Global Markets',
        description: 'Successfully established operations in UAE, Canada, Australia, Europe, Hong Kong, and Malaysia',
        category: 'business',
        year: '2020',
        displayOrder: 2
      },
      {
        title: 'M.Tech in Cyber Security',
        description: 'Completed advanced degree in Cyber Security from premier technology institute',
        category: 'education',
        year: '2018',
        displayOrder: 3
      },
      {
        title: 'Certified Life Coach',
        description: 'Professional certification in life coaching and executive mentorship',
        category: 'education',
        year: '2019',
        displayOrder: 4
      },
      {
        title: 'Mentored 50+ Startups',
        description: 'Provided strategic guidance and acceleration support to over 50 early-stage startups',
        category: 'partnership',
        year: '2021',
        displayOrder: 5
      },
      {
        title: 'Built Cross-Continental Teams',
        description: 'Developed and managed distributed teams across multiple time zones and cultures',
        category: 'business',
        year: '2022',
        displayOrder: 6
      },
      {
        title: 'Technology Innovation Awards',
        description: 'Recognition for innovative EdTech solutions and digital transformation initiatives',
        category: 'technology',
        year: '2023',
        displayOrder: 7
      }
    ];
    await Achievement.insertMany(achievements);
    console.log('✓ 7 Achievements created\n');

    // 8. Services
    console.log('Seeding Services...');
    const services = [
      {
        title: 'Business & Growth Consulting',
        description: 'Strategic advisory services for business expansion, market entry, and sustainable growth',
        icon: '📊',
        features: [
          'Market Analysis & Strategy',
          'Business Model Innovation',
          'Growth Hacking Strategies',
          'Performance Optimization',
          'Digital Transformation'
        ],
        category: 'consulting',
        displayOrder: 1
      },
      {
        title: 'Cyber Security Advisory',
        description: 'Comprehensive security assessment, strategy development, and implementation guidance',
        icon: '🔐',
        features: [
          'Security Architecture Design',
          'Threat Assessment & Mitigation',
          'Compliance & Governance',
          'Security Training & Awareness',
          'Incident Response Planning'
        ],
        category: 'technology',
        displayOrder: 2
      },
      {
        title: 'EdTech Strategy & Implementation',
        description: 'Educational technology solutions and digital learning transformation',
        icon: '🎓',
        features: [
          'Learning Platform Development',
          'Curriculum Digitization',
          'Student Engagement Solutions',
          'Analytics & Insights',
          'Teacher Training Programs'
        ],
        category: 'education',
        displayOrder: 3
      },
      {
        title: 'Startup Acceleration & Mentorship',
        description: 'End-to-end support for startups from ideation to scaling and funding',
        icon: '🚀',
        features: [
          'Business Model Validation',
          'Go-to-Market Strategy',
          'Fundraising Support',
          'Team Building Guidance',
          'Scaling Operations'
        ],
        category: 'advisory',
        displayOrder: 4
      },
      {
        title: 'Marketing & LinkedIn Strategy',
        description: 'Personal branding, thought leadership, and B2B marketing excellence',
        icon: '📱',
        features: [
          'LinkedIn Profile Optimization',
          'Content Strategy & Creation',
          'Personal Brand Development',
          'Lead Generation Campaigns',
          'Social Selling Training'
        ],
        category: 'consulting',
        displayOrder: 5
      }
    ];
    await Service.insertMany(services);
    console.log('✓ 5 Services created\n');

    console.log('\n✅ All CEO data seeded successfully!');
    console.log('\nSummary:');
    console.log('- 1 Hero Section');
    console.log('- 1 About Section with biography and education');
    console.log('- 8 Expertise areas');
    console.log('- 2 Companies');
    console.log('- 6 Global Presence locations');
    console.log('- 4 Leadership Philosophy principles');
    console.log('- 7 Achievements');
    console.log('- 5 Services\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run the seed function
seedData();
