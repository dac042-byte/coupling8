# Coupling - Project Collaboration Marketplace

A Tinder-style matching platform connecting technical and non-technical college students to collaborate on projects. Think "Fiverr meets Tinder" for ambitious students!

## Features

- **Swipe-Based Matching**: Tinder-style interface for discovering potential collaborators
- **Smart Matching**: Technical users only match with non-technical users and vice versa
- **Real-Time Chat**: Message your matches directly in-app
- **Dual Themes**: Switch between dark/purplish and light/pinkish themes
- **Detailed Profiles**:
  - Technical users: showcase skills, previous projects, and ratings
  - Non-technical users: present project ideas, timelines, equity, and payment offers
- **University-Focused**: Sign up with your university and country

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: SQLite3
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Authentication**: bcrypt, express-session
- **Architecture**: Single-server full-stack application

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd coupling8
```

2. Install dependencies
```bash
npm install
```

3. Seed the database with placeholder users
```bash
node seed.js
```

4. Start the server
```bash
npm start
```

5. Open your browser and navigate to `http://localhost:3000`

## Test Accounts

All test accounts use the password: `password123`

### Technical Users
- alex.chen@university.edu - Full-stack developer
- sarah.kim@college.edu - Mobile app developer
- marcus.rodriguez@tech.edu - Backend engineer
- emily.wang@university.edu - Data scientist
- david.patel@institute.edu - DevOps engineer
- jessica.brown@university.edu - Frontend developer

### Non-Technical Users
- michael.foster@business.edu - EduConnect platform
- olivia.martinez@design.edu - LocalCraft marketplace
- james.wilson@marketing.edu - FitSquad fitness app
- sophia.anderson@econ.edu - MoneyWise financial education
- ryan.thompson@journalism.edu - TruthChain journalism platform
- emma.garcia@sustainability.edu - GreenScore carbon tracking
- noah.lee@arts.edu - CollabBeat music collaboration

## How to Use

1. **Sign Up**: Create an account as either a technical or non-technical user
2. **Complete Your Profile**: Add relevant details about your skills or project idea
3. **Discover**: Swipe right on profiles you're interested in, left to pass
4. **Match**: When both users swipe right, it's a match!
5. **Chat**: Message your matches to discuss collaboration details

## Project Structure

```
coupling8/
├── server.js           # Main server and API endpoints
├── seed.js            # Database seeding script
├── package.json       # Dependencies and scripts
├── coupling.db        # SQLite database (created on first run)
├── public/
│   ├── index.html     # Sign in page
│   ├── signup.html    # Sign up page
│   ├── app.html       # Main application
│   ├── css/
│   │   └── styles.css # All styles and themes
│   └── js/
│       ├── theme.js   # Theme switching logic
│       ├── auth.js    # Sign in functionality
│       ├── signup.js  # Sign up functionality
│       └── app.js     # Main app logic (swipe, match, chat)
└── README.md
```

## Business Model Ideas (Not Yet Implemented)

- Limited swipes per week (premium for unlimited)
- "See who likes you" premium feature
- Advertisements
- Membership tiers ($2/month suggested)
- Feedback system for continuous improvement

## Future Enhancements

- [ ] Rating system for technical users
- [ ] Advanced search and filters
- [ ] Email notifications for matches
- [ ] Premium membership features
- [ ] Mobile app (React Native)
- [ ] High school student tier
- [ ] Privacy policy and terms of service
- [ ] Admin dashboard
- [ ] Analytics and reporting

## License

MIT

## Contributing

This is a student project. Feel free to fork and customize for your own use!
