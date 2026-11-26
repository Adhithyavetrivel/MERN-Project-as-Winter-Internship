# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Create Task (Task 4 and Task 5)

The task creation page is available at `/tasks/new`.

Install the form validation dependencies and start the app:

```bash
npm install
npm install react-hook-form zod @hookform/resolvers
npm run dev
```

The form uses React Hook Form (`register`, `handleSubmit`, `reset`) with a Zod schema connected through `zodResolver`. It validates the title, description, employee, priority, due date and status. Successful submissions are logged as `New Task Details:` in the browser developer console. Employee options are currently sample values in `src/pages/TaskForm.jsx`.
