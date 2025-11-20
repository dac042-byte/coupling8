const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
const db = new sqlite3.Database('./coupling.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: 'coupling-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      user_type TEXT NOT NULL CHECK(user_type IN ('technical', 'non-technical')),
      country TEXT NOT NULL,
      university TEXT NOT NULL,
      bio TEXT,
      profile_image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Technical user details
    db.run(`CREATE TABLE IF NOT EXISTS technical_profiles (
      user_id INTEGER PRIMARY KEY,
      skills TEXT,
      previous_projects TEXT,
      rating REAL DEFAULT 0.0,
      num_ratings INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Non-technical user details
    db.run(`CREATE TABLE IF NOT EXISTS nontechnical_profiles (
      user_id INTEGER PRIMARY KEY,
      project_idea TEXT NOT NULL,
      project_timeline TEXT NOT NULL,
      equity_offered TEXT,
      payment_offered TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Swipes table
    db.run(`CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      swiper_id INTEGER NOT NULL,
      swiped_id INTEGER NOT NULL,
      direction TEXT NOT NULL CHECK(direction IN ('left', 'right')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (swiper_id) REFERENCES users(id),
      FOREIGN KEY (swiped_id) REFERENCES users(id),
      UNIQUE(swiper_id, swiped_id)
    )`);

    // Matches table
    db.run(`CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user1_id INTEGER NOT NULL,
      user2_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user1_id) REFERENCES users(id),
      FOREIGN KEY (user2_id) REFERENCES users(id),
      UNIQUE(user1_id, user2_id)
    )`);

    // Messages table
    db.run(`CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,
      sender_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (match_id) REFERENCES matches(id),
      FOREIGN KEY (sender_id) REFERENCES users(id)
    )`);

    console.log('Database tables initialized');
  });
}

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// API Routes

// Sign up
app.post('/api/signup', async (req, res) => {
  const { email, password, name, userType, country, university, bio, skills, previousProjects, projectIdea, projectTimeline, equityOffered, paymentOffered } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (email, password, name, user_type, country, university, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [email, hashedPassword, name, userType, country, university, bio || ''],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.status(400).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: 'Error creating user' });
        }

        const userId = this.lastID;

        // Insert profile details based on user type
        if (userType === 'technical') {
          db.run(
            'INSERT INTO technical_profiles (user_id, skills, previous_projects) VALUES (?, ?, ?)',
            [userId, skills || '', previousProjects || ''],
            (err) => {
              if (err) {
                console.error('Error creating technical profile:', err);
              }
            }
          );
        } else {
          db.run(
            'INSERT INTO nontechnical_profiles (user_id, project_idea, project_timeline, equity_offered, payment_offered) VALUES (?, ?, ?, ?, ?)',
            [userId, projectIdea || '', projectTimeline || '', equityOffered || '', paymentOffered || ''],
            (err) => {
              if (err) {
                console.error('Error creating non-technical profile:', err);
              }
            }
          );
        }

        req.session.userId = userId;
        res.json({ success: true, userId });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Sign in
app.post('/api/signin', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    res.json({ success: true, userId: user.id, userType: user.user_type });
  });
});

// Sign out
app.post('/api/signout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Get current user
app.get('/api/user/current', requireAuth, (req, res) => {
  db.get('SELECT id, email, name, user_type, country, university, bio, profile_image FROM users WHERE id = ?', [req.session.userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }
    res.json(user);
  });
});

