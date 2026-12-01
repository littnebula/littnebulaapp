# LittNebula

[![ci-nextjs-application-template](https://github.com/littnebula/littnebulaapp/actions/workflows/ci.yml/badge.svg)](https://github.com/littnebula/littnebulaapp/actions/workflows/ci.yml)

## Overview
A hub where users can upload text, to be generated into word cloud data (word frequency dictionaries) that can be displayed as a visual cluster of words or an organized list, with tools for sharing, collaboration, research, and analysis. Word cloud data provides an analysis of both individual and collective thoughts from authors of a specific time period or culture, comparing the frequency of words and ideas used in different bodies of text and showing how they may change over time. LittNebula is a name inspired by the power of language and paying homage to ancient latin, one of the origins of the most widely spoken language in the world, where “Litt” is a shorthand for littera, meaning Literature and “Nebula”, meaning cloud. The modern concept of nebulas relating to space and astronomy invokes the same feeling of grandeur and depth that the research enabled by word clouds. Reinforcing this connection, the LittNebula utilizes a theme reminiscent of cosmology and astrological bodies in its color scheme, symbols, and terminology. Our organization can be found [here](https://github.com/littnebula).

Please visit our [LittNebula Homepage](https://littnebula.github.io/) for more information on the LittNebula App

The is webpage utilizes software engineering frameworks and templates such as:
* [React](https://reactjs.org/) for component-based UI implementation and routing.
* [React Bootstrap](https://react-bootstrap.github.io/) CSS Framework for UI design.
* [Nextjs-Application-Template](https://ics-software-engineering.github.io/nextjs-application-template/) Application Template Starter

### Installation

1. **Install PostgreSQL** and create a database for your app:
	```bash
	createdb littnebuladb
	```

2. **Clone this template** (or use the "Use this template" button on GitHub to create your own repo).

3. **Install dependencies:**
	```bash
	npm install
	```

4. **Create your .env file:**
	- Copy `sample.env` to `.env` and update the `DATABASE_URL` to match your PostgreSQL setup.

5. **Run database migrations:**
	```bash
	npx prisma migrate dev
	```

6. **Generate Prisma client:**
	```bash
	npx prisma generate
	```

7. **Seed the database:**
	```bash
	npm run seed
	```

8. **Start the development server:**
	```bash
	npm run dev
	```

The app will be available at [http://localhost:3000](http://localhost:3000).

See the [template documentation](http://ics-software-engineering.github.io/nextjs-application-template/) for more details and walkthroughs.

### Deployment
Following the Steps above to setup the project on your local device,
For deploying this project to Vercel, Ensure that you have

* Created a Vercel account
* A Prisma database created that is affiliated with that Vercel account
* Installed vercel to your project, install globally for multiple projects that use vercel

```
$ npm i -g vercel
```

1. **Vercel Project Setup**
Create a new project in your Vercel dashboard and connect your own github repository where the project files are located to that Vercel project. Link the online database to your Vercel project if not already done.
In your local environment, install vercel and run the command below in the project directory.
```
$ vercel link
```
2. **Connecting to Online Database**
Retrieve your vercel database environment variables using the command 
```
$ vercel env pull
```
Ensure that the project database schema is pushed to the online database using 
```
$ npx prisma db push
```
3. **Seeding Online Database**
Proceed to seed your database with 
```
$ npx prisma db seed
```
and check from your Vercel dashboard for a successful database update. 
If database contains new users, the project has been successfully deployed.
Verify by logging into one of the default users: john@foo.com or admin@foo.com
