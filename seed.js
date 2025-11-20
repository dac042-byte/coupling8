const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const db = new sqlite3.Database('./coupling.db');

async function seedDatabase() {
  console.log('Starting database seeding...');

  // Technical users
  const technicalUsers = [
    {
      email: 'alex.chen@university.edu',
      password: 'password123',
      name: 'Alex Chen',
      country: 'United States',
      university: 'Stanford University',
      bio: 'Full-stack developer passionate about building scalable applications. Love working on challenging projects!',
      skills: 'React, Node.js, Python, PostgreSQL, AWS, Docker, Machine Learning',
      previousProjects: 'Built a real-time collaboration tool for 10k+ users\nDeveloped an AI-powered study assistant app\nCreated an open-source data visualization library with 500+ stars'
    },
    {
      email: 'sarah.kim@college.edu',
      name: 'Sarah Kim',
      password: 'password123',
      country: 'Canada',
      university: 'University of Toronto',
      bio: 'Mobile app developer and UI/UX enthusiast. Always excited to work on innovative projects!',
      skills: 'React Native, Flutter, Swift, Kotlin, Firebase, Figma, iOS/Android Development',
      previousProjects: 'Developed a fitness tracking app with 5k downloads\nBuilt a food delivery platform for local restaurants\nCreated a meditation app featured in App Store'
    },
    {
      email: 'marcus.rodriguez@tech.edu',
      name: 'Marcus Rodriguez',
      password: 'password123',
      country: 'Spain',
      university: 'Universidad Politécnica de Madrid',
      bio: 'Backend engineer who loves solving complex problems. Experienced with microservices and distributed systems.',
      skills: 'Java, Spring Boot, Kubernetes, MongoDB, Redis, GraphQL, System Design',
      previousProjects: 'Built a payment processing system handling $1M+ transactions\nDeveloped a real-time analytics dashboard for e-commerce\nCreated a microservices architecture for a SaaS platform'
    },
    {
      email: 'emily.wang@university.edu',
      name: 'Emily Wang',
      password: 'password123',
      country: 'Singapore',
      university: 'National University of Singapore',
      bio: 'Data scientist and ML engineer. Love turning data into actionable insights!',
      skills: 'Python, TensorFlow, PyTorch, Scikit-learn, Data Analysis, NLP, Computer Vision',
      previousProjects: 'Built a recommendation system for e-learning platform\nDeveloped sentiment analysis tool for social media\nCreated computer vision model for medical imaging'
    },
    {
      email: 'david.patel@institute.edu',
      name: 'David Patel',
      password: 'password123',
      country: 'India',
      university: 'Indian Institute of Technology Bombay',
      bio: 'DevOps engineer and cloud architecture expert. Passionate about automation and infrastructure.',
      skills: 'AWS, Azure, Terraform, Jenkins, Docker, Kubernetes, CI/CD, Linux',
      previousProjects: 'Reduced deployment time by 80% with automated CI/CD pipeline\nBuilt cloud infrastructure for startup serving 100k users\nCreated monitoring system reducing downtime by 95%'
    },
    {
      email: 'jessica.brown@university.edu',
      name: 'Jessica Brown',
      password: 'password123',
      country: 'United Kingdom',
      university: 'University of Cambridge',
      bio: 'Frontend developer with a keen eye for design and user experience.',
      skills: 'Vue.js, React, TypeScript, Tailwind CSS, SASS, Three.js, WebGL',
      previousProjects: 'Built an interactive 3D portfolio website\nDeveloped a real-time dashboard for IoT devices\nCreated a progressive web app for event management'
    }
  ];

  // Non-technical users
  const nontechnicalUsers = [
    {
      email: 'michael.foster@business.edu',
      name: 'Michael Foster',
      password: 'password123',
      country: 'United States',
      university: 'Harvard Business School',
      bio: 'Aspiring entrepreneur with a vision to revolutionize the education sector. Looking for a technical co-founder!',
      projectIdea: 'EduConnect: A platform connecting students with personalized tutors using AI matching algorithms. The platform will analyze learning styles, subject needs, and schedules to create perfect tutor-student pairs. We\'ll start with university students and expand to K-12.',
      projectTimeline: 'MVP in 3 months (basic matching system)\nBeta launch in 6 months (with 100 beta users)\nFull launch in 9 months (marketing push)\nBreak-even expected in 18 months',
      equityOffered: '15-25% equity',
      paymentOffered: 'No upfront payment, but revenue share of 5% once profitable'
    },
    {
      email: 'olivia.martinez@design.edu',
      name: 'Olivia Martinez',
      password: 'password123',
      country: 'Mexico',
      university: 'Universidad Nacional Autónoma de México',
      bio: 'Product designer with experience at top startups. Ready to launch my own venture!',
      projectIdea: 'LocalCraft: A marketplace for local artisans to sell handmade products globally. Features include AR try-on for jewelry, video stories from creators, and a sustainability tracker. Focus on ethical sourcing and fair trade.',
      projectTimeline: 'MVP in 4 months (basic marketplace)\nBeta with 50 artisans in 6 months\nFull launch in 10 months\nSeries A funding goal in 24 months',
      equityOffered: '20-30% equity for technical co-founder',
      paymentOffered: '$1000/month after seed funding (currently raising $50k)'
    },
    {
      email: 'james.wilson@marketing.edu',
      name: 'James Wilson',
      password: 'password123',
      country: 'Australia',
      university: 'University of Sydney',
      bio: 'Marketing expert with 5 years of experience. Have a killer app idea and marketing strategy ready!',
      projectIdea: 'FitSquad: A social fitness app where users form teams, compete in challenges, and earn rewards from fitness brands. Gamification meets health tracking with real prizes and brand partnerships already interested.',
      projectTimeline: 'MVP in 2 months (basic team features)\nBrand partnerships signed in 4 months\nPublic launch in 6 months\nProfitability in 12 months (via brand sponsorships)',
      equityOffered: '18-22% equity',
      paymentOffered: 'No payment initially, but $500/month after first brand partnership'
    },
    {
      email: 'sophia.anderson@econ.edu',
      name: 'Sophia Anderson',
      password: 'password123',
      country: 'Germany',
      university: 'Technical University of Munich',
      bio: 'Economics graduate passionate about FinTech. Want to make financial literacy accessible to everyone.',
      projectIdea: 'MoneyWise: A financial education platform gamifying money management for Gen Z. Features include budgeting challenges, investment simulations, and peer learning communities. Making finance fun and accessible!',
      projectTimeline: 'MVP in 3 months (budgeting tools)\nEducational content library in 5 months\nFull platform launch in 8 months\nPremium tier launch in 12 months',
      equityOffered: '25% equity',
      paymentOffered: 'Equity only, but can offer $750/month after pre-seed round (raising now)'
    },
    {
      email: 'ryan.thompson@journalism.edu',
      name: 'Ryan Thompson',
      password: 'password123',
      country: 'Ireland',
      university: 'Trinity College Dublin',
      bio: 'Journalist and content creator. Want to build the future of independent journalism.',
      projectIdea: 'TruthChain: A blockchain-based platform for independent journalism where readers directly support journalists. Features fact-checking, source verification, and micropayments. Fighting misinformation with technology!',
      projectTimeline: 'MVP in 4 months (basic platform)\nBlockchain integration in 6 months\nBeta with 20 journalists in 8 months\nPublic launch in 12 months',
      equityOffered: '20% equity for technical co-founder',
      paymentOffered: 'No payment until Series A, but have strong investor interest'
    },
    {
      email: 'emma.garcia@sustainability.edu',
      name: 'Emma Garcia',
      password: 'password123',
      country: 'Brazil',
      university: 'Universidade de São Paulo',
      bio: 'Environmental scientist on a mission to combat climate change through technology.',
      projectIdea: 'GreenScore: A carbon footprint tracking app that helps individuals and businesses measure and reduce their environmental impact. Features include barcode scanning for product sustainability, challenges, and offset programs with verified partners.',
      projectTimeline: 'MVP in 3 months (basic tracking)\nBarcode database in 5 months\nBusiness tier in 8 months\nCarbon offset partnerships in 10 months',
      equityOffered: '22% equity',
      paymentOffered: 'Equity only initially, $1000/month after seed funding (currently in talks)'
    },
    {
      email: 'noah.lee@arts.edu',
      name: 'Noah Lee',
      password: 'password123',
      country: 'South Korea',
      university: 'Seoul National University',
      bio: 'Music producer and artist. Want to revolutionize how artists collaborate and share revenue.',
      projectIdea: 'CollabBeat: A platform for musicians to collaborate remotely, with automatic royalty splitting using smart contracts. Features include real-time jamming, stem sharing, and integrated distribution to streaming platforms.',
      projectTimeline: 'MVP in 5 months (basic collaboration tools)\nSmart contract integration in 7 months\nBeta with 100 artists in 9 months\nFull launch with distribution partners in 12 months',
      equityOffered: '15-20% equity',
      paymentOffered: 'No upfront payment, 3% revenue share once live'
    }
  ];

  try {
    // Insert technical users
    for (const user of technicalUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (email, password, name, user_type, country, university, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [user.email, hashedPassword, user.name, 'technical', user.country, user.university, user.bio],
          function(err) {
            if (err) {
              console.log(`Skipping ${user.email} - already exists`);
              resolve();
            } else {
              const userId = this.lastID;
              console.log(`Created technical user: ${user.name}`);

              db.run(
                'INSERT INTO technical_profiles (user_id, skills, previous_projects, rating, num_ratings) VALUES (?, ?, ?, ?, ?)',
                [userId, user.skills, user.previousProjects, Math.random() * 2 + 3, Math.floor(Math.random() * 20) + 5],
                (err) => {
                  if (err) console.error('Error creating technical profile:', err);
                  resolve();
                }
              );
            }
          }
        );
      });
    }

    // Insert non-technical users
    for (const user of nontechnicalUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (email, password, name, user_type, country, university, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [user.email, hashedPassword, user.name, 'non-technical', user.country, user.university, user.bio],
          function(err) {
            if (err) {
              console.log(`Skipping ${user.email} - already exists`);
              resolve();
            } else {
              const userId = this.lastID;
              console.log(`Created non-technical user: ${user.name}`);

              db.run(
                'INSERT INTO nontechnical_profiles (user_id, project_idea, project_timeline, equity_offered, payment_offered) VALUES (?, ?, ?, ?, ?)',
                [userId, user.projectIdea, user.projectTimeline, user.equityOffered, user.paymentOffered],
                (err) => {
                  if (err) console.error('Error creating non-technical profile:', err);
                  resolve();
                }
              );
            }
          }
        );
      });
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\nYou can sign in with any of these accounts:');
    console.log('Password for all accounts: password123\n');
    console.log('Technical users:');
    technicalUsers.forEach(u => console.log(`  - ${u.email}`));
    console.log('\nNon-technical users:');
    nontechnicalUsers.forEach(u => console.log(`  - ${u.email}`));

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    db.close();
  }
}

seedDatabase();
