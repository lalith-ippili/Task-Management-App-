# Taskboard

A responsive task board built with React, Vite and CSS Modules.

## Run it

Needs Node.js 22.12 or later.

```bash
npm install
npm run dev      # start the app
npm run build    # production build in dist/
```

## Folders

Every page, layout part and component has its own folder with a `.jsx` file and
its `.module.css` file (Icon has no CSS).

```
src/
  pages/
    Home/            Filters, the three columns and the confirm popup
  layout/
    Navbar/          Title, date and the New task button
    Sidebar/         Logo, dark mode, categories and progress
  components/
    Filters/         All / Active / Completed, search and sort
    Column/          One column: To do, In progress or Done
    AddTask/         The quick "Add a task" box in a column
    TaskCard/        One task
    TaskForm/        The form for adding and editing a task
    ConfirmPopup/    "Mark as completed?"
    Toast/           The message with Undo
    Modal/           The popup window that TaskForm and ConfirmPopup use
    Icon/            All icons
  context/
    TaskContext.jsx  Holds the tasks and the actions: add, update, move, delete
  data/
    config.js        Categories, priorities, filters and limits
    sampleTasks.json Tasks shown on a first visit
  utils/
    date.js          Date helpers
    storage.js       Reads and writes localStorage
    tasks.js         Sort, search and validation rules
  App.jsx            Puts the sidebar, navbar and home page together
  index.css          Colours for light and dark mode, buttons and inputs
  main.jsx           Starts the app
```

## Writing it by hand

Write the files in this order. Each step only uses files from the steps before it.

1. `data/config.js`, `data/sampleTasks.json` and `index.css`
2. `utils/date.js`, `utils/storage.js`, then `utils/tasks.js`
3. `context/TaskContext.jsx`
4. `components/Icon`, `Modal`, `Toast` and `ConfirmPopup`
5. `components/AddTask`, `TaskCard`, `Column`, `Filters` and `TaskForm`
6. `layout/Navbar`, `layout/Sidebar` and `pages/Home`
7. `App.jsx`, then `main.jsx`

## How it works

1. `TaskContext.jsx` keeps the tasks in state and saves them after every change.
2. A component calls `useTasks()` to read the tasks or run an action.
3. When the tasks change, React updates the page.
"# Task-Management-App-" 
