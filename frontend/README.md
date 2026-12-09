# TaskFlow React

The TaskFlow task board, rebuilt in React with Vite.

## Features
- Add a task with title, description, dates, priority and status
- Move a task between To Do, Doing and Done (Start, Finish, Reopen)
- Tasks past their end date appear in the Outdated column
- Delete a task
- Tasks are saved in the browser (localStorage) and survive a refresh

## Components
| Component | Job |
|-----------|-----|
| `App` | Owns the tasks state; add, move, delete; saves to localStorage |
| `Header` | Logo, navigation and the total number of tasks |
| `TaskForm` | Controlled form that calls `onAdd` |
| `Board` | Splits the tasks into four columns |
| `Column` | Column heading with a count, then its cards |
| `TaskCard` | One task with Move and Delete buttons |

## How to run
Requires Node.js (LTS).

```bash
cd taskflow-react
npm install
npm run dev
```

Then open http://localhost:5173

## Team
- Dalia Obeidat
- Deema Hammouri