// Get potential matches (users to swipe on)
app.get('/api/matches/potential', requireAuth, (req, res) => {
  db.get('SELECT user_type FROM users WHERE id = ?', [req.session.userId], (err, currentUser) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }

    // Get opposite user type
    const oppositeType = currentUser.user_type === 'technical' ? 'non-technical' : 'technical';

    // Get users that haven't been swiped on yet
    const query = `
      SELECT u.id, u.name, u.user_type, u.country, u.university, u.bio, u.profile_image
      FROM users u
      WHERE u.user_type = ?
      AND u.id != ?
      AND u.id NOT IN (
        SELECT swiped_id FROM swipes WHERE swiper_id = ?
      )
      ORDER BY RANDOM()
      LIMIT 50
    `;

    db.all(query, [oppositeType, req.session.userId, req.session.userId], (err, users) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      // Get additional profile details for each user
      const promises = users.map(user => {
        return new Promise((resolve) => {
          if (user.user_type === 'technical') {
            db.get('SELECT * FROM technical_profiles WHERE user_id = ?', [user.id], (err, profile) => {
              resolve({ ...user, profile: profile || {} });
            });
          } else {
            db.get('SELECT * FROM nontechnical_profiles WHERE user_id = ?', [user.id], (err, profile) => {
              resolve({ ...user, profile: profile || {} });
            });
          }
        });
      });

      Promise.all(promises).then(results => {
        res.json(results);
      });
    });
  });
});

// Swipe on a user
app.post('/api/swipe', requireAuth, (req, res) => {
  const { swipedId, direction } = req.body;

  db.run(
    'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES (?, ?, ?)',
    [req.session.userId, swipedId, direction],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error recording swipe' });
      }

      // Check if it's a match (both users swiped right on each other)
      if (direction === 'right') {
        db.get(
          'SELECT * FROM swipes WHERE swiper_id = ? AND swiped_id = ? AND direction = ?',
          [swipedId, req.session.userId, 'right'],
          (err, reciprocalSwipe) => {
            if (reciprocalSwipe) {
              // Create a match
              const user1 = Math.min(req.session.userId, swipedId);
              const user2 = Math.max(req.session.userId, swipedId);

              db.run(
                'INSERT OR IGNORE INTO matches (user1_id, user2_id) VALUES (?, ?)',
                [user1, user2],
                function(err) {
                  if (err) {
                    console.error('Error creating match:', err);
                  }
                  res.json({ success: true, match: true, matchId: this.lastID });
                }
              );
            } else {
              res.json({ success: true, match: false });
            }
          }
        );
      } else {
        res.json({ success: true, match: false });
      }
    }
  );
});

// Get user's matches
app.get('/api/matches', requireAuth, (req, res) => {
  const query = `
    SELECT m.id as match_id, m.created_at,
           u.id, u.name, u.user_type, u.bio, u.profile_image
    FROM matches m
    JOIN users u ON (u.id = m.user1_id OR u.id = m.user2_id)
    WHERE (m.user1_id = ? OR m.user2_id = ?)
    AND u.id != ?
    ORDER BY m.created_at DESC
  `;

  db.all(query, [req.session.userId, req.session.userId, req.session.userId], (err, matches) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }
    res.json(matches);
  });
});

// Get messages for a match
app.get('/api/messages/:matchId', requireAuth, (req, res) => {
  const { matchId } = req.params;

  // Verify user is part of this match
  db.get(
    'SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
    [matchId, req.session.userId, req.session.userId],
    (err, match) => {
      if (err || !match) {
        return res.status(403).json({ error: 'Access denied' });
      }

      db.all(
        `SELECT m.*, u.name as sender_name
         FROM messages m
         JOIN users u ON m.sender_id = u.id
         WHERE m.match_id = ?
         ORDER BY m.created_at ASC`,
        [matchId],
        (err, messages) => {
          if (err) {
            return res.status(500).json({ error: 'Server error' });
          }
          res.json(messages);
        }
      );
    }
  );
});

// Send a message
app.post('/api/messages', requireAuth, (req, res) => {
  const { matchId, message } = req.body;

  // Verify user is part of this match
  db.get(
    'SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
    [matchId, req.session.userId, req.session.userId],
    (err, match) => {
      if (err || !match) {
        return res.status(403).json({ error: 'Access denied' });
      }

      db.run(
        'INSERT INTO messages (match_id, sender_id, message) VALUES (?, ?, ?)',
        [matchId, req.session.userId, message],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error sending message' });
          }

          res.json({
            success: true,
            messageId: this.lastID,
            senderId: req.session.userId,
            message,
            created_at: new Date().toISOString()
          });
        }
      );
    }
  );
});

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/app', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Coupling server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    console.log('\nDatabase connection closed');
    process.exit(0);
  });
});
