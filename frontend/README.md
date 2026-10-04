# Frontend

## Run the Frontend

After cloning the repository, run:

```bash
docker compose up -d frontend
```

The frontend will be available at:

```text
http://localhost:5173
```

The `frontend` service installs the npm dependencies and starts the Vite development server according to the root `docker-compose.yml`.

## Frontend Structure

```text
frontend/
├── eslint.config.js       # ESLint rules/configuration
├── index.html             # Main HTML page loaded by the browser
├── node_modules/          # Installed npm packages
├── package.json           # Project information, scripts, and dependencies
├── package-lock.json      # Exact dependency versions
├── public/                # Static files
│   └── favicon.svg        # Browser tab icon
├── README.md              # Frontend documentation
├── src/                   # Main React source code
│   ├── App.jsx            # Application routing
│   ├── assets/            # Images, icons, fonts, etc.
│   ├── components/        # Reusable UI components
│   ├── hooks/             # Reusable React hooks
│   ├── index.css          # Global CSS and Tailwind CSS
│   ├── main.jsx           # React entry point
│   ├── pages/             # Application pages
│   │   ├── errors/        # Error pages
│   │   │   └── NotFound.jsx
│   │   ├── Home.jsx
│   │   └── Profile.jsx
│   └── services/          # API/backend communication
│       └── api.js
└── vite.config.js         # Vite and Tailwind configuration
```

## Main Technologies

### React

React is a JavaScript library for building user interfaces.
It allows us to create reusable components and pages.

### React Router

React Router manages navigation between pages without reloading the entire application.

### Tailwind CSS

Tailwind CSS is a CSS framework that provides utility classes for styling the application directly in JSX.

### Axios

Axios is used for communication between the frontend and backend API.

### Vite

Vite is the development and build tool used for the React application.It provides the development server and creates the production build.

### ESLint

ESLint checks the JavaScript and JSX code for problems and helps keep the code consistent.

## Environment Variables

The frontend uses Vite environment variables.

Create a local `.env` using `.env.example` it should contain the variable names without private values:

Frontend variables exposed through Vite must use the `VITE_` prefix.

## Development

The frontend is developed inside Docker using the `frontend` service.

Start:

```bash
docker compose up -d frontend
```

Stop:

```bash
docker compose stop frontend
```

View logs:

```bash
docker compose logs -f frontend
```

Run the linter:

```bash
docker compose exec frontend npm run lint
```
