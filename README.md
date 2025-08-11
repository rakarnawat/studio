# FinanceFlow - Personal Finance Manager

This is a Next.js starter project created in Firebase Studio. It provides a comprehensive dashboard to manage personal finances, including expenses, income, investments, and recurring bills.

## Features

- **Dashboard Overview**: Get a quick summary of your financial health.
- **Expense & Income Tracking**: Log and categorize your transactions.
- **Investment Portfolio**: Track your stock holdings and performance.
- **Recurring Bills**: Manage your regular payments like rent and subscriptions.
- **Expense Splitting**: Easily split bills with friends.
- **Settings Management**: Customize categories, friends, and payment cards.

## Getting Started on Windows

Follow these instructions to get the project up and running on your local Windows machine.

### Prerequisites

- **Node.js**: Make sure you have Node.js installed. You can download it from [nodejs.org](https://nodejs.org/). Version 18 or higher is recommended. npm (Node Package Manager) is included with the Node.js installation.
- **Git** (optional): If you want to clone the project from a Git repository. You can get it from [git-scm.com](https://git-scm.com/).

### Installation

1.  **Get the code**: Download the project files as a ZIP or use Git to clone the repository to your local machine.

2.  **Open a terminal**: Open your preferred command-line tool (like Command Prompt, PowerShell, or Windows Terminal).

3.  **Navigate to the project directory**: Use the `cd` command to change into the project's root folder where the `package.json` file is located.
    ```bash
    cd path\to\your\project-folder
    ```

4.  **Install dependencies**: Run the following command to install all the required packages for the project.
    ```bash
    npm install
    ```

### Running the Project

1.  Once the installation is complete, start the local development server by running:
    ```bash
    npm run dev
    ```

2.  The server will start, and you will see output in your terminal indicating that the application is running. It will typically be available at `http://localhost:3000`.

3.  Open your web browser and navigate to `http://localhost:3000` to see the application in action.

### Database

This prototype uses a local JSON file (`src/lib/db.json`) as its database. All data you create, edit, or delete will be saved to this file.

For production use, it is highly recommended to switch to a proper database. Instructions on how to connect this application to a PostgreSQL database can be found in `DATABASE_SETUP.md`.
