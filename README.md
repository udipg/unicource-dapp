# UniProof dApp

UniProof dApp is a TypeScript and Node.js web application that simulates a student community contribution ledger. Students can submit contributions such as volunteering, peer mentoring, event support, and recycling activities. These contributions are placed into a pending pool and can later be mined into blocks in a blockchain-style ledger.

This project was built for university coursework to demonstrate:
- TypeScript configuration
- Express backend development
- Service layer architecture
- Input validation
- Version control readiness with Git and GitHub
- Code quality with ESLint and Prettier

## Features

- Submit student contributions
- Store pending contributions
- Mine pending contributions into a ledger block
- View blockchain ledger
- View leaderboard
- Lookup student wallet
- Validate blockchain integrity
- Simple frontend dashboard connected to the backend API

## Project Structure

```text
uniproof-dapp/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── server.ts
├── .eslintrc.json
├── .gitignore
├── .prettierrc
├── package.json
├── tsconfig.json
└── README.md