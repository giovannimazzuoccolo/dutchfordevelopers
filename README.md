# 🇳🇱 Dutch for Developers

An interactive learning platform designed to help developers learn Dutch through engaging games, structured lessons, and real-world content. Built with modern web technologies for a smooth and enjoyable learning experience.

## 📚 About the Project

Dutch for Developers is a comprehensive educational platform that combines gamification with traditional learning methods. Whether you're a complete beginner or looking to improve your Dutch language skills, this platform offers:

- **Interactive Games**: Learn while playing games like Memory, Detective, Passport, and more
- **Structured Lessons**: Progressive learning modules covering grammar, vocabulary, and language fundamentals
- **Reading Content**: Curated articles and resources to improve reading comprehension
- **Progress Tracking**: Dashboard to monitor your learning journey and track scores
- **User Authentication**: Personalized learning experience with account management

## 🛠️ Technology Stack

### Frontend

- **Nuxt 3**: Modern Vue.js framework for server-side rendering and static site generation
- **Vue 3**: Progressive JavaScript framework for building user interfaces
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **TypeScript**: Type-safe JavaScript for better code quality and developer experience
- **SSR data fetching**: list data (courses, games, articles) is fetched via `useAsyncData` backed by Pinia stores using `useRequestFetch`, so it is included in the server-rendered HTML — fetch in `onMounted` alone leaves empty markup for crawlers and no-JS clients

### Backend & Database

- **Nuxt Server Routes**: Server-side API built into Nuxt
- **Prisma**: Modern ORM for database management and migrations (courses and user progress are persisted via `Course` and `CourseUser` models; the `/api/courses/joined` route returns a `isRead` flag computed from the join table)
- **PostgreSQL**: Primary database (local instance via `docker-compose.yml`, configured through `DATABASE_URL`), accessed via Prisma with `@prisma/adapter-pg`
- **NextAuth**: Authentication and session management
- **SQLite (content index only)**: `@nuxt/content` uses `better-sqlite3` internally for its content index (`.data/content/contents.sqlite`) — app data lives in PostgreSQL, not SQLite

### Development & Testing

- **Vitest**: Fast unit testing framework
- **FontAwesome**: Icon library for UI elements
- **Pinia**: State management library
- **ts-node**: TypeScript execution for Node.js scripts

### Infrastructure

- **Docker**: Containerization for consistent deployment environments

## 🚀 Getting Started

### Prerequisites

- Node.js 24+
- npm, pnpm, or yarn
- Docker (for the local PostgreSQL instance)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/giovannimazzuoccolo/dutchfordevelopers.git
cd dutchfordevelopers
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables (create a `.env` file):

```bash
# PostgreSQL connection (matches docker-compose.yml defaults)
DATABASE_URL="postgresql://postgres:password@localhost:5432/dutchfordevelopers_dev?schema=public"
# Add your authentication provider configuration (see .env for the full list)
```

4. Start PostgreSQL and set up the database:

```bash
docker compose up -d
npm run prisma:generate
npx prisma migrate dev
npm run seed:games
npm run seed:courses
```

### Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

### Build for Production

Build the application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Testing

Run tests:

```bash
npm run test
```

Run tests in watch mode:

```bash
npm run test:watch
```

> **Troubleshooting:** if `npm run test` fails with
> `was compiled against a different Node.js version (NODE_MODULE_VERSION ...)`
> for `better_sqlite3.node`, the `@nuxt/content` native module was built for a
> different Node version. Rebuild it with:
>
> ```bash
> npm rebuild better-sqlite3
> ```

## 📁 Project Structure

```
├── components/          # Vue components (games, UI, pages sections)
├── pages/              # Nuxt pages (routes)
├── layouts/            # Page layouts
├── server/             # Server-side code (API routes)
├── store/              # Pinia state management
├── content/            # Educational content (lessons, games data)
├── plugins/            # Nuxt plugins (auth, fontawesome, etc.)
├── utils/              # Utility functions
├── prisma/             # Database schema and migrations
├── public/             # Static assets
└── enums/              # TypeScript enums
```

## 🎮 Game Modules

- **Memory**: Classic memory card matching game
- **Detective**: Word detective puzzle game
- **Passport**: Language passport game
- **Bijvoeglijk**: Adjective learning game
- **De/Het**: Grammar article learning game
- **Fiets of Sofa**: Decide whether Daan's weather small talk means cycling weather or sofa weather.

## 📖 Learning Content

Structured lessons covering:

- Nouns
- Verbs
- Adjectives
- Adverbs
- Pronouns
- Prepositions
- Conjunctions
- Numbers

Courses are now fetched from the database using Prisma; each course also exposes a per‑user “read” attribute so the frontend knows which lessons have been completed.

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Setting Up Your Development Environment

1. Fork the repository
2. Create a feature branch:

```bash
git checkout -b feature/your-feature-name
```

3. Install dependencies:

```bash
npm install
```

4. Make your changes and ensure code quality:

```bash
npm run test
```

5. Commit your changes with clear messages:

```bash
git commit -m "feat: add new game or feature description"
```

6. Push to your fork:

```bash
git push origin feature/your-feature-name
```

7. Create a Pull Request with a clear description of your changes

### Contribution Guidelines

- **Code Style**: Follow the existing code patterns and use TypeScript
- **Testing**: Write tests for new features using Vitest
- **Documentation**: Update README.md and add comments for complex logic
- **Commits**: Use conventional commit messages (feat:, fix:, docs:, etc.)
- **Pull Requests**: Provide clear descriptions of what you're adding or fixing

### Areas for Contribution

- Adding new games or learning modules
- Improving existing UI components
- Enhancing the authentication system
- Adding more learning content
- Fixing bugs and improving performance
- Improving documentation

### Reporting Issues

If you find a bug or have a suggestion:

1. Check if the issue already exists
2. Create a new issue with:
   - Clear title and description
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Your environment details

## 📝 License

This project is open source and available under the MIT License.

## 🙋 Support

For questions or discussions, please open an issue or contact the development team.

---

Happy learning! 🎉

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
