<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## 📖 Description

This project is a robust backend system structured around **Clean Architecture**. It emphasizes a clear separation of concerns, ensuring the core business logic remains independent of external frameworks, databases, and UI delivery mechanisms.

### Key Features:
- **Clean Architecture:** Decoupled layers (Domain, Application, Infrastructure, Interface).
- **Robust Authentication & Security:** JWT-based authentication and secure password handling.
- **Validation:** Type-safe schema validation using **Zod**.
- **Message Broker & Caching:** Integrated with **RabbitMQ** for event-driven processing and **Redis** for high-performance caching.
- **File Uploading:** Cloud storage integration via **Cloudinary** for seamless media management.
- **Rate Limiting:** Built-in API throttling and DDoS protection.
- **Database:** Relational data management using **PostgreSQL** and **TypeORM**.
- **Logging:** Advanced, structured logging mechanism configured with **Winston**.
- **API Documentation:** Auto-generated interactive API documentation via **Swagger OpenAPI**.
- **Comprehensive Testing:** Setup for Unit Testing and Integration Testing to ensure software reliability.
- **Real-time Communication:** Bi-directional event-based communication powered by **Socket.io**.

---
## 🧱 Project Architecture

The codebase is organized into distinct layers to maintain high testability and scalability:

```text
nest-clean-architecture
|── src
|   ├── Aplications
|   │   ├── dto
|   │   ├── security
|   │   ├── service
|   │   └── use_case
|   ├── Commons
|   │   ├── decorators
|   │   ├── dtos
|   │   ├── filters
|   │   ├── helpers
|   │   ├── interface
|   │   └── results
|   ├── Domains
|   │   ├── entities
|   │   └── repositories
|   ├── Infrastructures
|   │   ├── entities
|   │   ├── http
|   │   │   └── middlewares
|   │   ├── modules
|   │   ├── providers
|   │   ├── repositories
|   │   ├── security
|   │   └── service
|   ├── Interfaces
|   │   ├── guards
|   │   ├── http
|   │   │   └── controllers
|   │   ├── pipes
|   │   └── validations
|── test
```
---
### 📁 Folder Explanations:

* **`src/Aplications/` (Application Layer):** Contains the core application logic. It orchestrates the flow of data to and from the entities (Domain) and directs those entities to use their critical business rules to achieve the goals of the use case.
* `dto/`: Data Transfer Objects for defining input/output structures.
* `security/`: Contracts/Interfaces for security mechanisms (e.g., Token Managers, Password Hashers).
* `service/`: Application service interfaces defining contracts for orchestration and execution flows.
* `use_case/`: The actual business logic orchestrators.


* **`src/Commons/` (Shared/Cross-cutting Concerns):** Reusable code that doesn't belong to a specific layer but is used across the application.
* `decorators/`: Custom NestJS decorators.
* `dtos/`: Shared data transfer objects utilized across multiple architectural layers.
* `filters/`: Global exception filters (error handling).
* `helpers/`: Utility and helper functions.
* `interface/`: General types and shared interfaces.
* `results/`: Standardized application result wrappers and success/error payload structures.


* **`src/Domains/` (Domain Layer):** The innermost layer containing pure enterprise business rules. It has absolutely no dependencies on external frameworks or databases.
* `entities/`: Pure business models and domain logic.
* `repositories/`: Abstract repository interfaces (contracts) that the Infrastructure layer must implement.


* **`src/Infrastructures/` (Infrastructure Layer):** The outermost layer containing external implementations, database configurations, and framework-specific code.
* `entities/`: TypeORM/Database-specific entity schemas.
* `http/middlewares/`: Express/NestJS middleware functions.
* `modules/`: NestJS Dependency Injection modules.
* `providers/`: Third-party integration clients and external vendor wrappers (e.g., Cloudinary, Mailer).
* `repositories/`: Concrete implementations of the Domain repository interfaces using TypeORM.
* `security/`: Concrete implementations of security contracts (e.g., Bcrypt, JwtService).
* `service/`: Concrete implementations of application and domain service contracts.


* **`src/Interfaces/` (Presentation/Interface Layer):** Handles the delivery mechanism (HTTP requests/responses).
* `guards/`: NestJS Auth/Role Guards to protect routes.
* `http/controllers/`: Route handlers mapping HTTP endpoints to application Use Cases.
* `pipes/`: Data transformation and structural validation pipes.
* `validations/`: Zod validation schemas to ensure incoming request data is correct.


* **`test/`:** Contains unit and integration testing setups to ensure code reliability.

---
## 🛠 Tech Stack

* **Framework:** [NestJS](https://nestjs.com/)
* **Language:** [TypeScript](https://www.typescriptlang.org/)
* **Database & ORM:** [PostgreSQL](https://www.postgresql.org/), [TypeORM](https://typeorm.io/)
* **Caching & Message Broker:** [Redis](https://redis.io/), [RabbitMQ](https://www.rabbitmq.com/)
* **Storage Provider:** [Cloudinary](https://cloudinary.com/)
* **Validation:** [Zod](https://zod.dev/)
* **Security:** JWT (JSON Web Tokens)
* **Logging:** [Winston](https://github.com/winstonjs/winston)
* **Documentation:** Swagger OpenAPI
* **Linting:** ESLint
* **Real-time Engine:** [Socket.io](https://socket.io/)

---

## ⚙️ Environment Variables

To run this project, add the following environment variables to a `.env` file at the root of the project:

```env
# Server Configuration
PORT=3000

# Authentication (JWT)
JWT_SECRET=
JWT_EXPIRES_IN=
REFRESH_TOKEN_SECRET=
REFRESH_TOKEN_EXPIRES_IN=

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_USER=
DB_PASSWORD=
DB_NAME=

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# RabbitMQ
RABBITMQ_URL=amqp://localhost:5672

# Cloudinary
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_NAME=

```

---

## 📚 API Documentation

Once the application is running, you can access the Swagger OpenAPI documentation at:

```text
http://localhost:<PORT>/api-docs

```

*(Replace `<PORT>` with the port defined in your `.env` file, default is `3000`)*

## Project setup
```bash
$ npm install
```
## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
